import type {
  AreaConversionModel,
  EmiResultModel,
  MarketTrendsResponseModel,
  ValuationEstimateModel,
} from "../models/InsightsModel";
import { apiRequest } from "./ApiClient";

export const InsightsService = {
  async getMarketTrends(city?: string) {
    const qs = city ? `?city=${encodeURIComponent(city)}` : "";
    const res = await apiRequest<MarketTrendsResponseModel>(`/insights/market-trends${qs}`);
    return res.data;
  },

  async estimateValuation(payload: {
    city: string;
    locality: string;
    mode: "sale" | "rent";
    propertyType: string;
    areaSqFt: number;
    bedrooms: number;
    furnishing: "furnished" | "semi-furnished" | "unfurnished";
    constructionStatus: "ready-to-move" | "under-construction" | "new-launch";
    reraApproved: boolean;
    amenitiesCount: number;
  }) {
    const res = await apiRequest<ValuationEstimateModel>("/valuation/estimate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async calculateEmi(payload: {
    principal: number;
    annualInterestRate: number;
    tenureYears: number;
    propertyValue?: number;
  }) {
    const res = await apiRequest<EmiResultModel>("/tools/emi", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async convertArea(value: number, fromUnit: string) {
    const res = await apiRequest<AreaConversionModel>("/tools/area-convert", {
      method: "POST",
      body: JSON.stringify({ value, fromUnit }),
    });
    return res.data;
  },
};
