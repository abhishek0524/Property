import Foundation

public struct AdminKpisModel: Decodable {
    public let totalProperties: Int
    public let approvedCount: Int
    public let screeningCount: Int
    public let flaggedCount: Int
    public let rejectedCount: Int
    public let totalUsers: Int
    public let verifiedListers: Int
    public let totalInquiries: Int
    public let totalTours: Int
}

public struct AdminOverviewResponse: Decodable {
    public let kpis: AdminKpisModel
}

public struct AdminUsersResponse: Decodable {
    public let items: [UserModel]
}

public struct AuditLogModel: Decodable, Identifiable {
    public let id: String
    public let actorName: String
    public let action: String
    public let targetType: String
    public let targetId: String
    public let createdAt: String
}

public struct AuditLogListResponse: Decodable {
    public let items: [AuditLogModel]
}

public struct FavoriteListResponse: Decodable {
    public let items: [PropertyModel]
    public let propertyIds: [String]
}

public struct FavoriteToggleResponse: Decodable {
    public let propertyId: String
    public let isFavorite: Bool
}

public struct ContactRevealResponse: Decodable {
    public let listerPhone: String
    public let listerName: String
}
