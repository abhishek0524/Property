package com.keystone.property.models

import kotlinx.serialization.Serializable

@Serializable
data class AdminKpisModel(
    val totalProperties: Int,
    val approvedCount: Int,
    val screeningCount: Int,
    val flaggedCount: Int,
    val rejectedCount: Int,
    val totalUsers: Int,
    val verifiedListers: Int,
    val totalInquiries: Int,
    val totalTours: Int
)

@Serializable
data class AdminOverviewResponse(val kpis: AdminKpisModel)

@Serializable
data class AdminUsersResponse(val items: List<UserModel>)

@Serializable
data class AuditLogModel(
    val id: String,
    val actorName: String,
    val action: String,
    val targetType: String,
    val targetId: String,
    val createdAt: String
)

@Serializable
data class AuditLogListResponse(val items: List<AuditLogModel>)

@Serializable
data class FavoriteListResponse(
    val items: List<PropertyModel>,
    val propertyIds: List<String>
)

@Serializable
data class FavoriteToggleResponse(
    val propertyId: String,
    val isFavorite: Boolean
)

@Serializable
data class ContactRevealResponse(
    val listerPhone: String,
    val listerName: String
)
