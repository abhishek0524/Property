import type { DiscoveryFilterState } from "../models/FilterModel";
import type { CreatePropertyPayload, PropertyModel } from "../models/PropertyModel";
import type { InquiryModel, TourModel } from "../models/UserModel";
import { apiRequest } from "./ApiClient";

export const PropertyService = {
  async searchProperties(filters: DiscoveryFilterState, page = 1, limit = 20) {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    if (filters.q.trim()) params.set("q", filters.q.trim());
    if (filters.mode && filters.mode !== "all") params.set("mode", filters.mode);
    if (filters.propertyType && filters.propertyType !== "all") {
      params.set("propertyType", filters.propertyType);
    }
    if (filters.listerRole && filters.listerRole !== "all") {
      params.set("listerRole", filters.listerRole);
    }
    if (filters.furnishing && filters.furnishing !== "all") {
      params.set("furnishing", filters.furnishing);
    }
    if (filters.constructionStatus && filters.constructionStatus !== "all") {
      params.set("constructionStatus", filters.constructionStatus);
    }
    if (filters.bedrooms) params.set("bedrooms", filters.bedrooms);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.minArea) params.set("minArea", filters.minArea);
    if (filters.verifiedOnly) params.set("verifiedOnly", "true");
    if (filters.reraOnly) params.set("reraOnly", "true");
    if (filters.sort) params.set("sort", filters.sort);

    const res = await apiRequest<{ items: PropertyModel[] }>(`/properties?${params.toString()}`);
    return {
      items: res.data.items,
      pagination: res.meta.pagination,
    };
  },

  async getPropertyById(id: string) {
    const res = await apiRequest<{ property: PropertyModel }>(`/properties/${id}`);
    return res.data.property;
  },

  async getMyListings() {
    const res = await apiRequest<{ items: PropertyModel[] }>("/properties/my-listings");
    return res.data.items;
  },

  async createProperty(payload: CreatePropertyPayload) {
    const res = await apiRequest<{
      property: PropertyModel;
      screening: { qualityScore: number; recommendedStatus: string; flags: unknown[] };
    }>("/properties", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async uploadImages(files: File[]) {
    const formData = new FormData();
    files.forEach((f) => formData.append("images", f));
    const res = await apiRequest<{ urls: string[] }>("/uploads/images", {
      method: "POST",
      body: formData,
    });
    return res.data.urls;
  },

  async getFavorites() {
    const res = await apiRequest<{ items: PropertyModel[]; propertyIds: string[] }>("/favorites");
    return res.data;
  },

  async toggleFavorite(propertyId: string) {
    const res = await apiRequest<{ propertyId: string; isFavorite: boolean }>(
      `/favorites/${propertyId}/toggle`,
      { method: "POST" },
    );
    return res.data;
  },

  async revealPhone(propertyId: string) {
    const res = await apiRequest<{ listerPhone: string; listerName: string }>(
      `/properties/${propertyId}/contact-reveal`,
      { method: "POST" },
    );
    return res.data;
  },

  async submitInquiry(payload: {
    propertyId: string;
    name: string;
    phone: string;
    email: string;
    message: string;
  }) {
    const res = await apiRequest<{ inquiry: InquiryModel }>("/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.inquiry;
  },

  async getInquiries(scope: "sent" | "received" = "received") {
    const res = await apiRequest<{ items: InquiryModel[] }>(`/inquiries?scope=${scope}`);
    return res.data.items;
  },

  async scheduleTour(payload: {
    propertyId: string;
    visitorName: string;
    visitorPhone: string;
    scheduledDate: string;
    timeSlot: string;
    tourMode: "in_person" | "video";
    notes?: string;
  }) {
    const res = await apiRequest<{ tour: TourModel }>("/tours", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.tour;
  },

  async getTours(scope: "requested" | "received" = "received") {
    const res = await apiRequest<{ items: TourModel[] }>(`/tours?scope=${scope}`);
    return res.data.items;
  },
};
