import mongoose, { Schema } from "mongoose";
const userSchema = new Schema({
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
}, { timestamps: true });
export const UserModel = mongoose.model("User", userSchema);
