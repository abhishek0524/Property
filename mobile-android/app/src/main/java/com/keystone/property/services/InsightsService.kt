package com.keystone.property.services

import com.keystone.property.models.ApiSuccessEnvelope
import com.keystone.property.models.AreaConversionModel
import com.keystone.property.models.EmiResultModel
import com.keystone.property.models.MarketTrendsResponseModel
import com.keystone.property.models.ValuationEstimateModel
import kotlinx.serialization.Serializable
import java.net.URLEncoder

object InsightsService {
    @Serializable
    private data class ValuationBody(
        val city: String,
        val locality: String,
        val mode: String,
        val propertyType: String,
        val areaSqFt: Double,
        val bedrooms: Int,
        val furnishing: String,
        val constructionStatus: String,
        val reraApproved: Boolean,
        val amenitiesCount: Int
    )

    @Serializable
    private data class EmiBody(
        val principal: Double,
        val annualInterestRate: Double,
        val tenureYears: Int,
        val propertyValue: Double? = null
    )

    @Serializable
    private data class AreaBody(val value: Double, val fromUnit: String)

    suspend fun getMarketTrends(city: String? = null): MarketTrendsResponseModel {
        val qs = if (!city.isNullOrBlank()) "?city=${URLEncoder.encode(city.trim(), "UTF-8")}" else ""
        val res = ApiClient.request(
            path = "/insights/market-trends$qs",
            deserializer = ApiSuccessEnvelope.serializer(MarketTrendsResponseModel.serializer())
        )
        return res.data
    }

    suspend fun estimateValuation(
        city: String,
        locality: String,
        mode: String,
        propertyType: String,
        areaSqFt: Double,
        bedrooms: Int,
        furnishing: String,
        constructionStatus: String,
        reraApproved: Boolean,
        amenitiesCount: Int
    ): ValuationEstimateModel {
        val body = ApiClient.json.encodeToString(
            ValuationBody.serializer(),
            ValuationBody(city, locality, mode, propertyType, areaSqFt, bedrooms, furnishing, constructionStatus, reraApproved, amenitiesCount)
        )
        val res = ApiClient.request(
            path = "/valuation/estimate",
            deserializer = ApiSuccessEnvelope.serializer(ValuationEstimateModel.serializer()),
            method = "POST",
            jsonBody = body
        )
        return res.data
    }

    suspend fun calculateEmi(
        principal: Double,
        annualInterestRate: Double,
        tenureYears: Int,
        propertyValue: Double? = null
    ): EmiResultModel {
        val body = ApiClient.json.encodeToString(
            EmiBody.serializer(),
            EmiBody(principal, annualInterestRate, tenureYears, propertyValue)
        )
        val res = ApiClient.request(
            path = "/tools/emi",
            deserializer = ApiSuccessEnvelope.serializer(EmiResultModel.serializer()),
            method = "POST",
            jsonBody = body
        )
        return res.data
    }

    suspend fun convertArea(value: Double, fromUnit: String): AreaConversionModel {
        val body = ApiClient.json.encodeToString(AreaBody.serializer(), AreaBody(value, fromUnit))
        val res = ApiClient.request(
            path = "/tools/area-convert",
            deserializer = ApiSuccessEnvelope.serializer(AreaConversionModel.serializer()),
            method = "POST",
            jsonBody = body
        )
        return res.data
    }
}
