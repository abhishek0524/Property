import Foundation

public struct ValuationEstimateModel: Decodable {
    public let estimatedValue: Double
    public let minValue: Double
    public let maxValue: Double
    public let pricePerSqFt: Double
    public let estimatedMonthlyRent: Double
    public let grossRentalYieldPct: Double
    public let comparableCount: Int
    public let confidence: String
    public let methodology: String
}

public struct EmiResultModel: Decodable {
    public let monthlyEmi: Double
    public let totalPayment: Double
    public let totalInterest: Double
    public let principalRatioPct: Double
    public let interestRatioPct: Double
    public let estimatedStampDuty: Double?
    public let estimatedRegistrationFee: Double?
}

public struct AreaConversionModel: Decodable {
    public let conversions: [String: Double]
}

public struct LocalityTrendModel: Decodable, Identifiable {
    public var id: String { "\(city)-\(locality)-\(mode)" }
    public let city: String
    public let locality: String
    public let mode: String
    public let listingCount: Int
    public let avgPrice: Double
    public let avgPricePerSqFt: Double
    public let minPrice: Double
    public let maxPrice: Double
    public let verifiedPct: Double
}

public struct MarketTrendsResponseModel: Decodable {
    public let cityFilter: String
    public let totalApprovedListings: Int
    public let avgSalePricePerSqFt: Double
    public let avgRentPricePerSqFt: Double
    public let localities: [LocalityTrendModel]
}
