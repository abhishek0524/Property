export type PropertyMode =
  | "sale"
  | "rent"
  | "new_launch"
  | "commercial_buy"
  | "commercial_lease"
  | "pg";

export type PropertyType =
  | "apartment"
  | "builder_floor"
  | "villa"
  | "plot"
  | "studio"
  | "office"
  | "shop"
  | "warehouse"
  | "pg_room";

export type ModerationStatus = "under-screening" | "approved" | "rejected" | "flagged";

export interface ScreeningFlag {
  code: string;
  severity: "info" | "warning" | "critical";
  message: string;
}

export interface PropertyModel {
  id: string;
  slug: string;
  title: string;
  description: string;
  mode: PropertyMode;
  propertyType: PropertyType;
  price: number;
  pricePerSqFt: number;
  securityDeposit: number | null;
  maintenanceFee: number | null;
  currency: "USD" | "INR";
  priceNegotiable: boolean;
  areaSqFt: number;
  areaType: "Super Built-up" | "Carpet" | "Built-up" | "Plot Area";
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  furnishing: "furnished" | "semi-furnished" | "unfurnished";
  constructionStatus: "ready-to-move" | "under-construction" | "new-launch";
  possessionDate: string | null;
  floorNumber: number | null;
  totalFloors: number | null;
  facing: string | null;
  parkingSpaces: number;
  city: string;
  locality: string;
  addressLine: string;
  postalCode: string | null;
  coordinates: { lat: number; lng: number };
  mapPosition: { xPct: number; yPct: number };
  listerId: string;
  listerRole: "owner" | "agent" | "builder";
  listerName: string;
  listerPhone: string;
  listerVerified: boolean;
  reraApproved: boolean;
  reraId: string | null;
  isVerified: boolean;
  isFeatured: boolean;
  amenities: string[];
  nearbyLandmarks: string[];
  photos: string[];
  badgeNote: string | null;
  moderationStatus: ModerationStatus;
  moderationNote: string | null;
  screeningScore: number;
  screeningFlags: ScreeningFlag[];
  viewsCount: number;
  inquiryCount: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePropertyPayload {
  title: string;
  description: string;
  mode: PropertyMode;
  propertyType: PropertyType;
  price: number;
  securityDeposit?: number;
  currency: "USD" | "INR";
  priceNegotiable: boolean;
  areaSqFt: number;
  areaType: "Super Built-up" | "Carpet" | "Built-up" | "Plot Area";
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  furnishing: "furnished" | "semi-furnished" | "unfurnished";
  constructionStatus: "ready-to-move" | "under-construction" | "new-launch";
  possessionDate?: string;
  facing?: string;
  parkingSpaces: number;
  city: string;
  locality: string;
  addressLine: string;
  postalCode?: string;
  reraApproved: boolean;
  reraId?: string;
  amenities: string[];
  nearbyLandmarks: string[];
  photos: string[];
  badgeNote?: string;
}
