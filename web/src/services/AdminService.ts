import type { AdminKpisModel, AuditLogModel } from "../models/AdminModel";
import type { ModerationStatus, PropertyModel } from "../models/PropertyModel";
import type { UserModel } from "../models/UserModel";
import { apiRequest } from "./ApiClient";

export const AdminService = {
  async getOverview() {
    const res = await apiRequest<{
      kpis: AdminKpisModel;
      pythonAnalytics: Record<string, unknown> | null;
    }>("/admin/overview");
    return res.data;
  },

  async getProperties(status = "all") {
    const res = await apiRequest<{ items: PropertyModel[] }>(
      `/admin/properties?status=${encodeURIComponent(status)}`,
    );
    return res.data.items;
  },

  async moderateProperty(
    id: string,
    payload: {
      moderationStatus: ModerationStatus;
      isVerified?: boolean;
      isFeatured?: boolean;
      moderationNote?: string;
    },
  ) {
    const res = await apiRequest<{ property: PropertyModel }>(
      `/admin/properties/${id}/moderation`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
    return res.data.property;
  },

  async getUsers() {
    const res = await apiRequest<{ items: UserModel[] }>("/admin/users");
    return res.data.items;
  },

  async verifyUser(id: string, isVerified: boolean) {
    const res = await apiRequest<{ user: UserModel }>(`/admin/users/${id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ isVerified }),
    });
    return res.data.user;
  },

  async getAuditLogs() {
    const res = await apiRequest<{ items: AuditLogModel[] }>("/admin/audit-logs");
    return res.data.items;
  },
};
