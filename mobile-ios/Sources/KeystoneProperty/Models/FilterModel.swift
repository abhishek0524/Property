import Foundation

public enum QuickChipFilter: String, CaseIterable, Identifiable {
    case all
    case sale
    case rent
    case owner
    case verified
    case rera
    case newLaunch = "new_launch"
    case commercial
    case plots
    case pg

    public var id: String { rawValue }
}

public enum SortOrder: String, CaseIterable, Identifiable {
    case recommended
    case newest
    case priceAsc = "price_asc"
    case priceDesc = "price_desc"
    case areaDesc = "area_desc"

    public var id: String { rawValue }

    public var label: String {
        switch self {
        case .recommended: return "Recommended"
        case .newest: return "Newest First"
        case .priceAsc: return "Price: Low to High"
        case .priceDesc: return "Price: High to Low"
        case .areaDesc: return "Area: Largest First"
        }
    }
}

public struct DiscoveryFilterState: Equatable {
    public var q: String = ""
    public var mode: String = "all"
    public var propertyType: String = "all"
    public var listerRole: String = "all"
    public var furnishing: String = "all"
    public var constructionStatus: String = "all"
    public var bedrooms: String = ""
    public var minPrice: String = ""
    public var maxPrice: String = ""
    public var minArea: String = ""
    public var verifiedOnly: Bool = false
    public var reraOnly: Bool = false
    public var sort: SortOrder = .recommended

    public init() {}
}
