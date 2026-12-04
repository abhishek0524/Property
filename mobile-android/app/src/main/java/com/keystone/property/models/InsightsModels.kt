package com.keystone.property.models

import kotlinx.serialization.Serializable

@Serializable
data class ValuationEstimateModel(
    val estimatedValue: Double,
    val minValue: Double,
    val maxValue: Double,
    val pricePerSqFt: Double,
    val estimatedMonthlyRent: Double,
    val grossRentalYieldPct: Double,
    val comparableCount: Int,
    val confidence: String,
    val methodology: String
)

@Serializable
data class EmiResultModel(
    val monthlyEmi: Double,
    val totalPayment: Double,
    val totalInterest: Double,
    val principalRatioPct: Double,
    val interestRatioPct: Double,
    val estimatedStampDuty: Double? = null,
    val estimatedRegistrationFee: Double? = null
)

@Serializable
data class AreaConversionModel(
    val conversions: Map<String, Double>
)

@Serializable
data class LocalityTrendModel(
    val city: String,
    val locality: String,
    val mode: String,
    val listingCount: Int,
    val avgPrice: Double,
    val avgPricePerSqFt: Double,
    val minPrice: Double,
    val maxPrice: Double,
    val verifiedPct: Double
)

@Serializable
data class MarketTrendsResponseModel(
    val cityFilter: String,
    val totalApprovedListings: Int,
    val avgSalePricePerSqFt: Double,
    val avgRentPricePerSqFt: Double,
    val localities: List<LocalityTrendModel>
)
