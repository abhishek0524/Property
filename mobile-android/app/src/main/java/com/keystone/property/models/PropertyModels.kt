package com.keystone.property.models

import kotlinx.serialization.Serializable

@Serializable
data class ScreeningFlag(
    val code: String,
    val severity: String,
    val message: String
)

@Serializable
data class Coordinates(
    val lat: Double = 0.0,
    val lng: Double = 0.0
)

@Serializable
data class MapPosition(
    val xPct: Double = 50.0,
    val yPct: Double = 50.0
)

@Serializable
data class PropertyModel(
    val id: String,
    val slug: String,
    val title: String,
    val description: String,
    val mode: String,
    val propertyType: String,
    val price: Double,
    val pricePerSqFt: Double = 0.0,
    val securityDeposit: Double? = null,
    val maintenanceFee: Double? = null,
    val currency: String = "USD",
    val priceNegotiable: Boolean = false,
    val areaSqFt: Double,
    val areaType: String = "Super Built-up",
    val bedrooms: Int = 2,
    val bathrooms: Double = 2.0,
    val balconies: Int = 1,
    val furnishing: String = "semi-furnished",
    val constructionStatus: String = "ready-to-move",
    val possessionDate: String? = null,
    val floorNumber: Int? = null,
    val totalFloors: Int? = null,
    val facing: String? = null,
    val parkingSpaces: Int = 1,
    val city: String,
    val locality: String,
    val addressLine: String,
    val postalCode: String? = null,
    val coordinates: Coordinates = Coordinates(),
    val mapPosition: MapPosition = MapPosition(),
    val listerId: String = "",
    val listerRole: String = "agent",
    val listerName: String = "",
    val listerPhone: String = "",
    val listerVerified: Boolean = false,
    val reraApproved: Boolean = false,
    val reraId: String? = null,
    val isVerified: Boolean = false,
    val isFeatured: Boolean = false,
    val amenities: List<String> = emptyList(),
    val nearbyLandmarks: List<String> = emptyList(),
    val photos: List<String> = emptyList(),
    val badgeNote: String? = null,
    val moderationStatus: String = "approved",
    val moderationNote: String? = null,
    val screeningScore: Int = 100,
    val screeningFlags: List<ScreeningFlag> = emptyList(),
    val viewsCount: Int = 0,
    val inquiryCount: Int = 0,
    val isFavorite: Boolean = false,
    val createdAt: String = "",
    val updatedAt: String = ""
)

@Serializable
data class PropertyListResponse(
    val items: List<PropertyModel>
)

@Serializable
data class PropertyDetailResponse(
    val property: PropertyModel
)

@Serializable
data class CreatePropertyPayload(
    val title: String,
    val description: String,
    val mode: String,
    val propertyType: String,
    val price: Double,
    val currency: String = "USD",
    val priceNegotiable: Boolean = false,
    val areaSqFt: Double,
    val areaType: String = "Super Built-up",
    val bedrooms: Int = 2,
    val bathrooms: Double = 2.0,
    val balconies: Int = 1,
    val furnishing: String = "semi-furnished",
    val constructionStatus: String = "ready-to-move",
    val parkingSpaces: Int = 1,
    val city: String,
    val locality: String,
    val addressLine: String,
    val reraApproved: Boolean = false,
    val reraId: String? = null,
    val amenities: List<String> = emptyList(),
    val nearbyLandmarks: List<String> = emptyList(),
    val photos: List<String> = emptyList()
)

@Serializable
data class PythonScreeningSummary(
    val qualityScore: Int,
    val recommendedStatus: String
)

@Serializable
data class CreatePropertyResponse(
    val property: PropertyModel,
    val screening: PythonScreeningSummary
)
