import Foundation

public struct ApiSuccessEnvelope<T: Decodable>: Decodable {
    public let success: Bool
    public let data: T
    public let meta: ApiMeta?
}

public struct ApiMeta: Decodable {
    public let requestId: String?
    public let timestamp: String?
    public let platform: String?
    public let pagination: ApiPagination?
}

public struct ApiPagination: Decodable {
    public let page: Int
    public let limit: Int
    public let total: Int
    public let totalPages: Int
    public let hasNext: Bool
}

public struct ApiErrorEnvelope: Decodable {
    public let success: Bool
    public let error: ApiErrorBody
}

public struct ApiErrorBody: Decodable {
    public let code: String
    public let message: String
}
