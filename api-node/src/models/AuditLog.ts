import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IAuditLog extends Document {
  actorId?: Types.ObjectId;
  actorName: string;
  action: string;
  targetType: "property" | "user" | "inquiry" | "tour";
  targetId: string;
  details: Record<string, unknown>;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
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
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const AuditLogModel = mongoose.model<IAuditLog>("AuditLog", auditLogSchema);
