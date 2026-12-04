from __future__ import annotations

from app.schemas import AreaConvertRequest, AreaConvertResponse, EmiRequest, EmiResponse

SQFT_PER_UNIT: dict[str, float] = {
    "sqft": 1.0,
    "sqm": 10.7639104167,
    "sqyd": 9.0,
    "acre": 43560.0,
    "hectare": 107639.104167,
    "marla": 272.25,
    "kanal": 5445.0,
    "bigha": 27225.0,
}


def calculate_emi(payload: EmiRequest) -> EmiResponse:
    months = payload.tenureYears * 12
    monthly_rate = (payload.annualInterestRate / 12.0) / 100.0

    if monthly_rate == 0:
        monthly_emi = payload.principal / months
    else:
        factor = (1 + monthly_rate) ** months
        monthly_emi = payload.principal * monthly_rate * factor / (factor - 1)

    total_payment = monthly_emi * months
    total_interest = max(0.0, total_payment - payload.principal)
    principal_pct = (payload.principal / total_payment * 100.0) if total_payment > 0 else 100.0
    interest_pct = max(0.0, 100.0 - principal_pct)

    stamp_duty = round(payload.propertyValue * 0.05, 2) if payload.propertyValue else None
    registration_fee = round(min(payload.propertyValue * 0.01, 5000.0), 2) if payload.propertyValue else None

    return EmiResponse(
        monthlyEmi=round(monthly_emi, 2),
        totalPayment=round(total_payment, 2),
        totalInterest=round(total_interest, 2),
        principalRatioPct=round(principal_pct, 2),
        interestRatioPct=round(interest_pct, 2),
        estimatedStampDuty=stamp_duty,
        estimatedRegistrationFee=registration_fee,
    )


def convert_area(payload: AreaConvertRequest) -> AreaConvertResponse:
    sqft_value = payload.value * SQFT_PER_UNIT[payload.fromUnit]
    conversions = {
        unit: round(sqft_value / factor, 4)
        for unit, factor in SQFT_PER_UNIT.items()
    }
    return AreaConvertResponse(input=payload, conversions=conversions)
