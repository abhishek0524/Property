from __future__ import annotations

import re
from fastapi.testclient import TestClient

from app.db import get_database
from app.main import app


class FakeCollection:
    def __init__(self, docs: list[dict]):
        self.docs = docs

    def find(self, query: dict | None = None, projection: dict | None = None):
        return [d for d in self.docs if self._matches(d, query or {})]

    def find_one(self, query: dict | None = None, projection: dict | None = None):
        for d in self.docs:
            if self._matches(d, query or {}):
                return d
        return None

    def count_documents(self, query: dict) -> int:
        return len(self.find(query))

    def aggregate(self, pipeline: list[dict]):
        # Minimal aggregation for market trends & admin summary tests
        if any("$project" in stage for stage in pipeline):
            groups: dict[tuple, dict] = {}
            for d in self.docs:
                if d.get("moderationStatus") != "approved":
                    continue
                key = (d["city"], d["locality"], d["mode"])
                g = groups.setdefault(
                    key,
                    {
                        "_id": {"city": d["city"], "locality": d["locality"], "mode": d["mode"]},
                        "listingCount": 0,
                        "prices": [],
                        "rates": [],
                        "verifiedCount": 0,
                    },
                )
                g["listingCount"] += 1
                g["prices"].append(d["price"])
                g["rates"].append(d["price"] / d["areaSqFt"])
                if d.get("isVerified"):
                    g["verifiedCount"] += 1
            return [
                {
                    "_id": g["_id"],
                    "listingCount": g["listingCount"],
                    "avgPrice": sum(g["prices"]) / len(g["prices"]),
                    "avgPricePerSqFt": sum(g["rates"]) / len(g["rates"]),
                    "minPrice": min(g["prices"]),
                    "maxPrice": max(g["prices"]),
                    "verifiedCount": g["verifiedCount"],
                }
                for g in groups.values()
            ]
        return []

    def _matches(self, doc: dict, query: dict) -> bool:
        for k, v in query.items():
            if isinstance(v, dict):
                if "$regex" in v:
                    flags = re.IGNORECASE if "i" in v.get("$options", "") else 0
                    if not re.search(v["$regex"], str(doc.get(k, "")), flags):
                        return False
                elif "$in" in v:
                    if doc.get(k) not in v["$in"]:
                        return False
            elif doc.get(k) != v:
                return False
        return True


def make_fake_db():
    properties = FakeCollection(
        [
            {
                "_id": "prop-1",
                "city": "Portland",
                "locality": "Laurelhurst",
                "mode": "sale",
                "price": 845000,
                "areaSqFt": 2140,
                "addressLine": "742 Cedar Ridge Ln",
                "moderationStatus": "approved",
                "isVerified": True,
            },
            {
                "_id": "prop-2",
                "city": "Portland",
                "locality": "Laurelhurst",
                "mode": "sale",
                "price": 790000,
                "areaSqFt": 1980,
                "addressLine": "810 Laurel St",
                "moderationStatus": "approved",
                "isVerified": True,
            },
        ]
    )
    return {
        "properties": properties,
        "users": FakeCollection([]),
        "inquiries": FakeCollection([]),
        "tours": FakeCollection([]),
        "devices": FakeCollection([]),
    }


def test_emi_and_area_tools():
    client = TestClient(app)

    emi_res = client.post(
        "/py/v1/tools/emi",
        json={
            "principal": 600000,
            "annualInterestRate": 6.5,
            "tenureYears": 30,
            "propertyValue": 750000,
        },
    )
    assert emi_res.status_code == 200
    body = emi_res.json()
    assert body["monthlyEmi"] > 3700
    assert body["estimatedStampDuty"] == 37500.0

    area_res = client.post(
        "/py/v1/tools/area-convert",
        json={"value": 1000, "fromUnit": "sqft"},
    )
    assert area_res.status_code == 200
    assert round(area_res.json()["conversions"]["sqm"], 2) == 92.9


def test_valuation_and_screening_with_fake_db():
    app.dependency_overrides[get_database] = make_fake_db
    try:
        client = TestClient(app)

        val_res = client.post(
            "/py/v1/valuation/estimate",
            json={
                "city": "Portland",
                "locality": "Laurelhurst",
                "mode": "sale",
                "areaSqFt": 2000,
                "furnishing": "semi-furnished",
                "constructionStatus": "ready-to-move",
                "reraApproved": True,
                "amenitiesCount": 4,
            },
        )
        assert val_res.status_code == 200
        val_data = val_res.json()
        assert val_data["confidence"] == "high"
        assert val_data["comparableCount"] == 2
        assert val_data["estimatedValue"] > 700000

        dup_screen = client.post(
            "/py/v1/moderation/screen",
            json={
                "title": "Duplicate Cedar Home",
                "description": "Nice home with lots of natural light near transit corridor.",
                "mode": "sale",
                "city": "Portland",
                "locality": "Laurelhurst",
                "addressLine": "742 Cedar Ridge Ln",
                "price": 845000,
                "areaSqFt": 2140,
                "photosCount": 3,
                "listerRole": "owner",
            },
        )
        assert dup_screen.status_code == 200
        screen_data = dup_screen.json()
        assert screen_data["duplicateDetected"] is True
        assert screen_data["recommendedStatus"] == "flagged"
    finally:
        app.dependency_overrides.clear()
