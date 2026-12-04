from __future__ import annotations

import re
import statistics
from typing import Any
from pymongo.database import Database

from app.schemas import (
    ScreeningFlag,
    ScreeningRequest,
    ScreeningResponse,
    ValuationRequest,
    ValuationResponse,
)

BASELINE_SALE_PER_SQFT = 410.0
BASELINE_RENT_PER_SQFT = 2.35

FURNISHING_MULTIPLIER = {
    "furnished": 1.08,
    "semi-furnished": 1.0,
    "unfurnished": 0.94,
}

STATUS_MULTIPLIER = {
    "ready-to-move": 1.03,
    "under-construction": 0.96,
    "new-launch": 0.98,
}

PROHIBITED_TERMS = [
    "guaranteed 100% return",
    "black money",
    "whatsapp only no platform",
    "wire transfer advance",
    "scam",
]

PHONE_PATTERN = re.compile(r"(?:\+?\d[\d\s\-]{8,}\d)")


def _safe_median(values: list[float]) -> float | None:
    if not values:
        return None
    return float(statistics.median(values))


def estimate_property_valuation(
    db: Database[dict[str, Any]],
    payload: ValuationRequest,
) -> ValuationResponse:
    query: dict[str, Any] = {
        "moderationStatus": "approved",
        "mode": payload.mode,
        "city": {"$regex": f"^{re.escape(payload.city)}$", "$options": "i"},
    }
    docs = list(
        db["properties"].find(
            query,
            {"price": 1, "areaSqFt": 1, "locality": 1, "propertyType": 1},
        )
    )

    locality_rates: list[float] = []
    city_rates: list[float] = []
    for doc in docs:
        area = float(doc.get("areaSqFt") or 0)
        price = float(doc.get("price") or 0)
        if area <= 0 or price <= 0:
            continue
        rate = price / area
        city_rates.append(rate)
        if str(doc.get("locality", "")).lower() == payload.locality.lower():
            locality_rates.append(rate)

    if len(locality_rates) >= 2:
        base_rate = _safe_median(locality_rates) or BASELINE_SALE_PER_SQFT
        confidence = "high"
        comparable_count = len(locality_rates)
        methodology = f"Median of {comparable_count} approved comparable listings in {payload.locality}, {payload.city}"
    elif len(city_rates) >= 1:
        base_rate = _safe_median(city_rates) or BASELINE_SALE_PER_SQFT
        confidence = "medium"
        comparable_count = len(city_rates)
        methodology = f"City-wide median across {comparable_count} approved listings in {payload.city}"
    else:
        base_rate = BASELINE_SALE_PER_SQFT if payload.mode == "sale" else BASELINE_RENT_PER_SQFT
        confidence = "baseline"
        comparable_count = 0
        methodology = "Keystone baseline architectural index (no local comparables yet)"

    furnish_factor = FURNISHING_MULTIPLIER.get(payload.furnishing, 1.0)
    status_factor = STATUS_MULTIPLIER.get(payload.constructionStatus, 1.0)
    rera_bonus = 1.02 if payload.reraApproved else 1.0
    amenity_bonus = 1.0 + min(payload.amenitiesCount, 12) * 0.005

    adjusted_rate = base_rate * furnish_factor * status_factor * rera_bonus * amenity_bonus
    estimated_value = round(adjusted_rate * payload.areaSqFt, 2)
    spread = 0.07 if confidence == "high" else 0.11 if confidence == "medium" else 0.15

    if payload.mode == "sale":
        monthly_rent = round((estimated_value * 0.044) / 12.0, 2)
        gross_yield = round((monthly_rent * 12.0 / estimated_value) * 100.0, 2) if estimated_value > 0 else 0.0
    else:
        monthly_rent = estimated_value
        implied_sale = monthly_rent * 12.0 / 0.044
        gross_yield = round((monthly_rent * 12.0 / implied_sale) * 100.0, 2) if implied_sale > 0 else 4.4

    return ValuationResponse(
        estimatedValue=estimated_value,
        minValue=round(estimated_value * (1 - spread), 2),
        maxValue=round(estimated_value * (1 + spread), 2),
        pricePerSqFt=round(adjusted_rate, 2),
        estimatedMonthlyRent=monthly_rent,
        grossRentalYieldPct=gross_yield,
        comparableCount=comparable_count,
        confidence=confidence,
        methodology=methodology,
    )


