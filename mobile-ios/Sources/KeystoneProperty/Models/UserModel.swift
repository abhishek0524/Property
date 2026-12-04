import Foundation

public struct UserModel: Codable, Identifiable, Hashable {
    public let id: String
    public let name: String
    public let email: String
    public let phone: String
    public let role: String
    public let isVerified: Bool
    public let reraNumber: String?
    public let companyName: String?
    public let preferredLanguage: String
    public let createdAt: String
}

public struct AuthTokens: Codable {
    public let accessToken: String
    public let refreshToken: String
    public let tokenType: String
}

public struct AuthResponse: Decodable {
    public let user: UserModel
    public let tokens: AuthTokens
}

public struct MeResponse: Decodable {
    public let user: UserModel
}

public struct InquiryModel: Codable, Identifiable {
    public let id: String
    public let propertyId: String
    public let propertyTitle: String
    public let propertyLocation: String?
    public let name: String
    public let phone: String
    public let email: String
    public let message: String
    public let sourcePlatform: String
    public let status: String
    public let createdAt: String
}

public struct InquiryListResponse: Decodable {
    public let items: [InquiryModel]
}

public struct InquiryCreateResponse: Decodable {
    public let inquiry: InquiryModel
}

public struct TourModel: Codable, Identifiable {
    public let id: String
    public let propertyId: String
    public let propertyTitle: String
    public let propertyLocation: String?
    public let visitorName: String
    public let visitorPhone: String
    public let scheduledDate: String
    public let timeSlot: String
    public let tourMode: String
    public let status: String
    public let sourcePlatform: String
    public let createdAt: String
}

public struct TourListResponse: Decodable {
    public let items: [TourModel]
}

public struct TourCreateResponse: Decodable {
    public let tour: TourModel
}
