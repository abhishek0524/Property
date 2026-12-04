import mongoose, { Schema } from "mongoose";
const deviceSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    platform: { type: String, enum: ["ios", "android", "web"], required: true },
    pushToken: { type: String, required: true, unique: true, trim: true },
    appVersion: { type: String, required: true, trim: true },
    deviceModel: { type: String, trim: true },
    osVersion: { type: String, trim: true },
    locale: { type: String, default: "en" },
    active: { type: Boolean, default: true },
}, { timestamps: true });
export const DeviceModel = mongoose.model("Device", deviceSchema);