def screen_listing_submission(
    db: Database[dict[str, Any]],
    payload: ScreeningRequest,
) -> ScreeningResponse:
    flags: list[ScreeningFlag] = []
    score = 100
    rate = payload.price / payload.areaSqFt

    # 1. Completeness checks
    if len(payload.description.strip()) < 40:
        score -= 15
        flags.append(
            ScreeningFlag(
                code="SHORT_DESCRIPTION",
                severity="warning",
                message="Description is brief; add architecture, natural light, or transit details.",
            )
        )
    if payload.photosCount == 0:
        score -= 20
        flags.append(
            ScreeningFlag(
                code="NO_PHOTOS",
                severity="warning",
                message="No property photos attached; listings with verified photography convert 3x higher.",
            )
        )
    if payload.listerRole == "builder" and not payload.reraId:
        score -= 20
        flags.append(
            ScreeningFlag(
                code="MISSING_RERA_ID",
                severity="warning",
                message="Builder projects should provide a valid RERA registration ID.",
            )
        )

    # 2. Content & contact-leak safety check
    combined_text = f"{payload.title} {payload.description}".lower()
    for term in PROHIBITED_TERMS:
        if term in combined_text:
            score -= 40
            flags.append(
                ScreeningFlag(
                    code="PROHIBITED_LANGUAGE",
                    severity="critical",
                    message=f"Listing text contains high-risk phrase: '{term}'.",
                )
            )
    if PHONE_PATTERN.search(payload.description):
        score -= 10
        flags.append(
            ScreeningFlag(
                code="DIRECT_PHONE_IN_BODY",
                severity="info",
                message="Direct phone numbers in descriptions are masked in favor of tracked inquiry leads.",
            )
        )

    # 3. Duplicate address/title detection against MongoDB
    dup_query: dict[str, Any] = {
        "city": {"$regex": f"^{re.escape(payload.city)}$", "$options": "i"},
        "addressLine": {"$regex": f"^{re.escape(payload.addressLine.strip())}$", "$options": "i"},
        "mode": payload.mode,
        "moderationStatus": {"$in": ["approved", "under-screening"]},
    }
    duplicate = False
    if payload.addressLine.strip():
        existing = db["properties"].find_one(dup_query, {"_id": 1})
        if existing and str(existing["_id"]) != (payload.excludePropertyId or ""):
            duplicate = True
            score -= 35
            flags.append(
                ScreeningFlag(
                    code="POTENTIAL_DUPLICATE_ADDRESS",
                    severity="critical",
                    message="Another active or pending listing already exists at this address for the same mode.",
                )
            )

    # 4. Locality price anomaly check
    locality_docs = list(
        db["properties"].find(
            {
                "moderationStatus": "approved",
                "mode": payload.mode,
                "city": {"$regex": f"^{re.escape(payload.city)}$", "$options": "i"},
            },
            {"price": 1, "areaSqFt": 1},
        )
    )
    rates = [
        float(d["price"]) / float(d["areaSqFt"])
        for d in locality_docs
        if float(d.get("areaSqFt") or 0) > 0 and float(d.get("price") or 0) > 0
    ]
    median_rate = _safe_median(rates)
    if median_rate and median_rate > 0:
        ratio = rate / median_rate
        if ratio < 0.35 or ratio > 2.8:
            score -= 25
            flags.append(
                ScreeningFlag(
                    code="PRICE_OUTLIER",
                    severity="warning",
                    message=f"Price/sq ft ({rate:.2f}) deviates significantly from city median ({median_rate:.2f}).",
                )
            )

    bounded_score = max(0, min(100, score))
    has_critical = any(f.severity == "critical" for f in flags)
    if has_critical or bounded_score < 50:
        recommended = "flagged"
    elif bounded_score >= 85 and not flags:
        recommended = "approved"
    else:
        recommended = "under-screening"

    return ScreeningResponse(
        qualityScore=bounded_score,
        recommendedStatus=recommended,
        pricePerSqFt=round(rate, 2),
        localityMedianPerSqFt=round(median_rate, 2) if median_rate is not None else None,
        duplicateDetected=duplicate,
        flags=flags,
    )


