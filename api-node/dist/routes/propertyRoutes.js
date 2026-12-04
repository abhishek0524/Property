import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { authenticateOptional, requireAuth, } from "../middleware/auth.js";
import { FavoriteModel } from "../models/Favorite.js";
import { PropertyModel } from "../models/Property.js";
import { UserModel } from "../models/User.js";
import { screenListingWithPython } from "../services/pythonBridge.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { serializeProperty } from "../utils/serializers.js";
export const propertyRouter = Router();
const createPropertySchema = z.object({
    title: z.string().min(4).max(160),
    description: z.string().min(15).max(3000),
    mode: z.enum(["sale", "rent", "new_launch", "commercial_buy", "commercial_lease", "pg"]),
    propertyType: z.enum([
        "apartment",
        "builder_floor",
        "villa",
        "plot",
        "studio",
        "office",
        "shop",
        "warehouse",
        "pg_room",
    ]),
    price: z.number().positive(),
    securityDeposit: z.number().nonnegative().optional(),
    maintenanceFee: z.number().nonnegative().optional(),
    currency: z.enum(["USD", "INR"]).default("USD"),
    priceNegotiable: z.boolean().default(false),
    areaSqFt: z.number().positive(),
    areaType: z.enum(["Super Built-up", "Carpet", "Built-up", "Plot Area"]).default("Super Built-up"),
    bedrooms: z.number().int().min(0).max(20).default(2),
    bathrooms: z.number().min(0).max(20).default(2),
    balconies: z.number().int().min(0).max(10).default(1),
    furnishing: z.enum(["furnished", "semi-furnished", "unfurnished"]).default("semi-furnished"),
    constructionStatus: z
        .enum(["ready-to-move", "under-construction", "new-launch"])
        .default("ready-to-move"),
    possessionDate: z.string().optional(),
    floorNumber: z.number().int().optional(),
    totalFloors: z.number().int().optional(),
    facing: z.string().optional(),
    parkingSpaces: z.number().int().min(0).default(1),
    city: z.string().min(2).max(80),
    locality: z.string().min(2).max(100),
    addressLine: z.string().min(4).max(200),
    postalCode: z.string().max(20).optional(),
    coordinates: z
        .object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
    })
        .default({ lat: 45.5231, lng: -122.6765 }),
    mapPosition: z
        .object({
        xPct: z.number().min(5).max(95),
        yPct: z.number().min(5).max(95),
    })
        .optional(),
    reraApproved: z.boolean().default(false),
    reraId: z.string().max(80).optional(),
    amenities: z.array(z.string()).default([]),
    nearbyLandmarks: z.array(z.string()).default([]),
    photos: z.array(z.string()).default([]),
    badgeNote: z.string().max(80).optional(),
});
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
propertyRouter.get("/", authenticateOptional, async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));
    const q = String(req.query.q ?? "").trim();
    const mode = String(req.query.mode ?? "").trim();
    const propertyType = String(req.query.propertyType ?? "").trim();
    const listerRole = String(req.query.listerRole ?? "").trim();
    const furnishing = String(req.query.furnishing ?? "").trim();
    const constructionStatus = String(req.query.constructionStatus ?? "").trim();
    const city = String(req.query.city ?? "").trim();
    const bedroomsParam = req.query.bedrooms !== undefined ? Number(req.query.bedrooms) : undefined;
    const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : undefined;
    const minArea = req.query.minArea !== undefined ? Number(req.query.minArea) : undefined;
    const maxArea = req.query.maxArea !== undefined ? Number(req.query.maxArea) : undefined;
    const verifiedOnly = req.query.verifiedOnly === "true";
    const reraOnly = req.query.reraOnly === "true";
    const sort = String(req.query.sort ?? "recommended");
    const filter = {
        moderationStatus: "approved",
    };
    if (mode && mode !== "all")
        filter.mode = mode;
    if (propertyType && propertyType !== "all")
        filter.propertyType = propertyType;
    if (listerRole && listerRole !== "all")
        filter.listerRole = listerRole;
    if (furnishing && furnishing !== "all")
        filter.furnishing = furnishing;
    if (constructionStatus && constructionStatus !== "all") {
        filter.constructionStatus = constructionStatus;
    }
    if (city) {
        filter.city = { $regex: escapeRegex(city), $options: "i" };
    }
    if (verifiedOnly)
        filter.isVerified = true;
    if (reraOnly)
        filter.reraApproved = true;
    if (bedroomsParam !== undefined && !Number.isNaN(bedroomsParam)) {
        filter.bedrooms = bedroomsParam >= 4 ? { $gte: 4 } : bedroomsParam;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
        const priceQuery = {};
        if (minPrice !== undefined && !Number.isNaN(minPrice))
            priceQuery.$gte = minPrice;
        if (maxPrice !== undefined && !Number.isNaN(maxPrice))
            priceQuery.$lte = maxPrice;
        if (Object.keys(priceQuery).length > 0)
            filter.price = priceQuery;
    }
    if (minArea !== undefined || maxArea !== undefined) {
        const areaQuery = {};
        if (minArea !== undefined && !Number.isNaN(minArea))
            areaQuery.$gte = minArea;
        if (maxArea !== undefined && !Number.isNaN(maxArea))
            areaQuery.$lte = maxArea;
        if (Object.keys(areaQuery).length > 0)
            filter.areaSqFt = areaQuery;
    }
    if (q) {
        const rx = { $regex: escapeRegex(q), $options: "i" };
        filter.$or = [
            { title: rx },
            { city: rx },
            { locality: rx },
            { addressLine: rx },
            { postalCode: rx },
            { description: rx },
        ];
    }
    let sortStage = { isFeatured: -1, createdAt: -1 };
    if (sort === "price_asc")
        sortStage = { price: 1 };
    else if (sort === "price_desc")
        sortStage = { price: -1 };
    else if (sort === "newest")
        sortStage = { createdAt: -1 };
    else if (sort === "area_desc")
        sortStage = { areaSqFt: -1 };
    const [items, total] = await Promise.all([
        PropertyModel.find(filter)
            .sort(sortStage)
            .skip((page - 1) * limit)
            .limit(limit),
        PropertyModel.countDocuments(filter),
    ]);
    let favSet = new Set();
    if (req.user) {
        const favs = await FavoriteModel.find({
            userId: req.user.sub,
            propertyId: { $in: items.map((i) => i._id) },
        });
        favSet = new Set(favs.map((f) => String(f.propertyId)));
    }
    sendSuccess(res, {
        items: items.map((item) => serializeProperty(item, { isFavorite: favSet.has(String(item._id)) })),
    }, 200, {
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
            hasNext: page * limit < total,
        },
    });
});
propertyRouter.get("/my-listings", requireAuth, async (req, res) => {
    const items = await PropertyModel.find({ listerId: req.user.sub }).sort({ createdAt: -1 });
    sendSuccess(res, {
        items: items.map((item) => serializeProperty(item, { includePrivatePhone: true })),
    });
});
propertyRouter.get("/:id", authenticateOptional, async (req, res) => {
    const id = String(req.params.id);
    const prop = await (id.match(/^[0-9a-fA-F]{24}$/)
        ? PropertyModel.findById(id)
        : PropertyModel.findOne({ slug: id }));
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property listing not found");
        return;
    }
    // Only expose non-approved listings to their owner or admin
    const isOwner = req.user && String(prop.listerId) === req.user.sub;
    const isAdmin = req.user?.role === "admin";
    if (prop.moderationStatus !== "approved" && !isOwner && !isAdmin) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property listing is currently under review");
        return;
    }
    await PropertyModel.updateOne({ _id: prop._id }, { $inc: { viewsCount: 1 } });
    let isFavorite = false;
    if (req.user) {
        const fav = await FavoriteModel.findOne({ userId: req.user.sub, propertyId: prop._id });
        isFavorite = Boolean(fav);
    }
    sendSuccess(res, {
        property: serializeProperty(prop, {
            isFavorite,
            includePrivatePhone: Boolean(isOwner || isAdmin),
        }),
    });
});
propertyRouter.post("/", requireAuth, async (req, res) => {
    const parsed = createPropertySchema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid property payload", parsed.error.flatten());
        return;
    }
    const user = await UserModel.findById(req.user.sub);
    if (!user) {
        sendError(res, 401, "USER_NOT_FOUND", "Authenticated user not found");
        return;
    }
    const data = parsed.data;
    const listerRole = user.role === "agent" || user.role === "builder" ? user.role : "owner";
    const screenMode = data.mode === "rent" || data.mode === "commercial_lease" || data.mode === "pg"
        ? "rent"
        : "sale";
    const screening = await screenListingWithPython({
        title: data.title,
        description: data.description,
        mode: screenMode,
        propertyType: data.propertyType,
        city: data.city,
        locality: data.locality,
        addressLine: data.addressLine,
        price: data.price,
        areaSqFt: data.areaSqFt,
        bedrooms: data.bedrooms,
        photosCount: data.photos.length,
        reraId: data.reraId,
        listerRole,
    });
    const slugBase = data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 48);
    const slug = `${slugBase}-${crypto.randomBytes(3).toString("hex")}`;
    const defaultPhoto = data.photos.length > 0
        ? data.photos
        : [
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        ];
    const created = await PropertyModel.create({
        ...data,
        slug,
        photos: defaultPhoto,
        mapPosition: data.mapPosition ?? {
            xPct: 22 + Math.floor(Math.random() * 56),
            yPct: 18 + Math.floor(Math.random() * 62),
        },
        listerId: user._id,
        listerRole,
        listerName: user.companyName ? `${user.name} · ${user.companyName}` : user.name,
        listerPhone: user.phone,
        listerVerified: user.isVerified,
        isVerified: user.isVerified && screening.qualityScore >= 85,
        isFeatured: false,
        moderationStatus: user.role === "admin"
            ? "approved"
            : screening.recommendedStatus === "flagged"
                ? "flagged"
                : "under-screening",
        screeningScore: screening.qualityScore,
        screeningFlags: screening.flags,
    });
    sendSuccess(res, {
        property: serializeProperty(created, { includePrivatePhone: true }),
        screening,
    }, 201);
});
propertyRouter.patch("/:id", requireAuth, async (req, res) => {
    const prop = await PropertyModel.findById(req.params.id);
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
        return;
    }
    if (String(prop.listerId) !== req.user.sub && req.user.role !== "admin") {
        sendError(res, 403, "FORBIDDEN", "Only the listing owner or admin can update this property");
        return;
    }
    const updateSchema = createPropertySchema.partial();
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid update payload", parsed.error.flatten());
        return;
    }
    Object.assign(prop, parsed.data);
    await prop.save();
    sendSuccess(res, { property: serializeProperty(prop, { includePrivatePhone: true }) });
});
propertyRouter.delete("/:id", requireAuth, async (req, res) => {
    const prop = await PropertyModel.findById(req.params.id);
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
        return;
    }
    if (String(prop.listerId) !== req.user.sub && req.user.role !== "admin") {
        sendError(res, 403, "FORBIDDEN", "Only the listing owner or admin can delete this property");
        return;
    }
    await prop.deleteOne();
    await FavoriteModel.deleteMany({ propertyId: prop._id });
    sendSuccess(res, { deletedId: String(prop._id) });
});
propertyRouter.post("/:id/contact-reveal", requireAuth, async (req, res) => {
    const prop = await PropertyModel.findById(req.params.id);
    if (!prop) {
        sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
        return;
    }
    sendSuccess(res, {
        propertyId: String(prop._id),
        listerName: prop.listerName,
        listerRole: prop.listerRole,
        listerPhone: prop.listerPhone,
        listerVerified: prop.listerVerified,
    });
});
