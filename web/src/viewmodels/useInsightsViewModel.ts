import { useEffect, useState } from "react";
import type {
  AreaConversionModel,
  EmiResultModel,
  MarketTrendsResponseModel,
} from "../models/InsightsModel";
import { InsightsService } from "../services/InsightsService";

export function useInsightsViewModel() {
  const [cityFilter, setCityFilter] = useState("");
  const [trends, setTrends] = useState<MarketTrendsResponseModel | null>(null);
  const [loadingTrends, setLoadingTrends] = useState(false);

  // EMI calculator state
  const [principal, setPrincipal] = useState(650000);
  const [interestRate, setInterestRate] = useState(6.5);
  const [tenureYears, setTenureYears] = useState(30);
  const [emiResult, setEmiResult] = useState<EmiResultModel | null>(null);

  // Area unit converter state
  const [areaValue, setAreaValue] = useState(2140);
  const [areaUnit, setAreaUnit] = useState("sqft");
  const [areaResult, setAreaResult] = useState<AreaConversionModel | null>(null);

  useEffect(() => {
    setLoadingTrends(true);
    InsightsService.getMarketTrends(cityFilter || undefined)
      .then(setTrends)
      .finally(() => setLoadingTrends(false));
  }, [cityFilter]);

  useEffect(() => {
    if (principal <= 0 || tenureYears <= 0) return;
    InsightsService.calculateEmi({
      principal,
      annualInterestRate: interestRate,
      tenureYears,
      propertyValue: Math.round(principal * 1.25),
    }).then(setEmiResult);
  }, [principal, interestRate, tenureYears]);

  useEffect(() => {
    if (areaValue < 0) return;
    InsightsService.convertArea(areaValue, areaUnit).then(setAreaResult);
  }, [areaValue, areaUnit]);

  return {
    cityFilter,
    setCityFilter,
    trends,
    loadingTrends,
    principal,
    setPrincipal,
    interestRate,
    setInterestRate,
    tenureYears,
    setTenureYears,
    emiResult,
    areaValue,
    setAreaValue,
    areaUnit,
    setAreaUnit,
    areaResult,
  };
}