def build_market_trends(db: Database[dict[str, Any]], city: str | None = None) -> dict[str, Any]:
    match_stage: dict[str, Any] = {"moderationStatus": "approved"}
    if city:
        match_stage["city"] = {"$regex": f"^{re.escape(city)}$", "$options": "i"}

    pipeline = [
        {"$match": match_stage},
        {
            "$project": {
                "city": 1,
                "locality": 1,
                "mode": 1,
                "price": 1,
                "areaSqFt": 1,
                "isVerified": 1,
                "reraApproved": 1,
                "pricePerSqFt": {
                    "$cond": [
                        {"$gt": ["$areaSqFt", 0]},
                        {"$divide": ["$price", "$areaSqFt"]},
                        0,
                    ]
                },
            }
        },
        {
            "$group": {
                "_id": {"city": "$city", "locality": "$locality", "mode": "$mode"},
                "listingCount": {"$sum": 1},
                "avgPrice": {"$avg": "$price"},
                "avgPricePerSqFt": {"$avg": "$pricePerSqFt"},
                "minPrice": {"$min": "$price"},
                "maxPrice": {"$max": "$price"},
                "verifiedCount": {"$sum": {"$cond": ["$isVerified", 1, 0]}},
            }
        },
        {"$sort": {"listingCount": -1, "_id.city": 1}},
    ]

    rows = list(db["properties"].aggregate(pipeline))
    localities = [
        {
            "city": r["_id"]["city"],
            "locality": r["_id"]["locality"],
            "mode": r["_id"]["mode"],
            "listingCount": r["listingCount"],
            "avgPrice": round(float(r["avgPrice"] or 0), 2),
            "avgPricePerSqFt": round(float(r["avgPricePerSqFt"] or 0), 2),
            "minPrice": round(float(r["minPrice"] or 0), 2),
            "maxPrice": round(float(r["maxPrice"] or 0), 2),
            "verifiedPct": round(
                (r["verifiedCount"] / r["listingCount"] * 100.0) if r["listingCount"] else 0.0,
                1,
            ),
        }
        for r in rows
    ]

    total_approved = sum(item["listingCount"] for item in localities)
    sale_rates = [item["avgPricePerSqFt"] for item in localities if item["mode"] == "sale" and item["avgPricePerSqFt"] > 0]
    rent_rates = [item["avgPricePerSqFt"] for item in localities if item["mode"] == "rent" and item["avgPricePerSqFt"] > 0]

    return {
        "cityFilter": city or "All Markets",
        "totalApprovedListings": total_approved,
        "avgSalePricePerSqFt": round(sum(sale_rates) / len(sale_rates), 2) if sale_rates else 0.0,
        "avgRentPricePerSqFt": round(sum(rent_rates) / len(rent_rates), 2) if rent_rates else 0.0,
        "localities": localities,
    }


def build_admin_analytics(db: Database[dict[str, Any]]) -> dict[str, Any]:
    status_counts = {
        row["_id"]: row["count"]
        for row in db["properties"].aggregate(
            [{"$group": {"_id": "$moderationStatus", "count": {"$sum": 1}}}]
        )
    }
    mode_counts = {
        row["_id"]: row["count"]
        for row in db["properties"].aggregate(
            [{"$group": {"_id": "$mode", "count": {"$sum": 1}}}]
        )
    }
    role_counts = {
        row["_id"]: row["count"]
        for row in db["users"].aggregate(
            [{"$group": {"_id": "$role", "count": {"$sum": 1}}}]
        )
    }
    inquiries_count = db["inquiries"].count_documents({})
    tours_count = db["tours"].count_documents({})
    devices_count = db["devices"].count_documents({})

    return {
        "moderationBreakdown": status_counts,
        "modeBreakdown": mode_counts,
        "userRoleBreakdown": role_counts,
        "totals": {
            "properties": sum(status_counts.values()),
            "users": sum(role_counts.values()),
            "inquiries": inquiries_count,
            "tours": tours_count,
            "registeredMobileDevices": devices_count,
        },
    }
