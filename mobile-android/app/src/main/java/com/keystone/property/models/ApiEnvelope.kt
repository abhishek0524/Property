package com.keystone.property.models

import kotlinx.serialization.Serializable

@Serializable
data class ApiSuccessEnvelope<T>(
    val success: Boolean,
    val data: T,
    val meta: ApiMeta? = null
)

@Serializable
data class ApiMeta(
    val requestId: String? = null,
    val timestamp: String? = null,
    val platform: String? = null,
    val pagination: ApiPagination? = null
)

@Serializable
data class ApiPagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    val totalPages: Int,
    val hasNext: Boolean
)

@Serializable
data class ApiErrorEnvelope(
    val success: Boolean,
    val error: ApiErrorBody
)

@Serializable
data class ApiErrorBody(
    val code: String,
    val message: String
)
