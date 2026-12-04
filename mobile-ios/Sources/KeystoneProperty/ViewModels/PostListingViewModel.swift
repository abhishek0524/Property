import Combine
import Foundation

@MainActor
public final class PostListingViewModel: ObservableObject {
    @Published public var step = 1
    @Published public var title = ""
    @Published public var description = ""
    @Published public var mode = "sale"
    @Published public var propertyType = "apartment"
    @Published public var price = "650000"
    @Published public var areaSqFt = "1650"
    @Published public var bedrooms = 3
    @Published public var bathrooms = 2.0
    @Published public var furnishing = "semi-furnished"
    @Published public var constructionStatus = "ready-to-move"
    @Published public var city = "Portland"
    @Published public var locality = "Laurelhurst"
    @Published public var addressLine = ""
    @Published public var reraApproved = false
    @Published public var reraId = ""
    @Published public var amenities: Set<String> = ["Lift", "Power Backup", "24x7 Security"]
    @Published public var submitting = false
    @Published public var result: CreatePropertyResponse?

    public init() {}

    public func toggleAmenity(_ amenity: String) {
        if amenities.contains(amenity) {
            amenities.remove(amenity)
        } else {
            amenities.insert(amenity)
        }
    }

    public func submit() async throws -> CreatePropertyResponse {
        submitting = true
        defer { submitting = false }
        let payload = CreatePropertyPayload(
            title: title,
            description: description,
            mode: mode,
            propertyType: propertyType,
            price: Double(price) ?? 650000,
            currency: "USD",
            priceNegotiable: false,
            areaSqFt: Double(areaSqFt) ?? 1650,
            areaType: "Super Built-up",
            bedrooms: bedrooms,
            bathrooms: bathrooms,
            balconies: 1,
            furnishing: furnishing,
            constructionStatus: constructionStatus,
            parkingSpaces: 1,
            city: city,
            locality: locality,
            addressLine: addressLine,
            reraApproved: reraApproved,
            reraId: reraId.isEmpty ? nil : reraId,
            amenities: Array(amenities),
            nearbyLandmarks: [],
            photos: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"],
            badgeNote: nil
        )
        let created = try await PropertyService.createProperty(payload)
        self.result = created
        return created
    }

    public func reset() {
        step = 1
        title = ""
        description = ""
        addressLine = ""
        result = nil
    }
}
