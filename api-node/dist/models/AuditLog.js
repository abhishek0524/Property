import mongoose, { Schema } from "mongoose";
const auditLogSchema = new Schema({
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    actorName: { type: String, required: true },
    action: { type: String, required: true, index: true },
    targetType: {
        type: String,
        enum: ["property", "user", "inquiry", "tour"],
        required: true,
    },
    targetId: { type: String, required: true },
    details: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: { createdAt: true, updatedAt: false } });
export const AuditLogModel = mongoose.model("AuditLog", auditLogSchema);
