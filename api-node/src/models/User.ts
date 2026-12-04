import mongoose, { Schema, type Document } from "mongoose";
import type { UserRole } from "../utils/jwt.js";

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  isVerified: boolean;
  reraNumber?: string;
  companyName?: string;
  preferredLanguage: "en" | "hi";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["consumer", "owner", "agent", "builder", "admin"],
      default: "consumer",
      index: true,
    },
    isVerified: { type: Boolean, default: false },
    reraNumber: { type: String, trim: true },
    companyName: { type: String, trim: true },
    preferredLanguage: { type: String, enum: ["en", "hi"], default: "en" },
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<IUser>("User", userSchema);
