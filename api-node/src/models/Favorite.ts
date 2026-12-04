import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IFavorite extends Document {
  userId: Types.ObjectId;
  propertyId: Types.ObjectId;
  createdAt: Date;
}

const favoriteSchema = new Schema<IFavorite>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

favoriteSchema.index({ userId: 1, propertyId: 1 }, { unique: true });

export const FavoriteModel = mongoose.model<IFavorite>("Favorite", favoriteSchema);
