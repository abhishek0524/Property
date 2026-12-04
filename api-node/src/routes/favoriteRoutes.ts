import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { FavoriteModel } from "../models/Favorite.js";
import { PropertyModel } from "../models/Property.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { serializeProperty } from "../utils/serializers.js";

export const favoriteRouter = Router();

favoriteRouter.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const favs = await FavoriteModel.find({ userId: req.user!.sub }).sort({ createdAt: -1 });
  const propIds = favs.map((f) => f.propertyId);
  const props = await PropertyModel.find({ _id: { $in: propIds } });
  sendSuccess(res, {
    items: props.map((p) => serializeProperty(p, { isFavorite: true })),
    propertyIds: props.map((p) => String(p._id)),
  });
});

favoriteRouter.post("/:propertyId/toggle", requireAuth, async (req: AuthenticatedRequest, res) => {
  const { propertyId } = req.params;
  const prop = await PropertyModel.findById(propertyId);
  if (!prop) {
    sendError(res, 404, "PROPERTY_NOT_FOUND", "Property not found");
    return;
  }

  const existing = await FavoriteModel.findOne({
    userId: req.user!.sub,
    propertyId: prop._id,
  });

  if (existing) {
    await existing.deleteOne();
    sendSuccess(res, { propertyId, isFavorite: false });
    return;
  }

  await FavoriteModel.create({
    userId: req.user!.sub,
    propertyId: prop._id,
  });
  sendSuccess(res, { propertyId, isFavorite: true }, 201);
});
