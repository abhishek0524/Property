import { env } from "../config/env.js";

export interface PythonScreeningResult {
  qualityScore: number;
  recommendedStatus: "approved" | "under-screening" | "flagged";
  pricePerSqFt: number;
  localityMedianPerSqFt: number | null;
  duplicateDetected: boolean;
  flags: Array<{
    code: string;
    severity: "info" | "warning" | "critical";
    message: string;
  }>;
}

async function callPython<T>(
  path: string,
  options: RequestInit = {},
): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(`${env.pythonApiUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkPythonHealth(): Promise<boolean> {
  const res = await callPython<{ status: string }>("/health");
  return res !== null;
}

export async function screenListingWithPython(payload: {
  title: string;
  description: string;
  mode: "sale" | "rent";
  propertyType: string;
  city: string;
  locality: string;
  addressLine: string;
  price: number;
  areaSqFt: number;
  bedrooms?: number;
  photosCount: number;
  reraId?: string;
  listerRole: "owner" | "agent" | "builder" | "admin";
  excludePropertyId?: string;
}): Promise<PythonScreeningResult> {
  const res = await callPython<PythonScreeningResult>("/py/v1/moderation/screen", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res) return res;

  // Deterministic local fallback when Python service is offline during isolated tests
  const rate = payload.areaSqFt > 0 ? payload.price / payload.areaSqFt : 0;
  return {
    qualityScore: payload.photosCount > 0 && payload.description.length >= 40 ? 90 : 75,
    recommendedStatus: "under-screening",
    pricePerSqFt: Number(rate.toFixed(2)),
    localityMedianPerSqFt: null,
    duplicateDetected: false,
    flags: [],
  };
}

export async function estimateValuationWithPython(payload: Record<string, unknown>) {
  const res = await callPython<Record<string, unknown>>("/py/v1/valuation/estimate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res) return res;

  const area = Number(payload.areaSqFt ?? 1500);
  const mode = payload.mode === "rent" ? "rent" : "sale";
  const baseRate = mode === "rent" ? 2.35 : 410;
  const est = Math.round(area * baseRate);
  return {
    estimatedValue: est,
    minValue: Math.round(est * 0.88),
    maxValue: Math.round(est * 1.12),
    pricePerSqFt: baseRate,
    estimatedMonthlyRent: mode === "rent" ? est : Math.round((est * 0.044) / 12),
    grossRentalYieldPct: 4.4,
    comparableCount: 0,
    confidence: "baseline",
    methodology: "Fallback baseline index (Python analytics service offline)",
  };
}

export async function getMarketTrendsWithPython(city?: string) {
  const qs = city ? `?city=${encodeURIComponent(city)}` : "";
  const res = await callPython<Record<string, unknown>>(`/py/v1/insights/market-trends${qs}`);
  return (
    res ?? {
      cityFilter: city ?? "All Markets",
      totalApprovedListings: 0,
      avgSalePricePerSqFt: 0,
      avgRentPricePerSqFt: 0,
      localities: [],
    }
  );
}

export async function getAdminAnalyticsWithPython() {
  return callPython<Record<string, unknown>>("/py/v1/analytics/admin-summary");
}

export async function calculateEmiWithPython(payload: {
  principal: number;
  annualInterestRate: number;
  tenureYears: number;
  propertyValue?: number;
}) {
  const res = await callPython<Record<string, unknown>>("/py/v1/tools/emi", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res) return res;

  const months = payload.tenureYears * 12;
  const r = payload.annualInterestRate / 12 / 100;
  const emi =
    r === 0
      ? payload.principal / months
      : (payload.principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return {
    monthlyEmi: Number(emi.toFixed(2)),
    totalPayment: Number(totalPayment.toFixed(2)),
    totalInterest: Number(Math.max(0, totalPayment - payload.principal).toFixed(2)),
    principalRatioPct: Number(((payload.principal / totalPayment) * 100).toFixed(2)),
    interestRatioPct: Number((100 - (payload.principal / totalPayment) * 100).toFixed(2)),
    estimatedStampDuty: payload.propertyValue ? Number((payload.propertyValue * 0.05).toFixed(2)) : null,
    estimatedRegistrationFee: payload.propertyValue
      ? Number(Math.min(payload.propertyValue * 0.01, 5000).toFixed(2))
      : null,
  };
}

export async function convertAreaWithPython(payload: { value: number; fromUnit: string }) {
  const res = await callPython<Record<string, unknown>>("/py/v1/tools/area-convert", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res) return res;

  const factors: Record<string, number> = {
    sqft: 1,
    sqm: 10.7639104167,
    sqyd: 9,
    acre: 43560,
    hectare: 107639.104167,
    marla: 272.25,
    kanal: 5445,
    bigha: 27225,
  };
  const sqft = payload.value * (factors[payload.fromUnit] ?? 1);
  const conversions = Object.fromEntries(
    Object.entries(factors).map(([u, f]) => [u, Number((sqft / f).toFixed(4))]),
  );
  return { input: payload, conversions };
}
