from typing import Literal, Optional
from pydantic import BaseModel, Field


class ValuationRequest(BaseModel):
    city: str = Field(..., min_length=1)
    locality: str = Field(..., min_length=1)
    mode: Literal["sale", "rent"] = "sale"
    propertyType: str = "apartment"
    areaSqFt: float = Field(..., gt=0)
    bedrooms: Optional[int] = Field(default=2, ge=0, le=20)
    furnishing: Literal["furnished", "semi-furnished", "unfurnished"] = "semi-furnished"
    constructionStatus: Literal["ready-to-move", "under-construction", "new-launch"] = "ready-to-move"
    reraApproved: bool = False
    amenitiesCount: int = Field(default=0, ge=0)


class ValuationResponse(BaseModel):
    estimatedValue: float
    minValue: float
    maxValue: float
    pricePerSqFt: float
    estimatedMonthlyRent: float
    grossRentalYieldPct: float
    comparableCount: int
    confidence: Literal["high", "medium", "baseline"]
    methodology: str


class ScreeningRequest(BaseModel):
    title: str = Field(..., min_length=3)
    description: str = Field(default="")
    mode: Literal["sale", "rent"] = "sale"
    propertyType: str = "apartment"
    city: str = ""
    locality: str = ""
    addressLine: str = ""
    price: float = Field(..., gt=0)
    areaSqFt: float = Field(..., gt=0)
    bedrooms: Optional[int] = None
    photosCount: int = Field(default=0, ge=0)
    reraId: Optional[str] = None
    listerRole: Literal["owner", "agent", "builder", "admin"] = "owner"
    excludePropertyId: Optional[str] = None


class ScreeningFlag(BaseModel):
    code: str
    severity: Literal["info", "warning", "critical"]
    message: str


class ScreeningResponse(BaseModel):
    qualityScore: int = Field(..., ge=0, le=100)
    recommendedStatus: Literal["approved", "under-screening", "flagged"]
    pricePerSqFt: float
    localityMedianPerSqFt: Optional[float] = None
    duplicateDetected: bool
    flags: list[ScreeningFlag]


class EmiRequest(BaseModel):
    principal: float = Field(..., gt=0)
    annualInterestRate: float = Field(..., ge=0, le=35)
    tenureYears: int = Field(..., ge=1, le=40)
    propertyValue: Optional[float] = Field(default=None, gt=0)


class EmiResponse(BaseModel):
    monthlyEmi: float
    totalPayment: float
    totalInterest: float
    principalRatioPct: float
    interestRatioPct: float
    estimatedStampDuty: Optional[float] = None
    estimatedRegistrationFee: Optional[float] = None


class AreaConvertRequest(BaseModel):
    value: float = Field(..., ge=0)
    fromUnit: Literal["sqft", "sqm", "sqyd", "acre", "hectare", "marla", "kanal", "bigha"]


class AreaConvertResponse(BaseModel):
    input: AreaConvertRequest
    conversions: dict[str, float]
