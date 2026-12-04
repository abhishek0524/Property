package com.keystone.property.models

import kotlinx.serialization.Serializable

@Serializable
data class UserModel(
    val id: String,
    val name: String,
    val email: String,
    val phone: String,
    val role: String,
    val isVerified: Boolean = false,
    val reraNumber: String? = null,
    val companyName: String? = null,
    val preferredLanguage: String = "en",
    val createdAt: String = ""
)

@Serializable
data class AuthTokens(
    val accessToken: String,
    val refreshToken: String,
    val tokenType: String
)

@Serializable
data class AuthResponse(
    val user: UserModel,
    val tokens: AuthTokens
)

@Serializable
data class MeResponse(
    val user: UserModel
)

@Serializable
data class InquiryModel(
    val id: String,
    val propertyId: String,
    val propertyTitle: String,
    val propertyLocation: String? = null,
    val name: String,
    val phone: String,
    val email: String,
    val message: String,
    val sourcePlatform: String,
    val status: String,
    val createdAt: String
)

@Serializable
data class InquiryListResponse(val items: List<InquiryModel>)

@Serializable
data class InquiryCreateResponse(val inquiry: InquiryModel)

@Serializable
data class TourModel(
    val id: String,
    val propertyId: String,
    val propertyTitle: String,
    val propertyLocation: String? = null,
    val visitorName: String,
    val visitorPhone: String,
    val scheduledDate: String,
    val timeSlot: String,
    val tourMode: String,
    val status: String,
    val sourcePlatform: String,
    val createdAt: String
)

@Serializable
data class TourListResponse(val items: List<TourModel>)

@Serializable
data class TourCreateResponse(val tour: TourModel)
