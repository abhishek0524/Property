export interface ValuationEstimateModel {
  estimatedValue: number;
  minValue: number;
  maxValue: number;
  pricePerSqFt: number;
  estimatedMonthlyRent: number;
  grossRentalYieldPct: number;
  comparableCount: number;
  confidence: "high" | "medium" | "baseline";
  methodology: string;
}

export interface EmiResultModel {
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  principalRatioPct: number;
  interestRatioPct: number;
  estimatedStampDuty: number | null;
  estimatedRegistrationFee: number | null;
}

export interface AreaConversionModel {
  input: { value: number; fromUnit: string };
  conversions: Record<string, number>;
}

export interface LocalityTrendModel {
  city: string;
  locality: string;
  mode: string;
  listingCount: number;
  avgPrice: number;
  avgPricePerSqFt: number;
  minPrice: number;
  maxPrice: number;
  verifiedPct: number;
}

export interface MarketTrendsResponseModel {
  cityFilter: string;
  totalApprovedListings: number;
  avgSalePricePerSqFt: number;
  avgRentPricePerSqFt: number;
  localities: LocalityTrendModel[];
}
