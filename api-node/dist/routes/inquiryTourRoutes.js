import { Router } from "express";
import { z } from "zod";
import { authenticateOptional, requireAuth, } from "../middleware/auth.js";
import { InquiryModel } from "../models/Inquiry.js";
import { PropertyModel } from "../models/Property.js";
import { TourModel } from "../models/Tour.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
export const inquiryRouter = Router();
export const tourRouter = Router();
const createInquirySchema = z.object({
    propertyId: z.string().min(1),
    name: z.string().min(2).max(80),
    phone: z.string().min(6).max(20),
    email: z.string().email(),
    message: z.string().min(5).max(1000),
});
inquiryRouter.post("/", authenticateOptional, async (req, res) => {
    const parsed = createInquirySchema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid inquiry payload", parsed.error.flatten());
        return;
    }
    const prop = await PropertyModel.findById(parsed.data.propertyId);
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
        return;
    }
    const inquiry = await InquiryModel.create({
        propertyId: prop._id,
        buyerId: req.user?.sub,
        listerId: prop.listerId,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        message: parsed.data.message,
        sourcePlatform: req.clientPlatform ?? "web",
    });
    await PropertyModel.updateOne({ _id: prop._id }, { $inc: { inquiryCount: 1 } });
    sendSuccess(res, {
        inquiry: {
            id: String(inquiry._id),
            propertyId: String(inquiry.propertyId),
            propertyTitle: prop.title,
            name: inquiry.name,
            phone: inquiry.phone,
            email: inquiry.email,
            message: inquiry.message,
            sourcePlatform: inquiry.sourcePlatform,
            status: inquiry.status,
            createdAt: inquiry.createdAt.toISOString(),
        },
    }, 201);
});
inquiryRouter.get("/", requireAuth, async (req, res) => {
    const scope = req.query.scope === "sent" ? "sent" : "received";
    const query = req.user.role === "admin" && req.query.all === "true"
        ? {}
        : scope === "sent"
            ? { buyerId: req.user.sub }
            : { listerId: req.user.sub };
    const items = await InquiryModel.find(query)
        .populate("propertyId", "title city locality price mode")
        .sort({ createdAt: -1 });
    sendSuccess(res, {
        items: items.map((item) => {
            const prop = item.propertyId;
            return {
                id: String(item._id),
                propertyId: prop?._id ? String(prop._id) : String(item.propertyId),
                propertyTitle: prop?.title ?? "Property Listing",
                propertyLocation: prop?.city ? `${prop.locality ?? ""}, ${prop.city}` : "",
                name: item.name,
                phone: item.phone,
                email: item.email,
                message: item.message,
                sourcePlatform: item.sourcePlatform,
                status: item.status,
                createdAt: item.createdAt.toISOString(),
            };
        }),
    });
});
inquiryRouter.patch("/:id/status", requireAuth, async (req, res) => {
    const status = z.enum(["new", "contacted", "closed"]).safeParse(req.body?.status);
    if (!status.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid inquiry status");
        return;
    }
    const inquiry = await InquiryModel.findById(req.params.id);
    if (!inquiry) {
        sendError(res, 404, "INQUIRY_NOT_FOUND", "Inquiry not found");
        return;
    }
    if (String(inquiry.listerId) !== req.user.sub && req.user.role !== "admin") {
        sendError(res, 403, "FORBIDDEN", "Not allowed to update this inquiry");
        return;
    }
    inquiry.status = status.data;
    await inquiry.save();
    sendSuccess(res, { id: String(inquiry._id), status: inquiry.status });
});
const createTourSchema = z.object({
    propertyId: z.string().min(1),
    visitorName: z.string().min(2).max(80),
    visitorPhone: z.string().min(6).max(20),
    scheduledDate: z.string().min(4).max(30),
    timeSlot: z.string().min(2).max(40),
    tourMode: z.enum(["in_person", "video"]).default("in_person"),
    notes: z.string().max(500).optional(),
});
tourRouter.post("/", authenticateOptional, async (req, res) => {
    const parsed = createTourSchema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid tour request payload", parsed.error.flatten());
        return;
    }
    const prop = await PropertyModel.findById(parsed.data.propertyId);
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
        return;
    }
    const tour = await TourModel.create({
        propertyId: prop._id,
        buyerId: req.user?.sub,
        listerId: prop.listerId,
        visitorName: parsed.data.visitorName,
        visitorPhone: parsed.data.visitorPhone,
        scheduledDate: parsed.data.scheduledDate,
        timeSlot: parsed.data.timeSlot,
        tourMode: parsed.data.tourMode,
        notes: parsed.data.notes,
        sourcePlatform: req.clientPlatform ?? "web",
    });
    sendSuccess(res, {
        tour: {
            id: String(tour._id),
            propertyId: String(tour.propertyId),
            propertyTitle: prop.title,
            visitorName: tour.visitorName,
            visitorPhone: tour.visitorPhone,
            scheduledDate: tour.scheduledDate,
            timeSlot: tour.timeSlot,
            tourMode: tour.tourMode,
            status: tour.status,
            sourcePlatform: tour.sourcePlatform,
            createdAt: tour.createdAt.toISOString(),
        },
    }, 201);
});
tourRouter.get("/", requireAuth, async (req, res) => {
    const scope = req.query.scope === "requested" ? "requested" : "received";
    const query = req.user.role === "admin" && req.query.all === "true"
        ? {}
        : scope === "requested"
            ? { buyerId: req.user.sub }
            : { listerId: req.user.sub };
    const items = await TourModel.find(query)
        .populate("propertyId", "title city locality")
        .sort({ createdAt: -1 });
    sendSuccess(res, {
        items: items.map((item) => {
            const prop = item.propertyId;
            return {
                id: String(item._id),
                propertyId: prop?._id ? String(prop._id) : String(item.propertyId),
                propertyTitle: prop?.title ?? "Property Listing",
                propertyLocation: prop?.city ? `${prop.locality ?? ""}, ${prop.city}` : "",
                visitorName: item.visitorName,
                visitorPhone: item.visitorPhone,
                scheduledDate: item.scheduledDate,
                timeSlot: item.timeSlot,
                tourMode: item.tourMode,
                status: item.status,
                sourcePlatform: item.sourcePlatform,
                createdAt: item.createdAt.toISOString(),
            };
        }),
    });
});
tourRouter.patch("/:id/status", requireAuth, async (req, res) => {
    const status = z.enum(["requested", "confirmed", "completed", "cancelled"]).safeParse(req.body?.status);
    if (!status.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid tour status");
        return;
    }
    const tour = await TourModel.findById(req.params.id);
    if (!tour) {
        sendError(res, 404, "TOUR_NOT_FOUND", "Tour not found");
        return;
    }
    if (String(tour.listerId) !== req.user.sub &&
        String(tour.buyerId ?? "") !== req.user.sub &&
        req.user.role !== "admin") {
        sendError(res, 403, "FORBIDDEN", "Not allowed to update this tour");
        return;
    }
    tour.status = status.data;
    await tour.save();
    sendSuccess(res, { id: String(tour._id), status: tour.status });
});
