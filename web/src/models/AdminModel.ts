export interface AdminKpisModel {
  totalProperties: number;
  approvedCount: number;
  screeningCount: number;
  flaggedCount: number;
  rejectedCount: number;
  totalUsers: number;
  verifiedListers: number;
  totalInquiries: number;
  totalTours: number;
}

export interface AuditLogModel {
  id: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, unknown>;
  createdAt: string;
}
