package com.keystone.property.services

import com.keystone.property.models.AdminKpisModel
import com.keystone.property.models.AdminOverviewResponse
import com.keystone.property.models.AdminUsersResponse
import com.keystone.property.models.ApiSuccessEnvelope
import com.keystone.property.models.AuditLogListResponse
import com.keystone.property.models.AuditLogModel
import com.keystone.property.models.MeResponse
import com.keystone.property.models.PropertyDetailResponse
import com.keystone.property.models.PropertyListResponse
import com.keystone.property.models.PropertyModel
import com.keystone.property.models.UserModel
import kotlinx.serialization.Serializable

object AdminService {
    @Serializable
    private data class ModerateBody(
        val moderationStatus: String,
        val isVerified: Boolean? = null,
        val isFeatured: Boolean? = null
    )

    @Serializable
    private data class VerifyBody(val isVerified: Boolean)

    suspend fun getOverview(): AdminKpisModel {
        val res = ApiClient.request(
            path = "/admin/overview",
            deserializer = ApiSuccessEnvelope.serializer(AdminOverviewResponse.serializer())
        )
        return res.data.kpis
    }

    suspend fun getProperties(status: String = "all"): List<PropertyModel> {
        val res = ApiClient.request(
            path = "/admin/properties?status=$status",
            deserializer = ApiSuccessEnvelope.serializer(PropertyListResponse.serializer())
        )
        return res.data.items
    }

    suspend fun moderateProperty(
        id: String,
        status: String,
        isVerified: Boolean? = null,
        isFeatured: Boolean? = null
    ): PropertyModel {
        val body = ApiClient.json.encodeToString(
            ModerateBody.serializer(),
            ModerateBody(status, isVerified, isFeatured)
        )
        val res = ApiClient.request(
            path = "/admin/properties/$id/moderation",
            deserializer = ApiSuccessEnvelope.serializer(PropertyDetailResponse.serializer()),
            method = "PATCH",
            jsonBody = body
        )
        return res.data.property
    }

    suspend fun getUsers(): List<UserModel> {
        val res = ApiClient.request(
            path = "/admin/users",
            deserializer = ApiSuccessEnvelope.serializer(AdminUsersResponse.serializer())
        )
        return res.data.items
    }

    suspend fun verifyUser(id: String, isVerified: Boolean): UserModel {
        val body = ApiClient.json.encodeToString(VerifyBody.serializer(), VerifyBody(isVerified))
        val res = ApiClient.request(
            path = "/admin/users/$id/verify",
            deserializer = ApiSuccessEnvelope.serializer(MeResponse.serializer()),
            method = "PATCH",
            jsonBody = body
        )
        return res.data.user
    }

    suspend fun getAuditLogs(): List<AuditLogModel> {
        val res = ApiClient.request(
            path = "/admin/audit-logs",
            deserializer = ApiSuccessEnvelope.serializer(AuditLogListResponse.serializer())
        )
        return res.data.items
    }
}
