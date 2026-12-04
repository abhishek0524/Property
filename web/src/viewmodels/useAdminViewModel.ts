import { useCallback, useEffect, useState } from "react";
import type { AdminKpisModel, AuditLogModel } from "../models/AdminModel";
import type { ModerationStatus, PropertyModel } from "../models/PropertyModel";
import type { UserModel } from "../models/UserModel";
import { AdminService } from "../services/AdminService";

export type AdminTab = "overview" | "moderation" | "users" | "audit";

export function useAdminViewModel(
  isAdmin: boolean,
  onToast: (msg: string, type?: "success" | "error" | "info") => void,
) {
  const [activeTab, setActiveTab] = useState<AdminTab>("moderation");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [kpis, setKpis] = useState<AdminKpisModel | null>(null);
  const [pythonAnalytics, setPythonAnalytics] = useState<Record<string, unknown> | null>(null);
  const [properties, setProperties] = useState<PropertyModel[]>([]);
  const [users, setUsers] = useState<UserModel[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogModel[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [overviewRes, propsRes, usersRes, logsRes] = await Promise.all([
        AdminService.getOverview(),
        AdminService.getProperties(statusFilter),
        AdminService.getUsers(),
        AdminService.getAuditLogs(),
      ]);
      setKpis(overviewRes.kpis);
      setPythonAnalytics(overviewRes.pythonAnalytics);
      setProperties(propsRes);
      setUsers(usersRes);
      setAuditLogs(logsRes);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to load admin console", "error");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, statusFilter, onToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const moderateProperty = async (
    id: string,
    moderationStatus: ModerationStatus,
    options: { isVerified?: boolean; isFeatured?: boolean; moderationNote?: string } = {},
  ) => {
    try {
      const updated = await AdminService.moderateProperty(id, {
        moderationStatus,
        ...options,
      });
      setProperties((prev) => prev.map((p) => (p.id === id ? updated : p)));
      onToast(`Listing marked as ${moderationStatus}`, "success");
      void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Moderation update failed", "error");
    }
  };

  const toggleUserVerification = async (id: string, isVerified: boolean) => {
    try {
      const updated = await AdminService.verifyUser(id, isVerified);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      onToast(`${updated.name} ${isVerified ? "verified" : "unverified"}`, "success");
      void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "User update failed", "error");
    }
  };

  return {
    activeTab,
    setActiveTab,
    statusFilter,
    setStatusFilter,
    kpis,
    pythonAnalytics,
    properties,
    users,
    auditLogs,
    loading,
    moderateProperty,
    toggleUserVerification,
    refresh: loadAll,
  };
}
