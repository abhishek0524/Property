import Foundation

public enum PropertyService {
    public static func searchProperties(filters: DiscoveryFilterState, page: Int = 1, limit: Int = 24) async throws -> (items: [PropertyModel], total: Int) {
        var components = URLComponents()
        var queryItems: [URLQueryItem] = [
            URLQueryItem(name: "page", value: "\(page)"),
            URLQueryItem(name: "limit", value: "\(limit)"),
            URLQueryItem(name: "sort", value: filters.sort.rawValue),
        ]
        if !filters.q.trimmingCharacters(in: .whitespaces).isEmpty {
            queryItems.append(URLQueryItem(name: "q", value: filters.q.trimmingCharacters(in: .whitespaces)))
        }
        if filters.mode != "all" { queryItems.append(URLQueryItem(name: "mode", value: filters.mode)) }
        if filters.propertyType != "all" { queryItems.append(URLQueryItem(name: "propertyType", value: filters.propertyType)) }
        if filters.listerRole != "all" { queryItems.append(URLQueryItem(name: "listerRole", value: filters.listerRole)) }
        if filters.furnishing != "all" { queryItems.append(URLQueryItem(name: "furnishing", value: filters.furnishing)) }
        if filters.constructionStatus != "all" { queryItems.append(URLQueryItem(name: "constructionStatus", value: filters.constructionStatus)) }
        if !filters.bedrooms.isEmpty { queryItems.append(URLQueryItem(name: "bedrooms", value: filters.bedrooms)) }
        if !filters.minPrice.isEmpty { queryItems.append(URLQueryItem(name: "minPrice", value: filters.minPrice)) }
        if !filters.maxPrice.isEmpty { queryItems.append(URLQueryItem(name: "maxPrice", value: filters.maxPrice)) }
        if !filters.minArea.isEmpty { queryItems.append(URLQueryItem(name: "minArea", value: filters.minArea)) }
        if filters.verifiedOnly { queryItems.append(URLQueryItem(name: "verifiedOnly", value: "true")) }
        if filters.reraOnly { queryItems.append(URLQueryItem(name: "reraOnly", value: "true")) }
        components.queryItems = queryItems

        let qs = components.percentEncodedQuery ?? ""
        let res: ApiSuccessEnvelope<PropertyListResponse> = try await ApiClient.request(path: "/properties?\(qs)")
        return (res.data.items, res.meta?.pagination?.total ?? res.data.items.count)
    }

    public static func getProperty(id: String) async throws -> PropertyModel {
        let res: ApiSuccessEnvelope<PropertyDetailResponse> = try await ApiClient.request(path: "/properties/\(id)")
        return res.data.property
    }

    public static func getMyListings() async throws -> [PropertyModel] {
        let res: ApiSuccessEnvelope<PropertyListResponse> = try await ApiClient.request(path: "/properties/my-listings")
        return res.data.items
    }

    public static func createProperty(_ payload: CreatePropertyPayload) async throws -> CreatePropertyResponse {
        let data = try JSONEncoder().encode(payload)
        let res: ApiSuccessEnvelope<CreatePropertyResponse> = try await ApiClient.request(
            path: "/properties",
            method: "POST",
            bodyData: data
        )
        return res.data
    }

    public static func getFavorites() async throws -> FavoriteListResponse {
        let res: ApiSuccessEnvelope<FavoriteListResponse> = try await ApiClient.request(path: "/favorites")
        return res.data
    }

    public static func toggleFavorite(propertyId: String) async throws -> FavoriteToggleResponse {
        let res: ApiSuccessEnvelope<FavoriteToggleResponse> = try await ApiClient.request(
            path: "/favorites/\(propertyId)/toggle",
            method: "POST"
        )
        return res.data
    }

    public static func revealPhone(propertyId: String) async throws -> ContactRevealResponse {
        let res: ApiSuccessEnvelope<ContactRevealResponse> = try await ApiClient.request(
            path: "/properties/\(propertyId)/contact-reveal",
            method: "POST"
        )
        return res.data
    }

    public static func submitInquiry(
        propertyId: String,
        name: String,
        phone: String,
        email: String,
        message: String
    ) async throws -> InquiryModel {
        struct Body: Encodable {
            let propertyId: String
            let name: String
            let phone: String
            let email: String
            let message: String
        }
        let data = try JSONEncoder().encode(Body(propertyId: propertyId, name: name, phone: phone, email: email, message: message))
        let res: ApiSuccessEnvelope<InquiryCreateResponse> = try await ApiClient.request(
            path: "/inquiries",
            method: "POST",
            bodyData: data
        )
        return res.data.inquiry
    }

    public static func getInquiries(scope: String) async throws -> [InquiryModel] {
        let res: ApiSuccessEnvelope<InquiryListResponse> = try await ApiClient.request(path: "/inquiries?scope=\(scope)")
        return res.data.items
    }

    public static func scheduleTour(
        propertyId: String,
        visitorName: String,
        visitorPhone: String,
        scheduledDate: String,
        timeSlot: String,
        tourMode: String
    ) async throws -> TourModel {
        struct Body: Encodable {
            let propertyId: String
            let visitorName: String
            let visitorPhone: String
            let scheduledDate: String
            let timeSlot: String
            let tourMode: String
        }
        let data = try JSONEncoder().encode(Body(propertyId: propertyId, visitorName: visitorName, visitorPhone: visitorPhone, scheduledDate: scheduledDate, timeSlot: timeSlot, tourMode: tourMode))
        let res: ApiSuccessEnvelope<TourCreateResponse> = try await ApiClient.request(
            path: "/tours",
            method: "POST",
            bodyData: data
        )
        return res.data.tour
    }

    public static func getTours(scope: String) async throws -> [TourModel] {
        let res: ApiSuccessEnvelope<TourListResponse> = try await ApiClient.request(path: "/tours?scope=\(scope)")
        return res.data.items
    }
}
