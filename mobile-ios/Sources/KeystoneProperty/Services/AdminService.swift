import Foundation

public enum AdminService {
    public static func getOverview() async throws -> AdminKpisModel {
        let res: ApiSuccessEnvelope<AdminOverviewResponse> = try await ApiClient.request(path: "/admin/overview")
        return res.data.kpis
    }

    public static func getProperties(status: String = "all") async throws -> [PropertyModel] {
        let res: ApiSuccessEnvelope<PropertyListResponse> = try await ApiClient.request(
            path: "/admin/properties?status=\(status)"
        )
        return res.data.items
    }

    public static func moderateProperty(
        id: String,
        moderationStatus: String,
        isVerified: Bool? = nil,
        isFeatured: Bool? = nil
    ) async throws -> PropertyModel {
        struct Body: Encodable {
            let moderationStatus: String
            let isVerified: Bool?
            let isFeatured: Bool?
        }
        let data = try JSONEncoder().encode(Body(moderationStatus: moderationStatus, isVerified: isVerified, isFeatured: isFeatured))
        let res: ApiSuccessEnvelope<PropertyDetailResponse> = try await ApiClient.request(
            path: "/admin/properties/\(id)/moderation",
            method: "PATCH",
            bodyData: data
        )
        return res.data.property
    }

    public static func getUsers() async throws -> [UserModel] {
        let res: ApiSuccessEnvelope<AdminUsersResponse> = try await ApiClient.request(path: "/admin/users")
        return res.data.items
    }

    public static func verifyUser(id: String, isVerified: Bool) async throws -> UserModel {
        struct Body: Encodable { let isVerified: Bool }
        let data = try JSONEncoder().encode(Body(isVerified: isVerified))
        let res: ApiSuccessEnvelope<MeResponse> = try await ApiClient.request(
            path: "/admin/users/\(id)/verify",
            method: "PATCH",
            bodyData: data
        )
        return res.data.user
    }

    public static func getAuditLogs() async throws -> [AuditLogModel] {
        let res: ApiSuccessEnvelope<AuditLogListResponse> = try await ApiClient.request(path: "/admin/audit-logs")
        return res.data.items
    }
}
