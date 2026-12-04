import { Router } from "express";
import { z } from "zod";
import { authenticateOptional } from "../middleware/auth.js";
import { DeviceModel } from "../models/Device.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
export const deviceRouter = Router();
deviceRouter.get("/app/config", (_req, res) => {
    sendSuccess(res, {
        apiVersion: "v1",
        brandName: "Keystone",
        supportedLanguages: ["en", "hi"],
        supportedModes: ["sale", "rent", "new_launch", "commercial_buy", "commercial_lease", "pg"],
        mobileCompatibility: {
            ios: { minSupportedVersion: "1.0.0", latestVersion: "1.0.0", bundleId: "com.keystone.property" },
            android: { minSupportedVersion: "1.0.0", latestVersion: "1.0.0", packageId: "com.keystone.property" },
        },
        designTokens: {
            lightPrimary: "#00362A",
            lightSecondary: "#994626",
            lightSurface: "#FEF8F2",
            darkPrimary: "#A0D1BF",
            darkSecondary: "#FFB59B",
            darkSurface: "#151310",
        },
    });
});
deviceRouter.post("/devices/register", authenticateOptional, async (req, res) => {
    const schema = z.object({
        platform: z.enum(["ios", "android", "web"]),
        pushToken: z.string().min(8).max(512),
        appVersion: z.string().min(1).max(32),
        deviceModel: z.string().max(80).optional(),
        osVersion: z.string().max(40).optional(),
        locale: z.string().max(16).default("en"),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid device payload", parsed.error.flatten());
        return;
    }
    const device = await DeviceModel.findOneAndUpdate({ pushToken: parsed.data.pushToken }, {
        $set: {
            ...parsed.data,
            userId: req.user?.sub,
            active: true,
        },
    }, { upsert: true, new: true });
    sendSuccess(res, {
        deviceId: String(device._id),
        platform: device.platform,
        appVersion: device.appVersion,
        active: device.active,
    }, 201);
});
deviceRouter.post("/devices/unregister", async (req, res) => {
    const pushToken = String(req.body?.pushToken ?? "").trim();
    if (!pushToken) {
        sendError(res, 400, "VALIDATION_ERROR", "pushToken is required");
        return;
    }
    await DeviceModel.updateOne({ pushToken }, { $set: { active: false } });
    sendSuccess(res, { unregistered: true });
});
