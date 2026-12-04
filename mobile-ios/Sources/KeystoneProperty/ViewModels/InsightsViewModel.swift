import Combine
import Foundation

@MainActor
public final class InsightsViewModel: ObservableObject {
    @Published public var cityFilter = ""
    @Published public var trends: MarketTrendsResponseModel?
    @Published public var principal = "650000"
    @Published public var interestRate = "6.5"
    @Published public var tenureYears = "30"
    @Published public var emiResult: EmiResultModel?
    @Published public var areaValue = "2140"
    @Published public var areaUnit = "sqft"
    @Published public var areaResult: AreaConversionModel?

    public init() {}

    public func loadAll() async {
        async let t = InsightsService.getMarketTrends(city: cityFilter.isEmpty ? nil : cityFilter)
        async let e = InsightsService.calculateEmi(
            principal: Double(principal) ?? 650000,
            annualInterestRate: Double(interestRate) ?? 6.5,
            tenureYears: Int(tenureYears) ?? 30,
            propertyValue: (Double(principal) ?? 650000) * 1.25
        )
        async let a = InsightsService.convertArea(value: Double(areaValue) ?? 2140, fromUnit: areaUnit)
        trends = try? await t
        emiResult = try? await e
        areaResult = try? await a
    }
}
