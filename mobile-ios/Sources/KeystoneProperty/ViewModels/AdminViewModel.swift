import Combine
import Foundation

@MainActor
public final class AdminViewModel: ObservableObject {
    @Published public var kpis: AdminKpisModel?
    @Published public var properties: [PropertyModel] = []
    @Published public var users: [UserModel] = []
    @Published public var auditLogs: [AuditLogModel] = []
    @Published public var statusFilter = "all"
    @Published public var loading = false

    public init() {}

    public func loadAll() async {
        loading = true
        defer { loading = false }
        async let k = AdminService.getOverview()
        async let p = AdminService.getProperties(status: statusFilter)
        async let u = AdminService.getUsers()
        async let l = AdminService.getAuditLogs()

        kpis = try? await k
        properties = (try? await p) ?? []
        users = (try? await u) ?? []
        auditLogs = (try? await l) ?? []
    }

    public func moderateProperty(id: String, status: String, isVerified: Bool? = nil, isFeatured: Bool? = nil) async -> Bool {
        guard let updated = try? await AdminService.moderateProperty(
            id: id,
            moderationStatus: status,
            isVerified: isVerified,
            isFeatured: isFeatured
        ) else {
            return false
        }
        if let idx = properties.firstIndex(where: { $0.id == id }) {
            properties[idx] = updated
        }
        await loadAll()
        return true
    }

    public func toggleUserVerify(id: String, isVerified: Bool) async -> Bool {
        guard let updated = try? await AdminService.verifyUser(id: id, isVerified: isVerified) else {
            return false
        }
        if let idx = users.firstIndex(where: { $0.id == id }) {
            users[idx] = updated
        }
        return true
    }
}
