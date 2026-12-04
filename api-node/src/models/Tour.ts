import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ITour extends Document {
  propertyId: Types.ObjectId;
  buyerId?: Types.ObjectId;
  listerId: Types.ObjectId;
  visitorName: string;
  visitorPhone: string;
  scheduledDate: string;
  timeSlot: string;
  tourMode: "in_person" | "video";
  notes?: string;
  sourcePlatform: "web" | "ios" | "android";
  status: "requested" | "confirmed" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const tourSchema = new Schema<ITour>(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    listerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    visitorName: { type: String, required: true, trim: true },
    visitorPhone: { type: String, required: true, trim: true },
    scheduledDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    tourMode: { type: String, enum: ["in_person", "video"], default: "in_person" },
    notes: { type: String, trim: true },
    sourcePlatform: { type: String, enum: ["web", "ios", "android"], default: "web" },
    status: {
      type: String,
      enum: ["requested", "confirmed", "completed", "cancelled"],
      default: "requested",
      index: true,
    },
  },
  { timestamps: true },
);

export const TourModel = mongoose.model<ITour>("Tour", tourSchema);
