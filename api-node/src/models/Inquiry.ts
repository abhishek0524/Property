import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IInquiry extends Document {
  propertyId: Types.ObjectId;
  buyerId?: Types.ObjectId;
  listerId: Types.ObjectId;
  name: string;
  phone: string;
  email: string;
  message: string;
  sourcePlatform: "web" | "ios" | "android";
  status: "new" | "contacted" | "closed";
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    listerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    sourcePlatform: { type: String, enum: ["web", "ios", "android"], default: "web" },
    status: { type: String, enum: ["new", "contacted", "closed"], default: "new", index: true },
  },
  { timestamps: true },
);

export const InquiryModel = mongoose.model<IInquiry>("Inquiry", inquirySchema);
