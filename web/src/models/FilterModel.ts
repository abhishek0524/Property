export type QuickChipFilter =
  | "all"
  | "sale"
  | "rent"
  | "owner"
  | "verified"
  | "rera"
  | "new_launch";

export type SortOrder = "recommended" | "newest" | "price_asc" | "price_desc" | "area_desc";

export interface DiscoveryFilterState {
  q: string;
  mode: string;
  propertyType: string;
  listerRole: string;
  furnishing: string;
  constructionStatus: string;
  bedrooms: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  verifiedOnly: boolean;
  reraOnly: boolean;
  sort: SortOrder;
}

export const INITIAL_DISCOVERY_FILTERS: DiscoveryFilterState = {
  q: "",
  mode: "all",
  propertyType: "all",
  listerRole: "all",
  furnishing: "all",
  constructionStatus: "all",
  bedrooms: "",
  minPrice: "",
  maxPrice: "",
  minArea: "",
  verifiedOnly: false,
  reraOnly: false,
  sort: "recommended",
};
