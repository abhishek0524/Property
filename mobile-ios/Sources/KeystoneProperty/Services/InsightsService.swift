import Foundation

public enum InsightsService {
    public static func getMarketTrends(city: String? = nil) async throws -> MarketTrendsResponseModel {
        var path = "/insights/market-trends"
        if let city, !city.trimmingCharacters(in: .whitespaces).isEmpty {
            let encoded = city.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? city
            path += "?city=\(encoded)"
        }
        let res: ApiSuccessEnvelope<MarketTrendsResponseModel> = try await ApiClient.request(path: path)
        return res.data
    }

    public static func estimateValuation(
        city: String,
        locality: String,
        mode: String,
        propertyType: String,
        areaSqFt: Double,
        bedrooms: Int,
        furnishing: String,
        constructionStatus: String,
        reraApproved: Bool,
        amenitiesCount: Int
    ) async throws -> ValuationEstimateModel {
        struct Body: Encodable {
            let city: String
            let locality: String
            let mode: String
            let propertyType: String
            let areaSqFt: Double
            let bedrooms: Int
            let furnishing: String
            let constructionStatus: String
            let reraApproved: Bool
            let amenitiesCount: Int
        }
        let data = try JSONEncoder().encode(Body(city: city, locality: locality, mode: mode, propertyType: propertyType, areaSqFt: areaSqFt, bedrooms: bedrooms, furnishing: furnishing, constructionStatus: constructionStatus, reraApproved: reraApproved, amenitiesCount: amenitiesCount))
        let res: ApiSuccessEnvelope<ValuationEstimateModel> = try await ApiClient.request(
            path: "/valuation/estimate",
            method: "POST",
            bodyData: data
        )
        return res.data
    }

    public static func calculateEmi(
        principal: Double,
        annualInterestRate: Double,
        tenureYears: Int,
        propertyValue: Double? = nil
    ) async throws -> EmiResultModel {
        struct Body: Encodable {
            let principal: Double
            let annualInterestRate: Double
            let tenureYears: Int
            let propertyValue: Double?
        }
        let data = try JSONEncoder().encode(Body(principal: principal, annualInterestRate: annualInterestRate, tenureYears: tenureYears, propertyValue: propertyValue))
        let res: ApiSuccessEnvelope<EmiResultModel> = try await ApiClient.request(
            path: "/tools/emi",
            method: "POST",
            bodyData: data
        )
        return res.data
    }

    public static func convertArea(value: Double, fromUnit: String) async throws -> AreaConversionModel {
        struct Body: Encodable {
            let value: Double
            let fromUnit: String
        }
        let data = try JSONEncoder().encode(Body(value: value, fromUnit: fromUnit))
        let res: ApiSuccessEnvelope<AreaConversionModel> = try await ApiClient.request(
            path: "/tools/area-convert",
            method: "POST",
            bodyData: data
        )
        return res.data
    }
}
