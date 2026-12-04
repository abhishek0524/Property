import Foundation

public struct ScreeningFlag: Codable, Identifiable, Hashable {
    public var id: String { "\(code)-\(message)" }
    public let code: String
    public let severity: String
    public let message: String
}

public struct Coordinates: Codable, Hashable {
    public let lat: Double
    public let lng: Double
}

public struct MapPosition: Codable, Hashable {
    public let xPct: Double
    public let yPct: Double
}

public struct PropertyModel: Codable, Identifiable, Hashable {
    public let id: String
    public let slug: String
    public let title: String
    public let description: String
    public let mode: String
    public let propertyType: String
    public let price: Double
    public let pricePerSqFt: Double
    public let securityDeposit: Double?
    public let maintenanceFee: Double?
    public let currency: String
    public let priceNegotiable: Bool
    public let areaSqFt: Double
    public let areaType: String
    public let bedrooms: Int
    public let bathrooms: Double
    public let balconies: Int
    public let furnishing: String
    public let constructionStatus: String
    public let possessionDate: String?
    public let floorNumber: Int?
    public let totalFloors: Int?
    public let facing: String?
    public let parkingSpaces: Int
    public let city: String
    public let locality: String
    public let addressLine: String
    public let postalCode: String?
    public let coordinates: Coordinates
    public let mapPosition: MapPosition
    public let listerId: String
    public let listerRole: String
    public let listerName: String
    public let listerPhone: String
    public let listerVerified: Bool
    public let reraApproved: Bool
    public let reraId: String?
    public let isVerified: Bool
    public let isFeatured: Bool
    public let amenities: [String]
    public let nearbyLandmarks: [String]
    public let photos: [String]
    public let badgeNote: String?
    public let moderationStatus: String
    public let moderationNote: String?
    public let screeningScore: Int
    public let screeningFlags: [ScreeningFlag]
    public let viewsCount: Int
    public let inquiryCount: Int
    public var isFavorite: Bool
    public let createdAt: String
    public let updatedAt: String
}

public struct PropertyListResponse: Decodable {
    public let items: [PropertyModel]
}

public struct PropertyDetailResponse: Decodable {
    public let property: PropertyModel
}

public struct CreatePropertyPayload: Encodable {
    public var title: String
    public var description: String
    public var mode: String
    public var propertyType: String
    public var price: Double
    public var currency: String
    public var priceNegotiable: Bool
    public var areaSqFt: Double
    public var areaType: String
    public var bedrooms: Int
    public var bathrooms: Double
    public var balconies: Int
    public var furnishing: String
    public var constructionStatus: String
    public var parkingSpaces: Int
    public var city: String
    public var locality: String
    public var addressLine: String
    public var reraApproved: Bool
    public var reraId: String?
    public var amenities: [String]
    public var nearbyLandmarks: [String]
    public var photos: [String]
    public var badgeNote: String?
}

public struct CreatePropertyResponse: Decodable {
    public let property: PropertyModel
    public let screening: PythonScreeningSummary
}

public struct PythonScreeningSummary: Decodable {
    public let qualityScore: Int
    public let recommendedStatus: String
}
