from __future__ import annotations

from typing import Optional
from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pymongo.database import Database

from app.db import check_mongo_health, get_database
from app.schemas import (
    AreaConvertRequest,
    AreaConvertResponse,
    EmiRequest,
    EmiResponse,
    ScreeningRequest,
    ScreeningResponse,
    ValuationRequest,
    ValuationResponse,
)
from app.services.analytics_service import (
    build_admin_analytics,
    build_market_trends,
    estimate_property_valuation,
    screen_listing_submission,
)
from app.services.calculator_service import calculate_emi, convert_area

app = FastAPI(
    title="Keystone Property Python Intelligence Service",
    version="1.0.0",
    description="Valuation, market insights, listing screening, and financial tools backed by MongoDB.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, object]:
    mongo_ok = check_mongo_health()
    return {
        "status": "ok" if mongo_ok else "degraded",
        "service": "keystone-python-analytics",
        "mongodb": "connected" if mongo_ok else "unreachable",
    }


@app.post("/py/v1/valuation/estimate", response_model=ValuationResponse)
def valuation_estimate(
    payload: ValuationRequest,
    db: Database = Depends(get_database),
) -> ValuationResponse:
    return estimate_property_valuation(db, payload)


@app.post("/py/v1/moderation/screen", response_model=ScreeningResponse)
def moderation_screen(
    payload: ScreeningRequest,
    db: Database = Depends(get_database),
) -> ScreeningResponse:
    return screen_listing_submission(db, payload)


@app.get("/py/v1/insights/market-trends")
def market_trends(
    city: Optional[str] = Query(default=None),
    db: Database = Depends(get_database),
) -> dict[str, object]:
    return build_market_trends(db, city)


@app.get("/py/v1/analytics/admin-summary")
def admin_summary(db: Database = Depends(get_database)) -> dict[str, object]:
    return build_admin_analytics(db)


@app.post("/py/v1/tools/emi", response_model=EmiResponse)
def emi_calculator(payload: EmiRequest) -> EmiResponse:
    return calculate_emi(payload)


@app.post("/py/v1/tools/area-convert", response_model=AreaConvertResponse)
def area_converter(payload: AreaConvertRequest) -> AreaConvertResponse:
    return convert_area(payload)
