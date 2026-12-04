import mongoose, { Schema, type Document, type Types } from "mongoose";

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

export interface IProperty extends Document {
  slug: string;
  title: string;
  description: string;
  mode: PropertyMode;
  propertyType: PropertyType;
  price: number;
  securityDeposit?: number;
  maintenanceFee?: number;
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
  floorNumber?: number;
  totalFloors?: number;
  facing?: string;
  parkingSpaces: number;
  city: string;
  locality: string;
  addressLine: string;
  postalCode?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  mapPosition: {
    xPct: number;
    yPct: number;
  };
  listerId: Types.ObjectId;
  listerRole: "owner" | "agent" | "builder";
  listerName: string;
  listerPhone: string;
  listerVerified: boolean;
  reraApproved: boolean;
  reraId?: string;
  isVerified: boolean;
  isFeatured: boolean;
  amenities: string[];
  nearbyLandmarks: string[];
  photos: string[];
  badgeNote?: string;
  moderationStatus: ModerationStatus;
  moderationNote?: string;
  screeningScore: number;
  screeningFlags: Array<{
    code: string;
    severity: "info" | "warning" | "critical";
    message: string;
  }>;
  viewsCount: number;
  inquiryCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const propertySchema = new Schema<IProperty>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    mode: {
      type: String,
      enum: ["sale", "rent", "new_launch", "commercial_buy", "commercial_lease", "pg"],
      required: true,
      index: true,
    },
    propertyType: {
      type: String,
      enum: [
        "apartment",
        "builder_floor",
        "villa",
        "plot",
        "studio",
        "office",
        "shop",
        "warehouse",
        "pg_room",
      ],
      required: true,
      index: true,
    },
    price: { type: Number, required: true, min: 1, index: true },
    securityDeposit: { type: Number, min: 0 },
    maintenanceFee: { type: Number, min: 0 },
    currency: { type: String, enum: ["USD", "INR"], default: "USD" },
    priceNegotiable: { type: Boolean, default: false },
    areaSqFt: { type: Number, required: true, min: 1 },
    areaType: {
      type: String,
      enum: ["Super Built-up", "Carpet", "Built-up", "Plot Area"],
      default: "Super Built-up",
    },
    bedrooms: { type: Number, default: 2, min: 0, index: true },
    bathrooms: { type: Number, default: 2, min: 0 },
    balconies: { type: Number, default: 1, min: 0 },
    furnishing: {
      type: String,
      enum: ["furnished", "semi-furnished", "unfurnished"],
      default: "semi-furnished",
      index: true,
    },
    constructionStatus: {
      type: String,
      enum: ["ready-to-move", "under-construction", "new-launch"],
      default: "ready-to-move",
      index: true,
    },
    possessionDate: { type: String },
    floorNumber: { type: Number },
    totalFloors: { type: Number },
    facing: { type: String },
    parkingSpaces: { type: Number, default: 1 },
    city: { type: String, required: true, trim: true, index: true },
    locality: { type: String, required: true, trim: true, index: true },
    addressLine: { type: String, required: true, trim: true },
    postalCode: { type: String, trim: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    mapPosition: {
      xPct: { type: Number, default: 50 },
      yPct: { type: Number, default: 50 },
    },
    listerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    listerRole: { type: String, enum: ["owner", "agent", "builder"], required: true, index: true },
    listerName: { type: String, required: true },
    listerPhone: { type: String, required: true },
    listerVerified: { type: Boolean, default: false },
    reraApproved: { type: Boolean, default: false, index: true },
    reraId: { type: String },
    isVerified: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    amenities: [{ type: String }],
    nearbyLandmarks: [{ type: String }],
    photos: [{ type: String }],
    badgeNote: { type: String },
    moderationStatus: {
      type: String,
      enum: ["under-screening", "approved", "rejected", "flagged"],
      default: "under-screening",
      index: true,
    },
    moderationNote: { type: String },
    screeningScore: { type: Number, default: 100 },
    screeningFlags: [
      {
        code: String,
        severity: { type: String, enum: ["info", "warning", "critical"] },
        message: String,
      },
    ],
    viewsCount: { type: Number, default: 0 },
    inquiryCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

propertySchema.index({
  title: "text",
  description: "text",
  city: "text",
  locality: "text",
  addressLine: "text",
});

export const PropertyModel = mongoose.model<IProperty>("Property", propertySchema);
