import { Router } from "express";
import { z } from "zod";
import { calculateEmiWithPython, convertAreaWithPython, estimateValuationWithPython, getMarketTrendsWithPython, } from "../services/pythonBridge.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
export const insightsRouter = Router();
insightsRouter.get("/market-trends", async (req, res) => {
    const city = req.query.city ? String(req.query.city).trim() : undefined;
    const trends = await getMarketTrendsWithPython(city);
    sendSuccess(res, trends);
});
insightsRouter.post("/valuation/estimate", async (req, res) => {
    const schema = z.object({
        city: z.string().min(1),
        locality: z.string().min(1),
        mode: z.enum(["sale", "rent"]).default("sale"),
        propertyType: z.string().default("apartment"),
        areaSqFt: z.number().positive(),
        bedrooms: z.number().int().min(0).default(2),
        furnishing: z.enum(["furnished", "semi-furnished", "unfurnished"]).default("semi-furnished"),
        constructionStatus: z
            .enum(["ready-to-move", "under-construction", "new-launch"])
            .default("ready-to-move"),
        reraApproved: z.boolean().default(false),
        amenitiesCount: z.number().int().min(0).default(0),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid valuation input", parsed.error.flatten());
        return;
    }
    const valuation = await estimateValuationWithPython(parsed.data);
    sendSuccess(res, valuation);
});
insightsRouter.post("/tools/emi", async (req, res) => {
    const schema = z.object({
        principal: z.number().positive(),
        annualInterestRate: z.number().min(0).max(35),
        tenureYears: z.number().int().min(1).max(40),
        propertyValue: z.number().positive().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid EMI input", parsed.error.flatten());
        return;
    }
    const emi = await calculateEmiWithPython(parsed.data);
    sendSuccess(res, emi);
});
insightsRouter.post("/tools/area-convert", async (req, res) => {
    const schema = z.object({
        value: z.number().nonnegative(),
        fromUnit: z.enum(["sqft", "sqm", "sqyd", "acre", "hectare", "marla", "kanal", "bigha"]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid area conversion input", parsed.error.flatten());
        return;
    }
    const result = await convertAreaWithPython(parsed.data);
    sendSuccess(res, result);
});
