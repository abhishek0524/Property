import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AuditLogModel } from "../models/AuditLog.js";
import { InquiryModel } from "../models/Inquiry.js";
import { PropertyModel } from "../models/Property.js";
import { TourModel } from "../models/Tour.js";
import { UserModel } from "../models/User.js";
import { getAdminAnalyticsWithPython } from "../services/pythonBridge.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { serializeProperty, serializeUser } from "../utils/serializers.js";
export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("admin"));
adminRouter.get("/overview", async (_req, res) => {
    const [totalProperties, approvedCount, screeningCount, flaggedCount, rejectedCount, totalUsers, verifiedListers, totalInquiries, totalTours, pythonSummary,] = await Promise.all([
        PropertyModel.countDocuments({}),
        PropertyModel.countDocuments({ moderationStatus: "approved" }),
        PropertyModel.countDocuments({ moderationStatus: "under-screening" }),
        PropertyModel.countDocuments({ moderationStatus: "flagged" }),
        PropertyModel.countDocuments({ moderationStatus: "rejected" }),
        UserModel.countDocuments({}),
        UserModel.countDocuments({ role: { $in: ["owner", "agent", "builder"] }, isVerified: true }),
        InquiryModel.countDocuments({}),
        TourModel.countDocuments({}),
        getAdminAnalyticsWithPython(),
    ]);
    sendSuccess(res, {
        kpis: {
            totalProperties,
            approvedCount,
            screeningCount,
            flaggedCount,
            rejectedCount,
            totalUsers,
            verifiedListers,
            totalInquiries,
            totalTours,
        },
        pythonAnalytics: pythonSummary,
    });
});
adminRouter.get("/properties", async (req, res) => {
    const status = String(req.query.status ?? "all");
    const query = {};
    if (status !== "all")
        query.moderationStatus = status;
    const items = await PropertyModel.find(query).sort({ createdAt: -1 }).limit(100);
    sendSuccess(res, {
        items: items.map((p) => serializeProperty(p, { includePrivatePhone: true })),
    });
});
adminRouter.patch("/properties/:id/moderation", async (req, res) => {
    const schema = z.object({
        moderationStatus: z.enum(["under-screening", "approved", "rejected", "flagged"]),
        isVerified: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        moderationNote: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid moderation payload", parsed.error.flatten());
        return;
    }
    const prop = await PropertyModel.findByIdAndUpdate(req.params.id, { $set: parsed.data }, { new: true });
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
        return;
    }
    await AuditLogModel.create({
        actorId: req.user.sub,
        actorName: req.user.name,
        action: `property.${parsed.data.moderationStatus}`,
        targetType: "property",
        targetId: String(prop._id),
        details: {
            title: prop.title,
            isVerified: prop.isVerified,
            isFeatured: prop.isFeatured,
            moderationNote: prop.moderationNote,
        },
    });
    sendSuccess(res, {
        property: serializeProperty(prop, { includePrivatePhone: true }),
    });
});
adminRouter.get("/users", async (_req, res) => {
    const users = await UserModel.find({}).sort({ createdAt: -1 }).limit(100);
    sendSuccess(res, {
        items: users.map(serializeUser),
    });
});
adminRouter.patch("/users/:id/verify", async (req, res) => {
    const isVerified = Boolean(req.body?.isVerified);
    const user = await UserModel.findByIdAndUpdate(req.params.id, { $set: { isVerified } }, { new: true });
    if (!user) {
        sendError(res, 404, "USER_NOT_FOUND", "User not found");
        return;
    }
    await PropertyModel.updateMany({ listerId: user._id }, { $set: { listerVerified: isVerified } });
    await AuditLogModel.create({
        actorId: req.user.sub,
        actorName: req.user.name,
        action: isVerified ? "user.verified" : "user.unverified",
        targetType: "user",
        targetId: String(user._id),
        details: { email: user.email, role: user.role },
    });
    sendSuccess(res, { user: serializeUser(user) });
});
adminRouter.get("/audit-logs", async (_req, res) => {
    const logs = await AuditLogModel.find({}).sort({ createdAt: -1 }).limit(50);
    sendSuccess(res, {
        items: logs.map((log) => ({
            id: String(log._id),
            actorName: log.actorName,
            action: log.action,
            targetType: log.targetType,
            targetId: log.targetId,
            details: log.details,
            createdAt: log.createdAt.toISOString(),
        })),
    });
});
