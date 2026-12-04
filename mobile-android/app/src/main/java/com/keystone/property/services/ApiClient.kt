package com.keystone.property.services

import com.keystone.property.languages.AppLanguage
import com.keystone.property.models.ApiErrorEnvelope
import com.keystone.property.models.ApiSuccessEnvelope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.DeserializationStrategy
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit

class ApiClientException(
    val status: Int,
    val code: String,
    override val message: String
) : Exception(message)

object ApiClient {
    val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
        encodeDefaults = true
    }

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    private val JSON_MEDIA = "application/json; charset=utf-8".toMediaType()

    suspend fun <T> request(
        path: String,
        deserializer: DeserializationStrategy<ApiSuccessEnvelope<T>>,
        method: String = "GET",
        jsonBody: String? = null,
        language: AppLanguage = AppLanguage.EN
    ): ApiSuccessEnvelope<T> = withContext(Dispatchers.IO) {
        val builder = Request.Builder()
            .url("${ApiConfig.baseUrl}$path")
            .addHeader("X-Client-Platform", "android")
            .addHeader("X-App-Version", "1.0.0")
            .addHeader("Accept-Language", language.code)
            .addHeader("Content-Type", "application/json")

        TokenStorage.getAccessToken()?.let { token ->
            builder.addHeader("Authorization", "Bearer $token")
        }

        val body = jsonBody?.toRequestBody(JSON_MEDIA)
        when (method.uppercase()) {
            "POST" -> builder.post(body ?: "".toRequestBody(JSON_MEDIA))
            "PATCH" -> builder.patch(body ?: "".toRequestBody(JSON_MEDIA))
            "DELETE" -> builder.delete(body)
            else -> builder.get()
        }

        val response = client.newCall(builder.build()).execute()
        val raw = response.body?.string().orEmpty()
        if (response.isSuccessful) {
            return@withContext json.decodeFromString(deserializer, raw)
        }

        val err = runCatching {
            json.decodeFromString(ApiErrorEnvelope.serializer(), raw)
        }.getOrNull()

        throw ApiClientException(
            status = response.code,
            code = err?.error?.code ?: "HTTP_${response.code}",
            message = err?.error?.message ?: "Request failed (${response.code})"
        )
    }
}
