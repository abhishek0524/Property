import type { IProperty } from "../models/Property.js";
import type { IUser } from "../models/User.js";

export function serializeUser(user: IUser) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isVerified: user.isVerified,
    reraNumber: user.reraNumber ?? null,
    companyName: user.companyName ?? null,
    preferredLanguage: user.preferredLanguage,
    createdAt: user.createdAt.toISOString(),
  };
}

export function serializeProperty(
  prop: IProperty,
  options: { isFavorite?: boolean; includePrivatePhone?: boolean } = {},
) {
  const pricePerSqFt = prop.areaSqFt > 0 ? Number((prop.price / prop.areaSqFt).toFixed(2)) : 0;
  return {
    id: String(prop._id),
    slug: prop.slug,
    title: prop.title,
    description: prop.description,
    mode: prop.mode,
    propertyType: prop.propertyType,
    price: prop.price,
    pricePerSqFt,
    securityDeposit: prop.securityDeposit ?? null,
    maintenanceFee: prop.maintenanceFee ?? null,
    currency: prop.currency,
    priceNegotiable: prop.priceNegotiable,
    areaSqFt: prop.areaSqFt,
    areaType: prop.areaType,
    bedrooms: prop.bedrooms,
    bathrooms: prop.bathrooms,
    balconies: prop.balconies,
    furnishing: prop.furnishing,
    constructionStatus: prop.constructionStatus,
    possessionDate: prop.possessionDate ?? null,
    floorNumber: prop.floorNumber ?? null,
    totalFloors: prop.totalFloors ?? null,
    facing: prop.facing ?? null,
    parkingSpaces: prop.parkingSpaces,
    city: prop.city,
    locality: prop.locality,
    addressLine: prop.addressLine,
    postalCode: prop.postalCode ?? null,
    coordinates: prop.coordinates,
    mapPosition: prop.mapPosition,
    listerId: String(prop.listerId),
    listerRole: prop.listerRole,
    listerName: prop.listerName,
    listerPhone: options.includePrivatePhone ? prop.listerPhone : maskPhone(prop.listerPhone),
    listerVerified: prop.listerVerified,
    reraApproved: prop.reraApproved,
    reraId: prop.reraId ?? null,
    isVerified: prop.isVerified,
    isFeatured: prop.isFeatured,
    amenities: prop.amenities,
    nearbyLandmarks: prop.nearbyLandmarks,
    photos: prop.photos,
    badgeNote: prop.badgeNote ?? null,
    moderationStatus: prop.moderationStatus,
    moderationNote: prop.moderationNote ?? null,
    screeningScore: prop.screeningScore,
    screeningFlags: prop.screeningFlags ?? [],
    viewsCount: prop.viewsCount,
    inquiryCount: prop.inquiryCount,
    isFavorite: Boolean(options.isFavorite),
    createdAt: prop.createdAt.toISOString(),
    updatedAt: prop.updatedAt.toISOString(),
  };
}

function maskPhone(phone: string): string {
  if (phone.length <= 4) return "****";
  return `${phone.slice(0, 3)}••••${phone.slice(-3)}`;
}
