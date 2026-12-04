package com.keystone.property.services

import com.keystone.property.languages.AppLanguage
import com.keystone.property.models.ApiSuccessEnvelope
import com.keystone.property.models.AuthResponse
import com.keystone.property.models.MeResponse
import com.keystone.property.models.UserModel
import kotlinx.serialization.Serializable

object AuthService {
    @Serializable
    private data class LoginRequest(val email: String, val password: String)

    @Serializable
    private data class RegisterRequest(
        val name: String,
        val email: String,
        val phone: String,
        val password: String,
        val role: String
    )

    @Serializable
    private data class DeviceRegisterRequest(
        val platform: String,
        val pushToken: String,
        val appVersion: String,
        val locale: String
    )

    @Serializable
    private data class DeviceRegisterResponse(val deviceId: String)

    suspend fun login(email: String, password: String): AuthResponse {
        val body = ApiClient.json.encodeToString(LoginRequest.serializer(), LoginRequest(email, password))
        val res = ApiClient.request(
            path = "/auth/login",
            deserializer = ApiSuccessEnvelope.serializer(AuthResponse.serializer()),
            method = "POST",
            jsonBody = body
        )
        TokenStorage.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken)
        return res.data
    }

    suspend fun register(
        name: String,
        email: String,
        phone: String,
        password: String,
        role: String
    ): AuthResponse {
        val body = ApiClient.json.encodeToString(
            RegisterRequest.serializer(),
            RegisterRequest(name, email, phone, password, role)
        )
        val res = ApiClient.request(
            path = "/auth/register",
            deserializer = ApiSuccessEnvelope.serializer(AuthResponse.serializer()),
            method = "POST",
            jsonBody = body
        )
        TokenStorage.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken)
        return res.data
    }

    suspend fun getMe(): UserModel {
        val res = ApiClient.request(
            path = "/auth/me",
            deserializer = ApiSuccessEnvelope.serializer(MeResponse.serializer())
        )
        return res.data.user
    }

    suspend fun registerDevice(pushToken: String, language: AppLanguage) {
        val body = ApiClient.json.encodeToString(
            DeviceRegisterRequest.serializer(),
            DeviceRegisterRequest("android", pushToken, "1.0.0", language.code)
        )
        runCatching {
            ApiClient.request(
                path = "/devices/register",
                deserializer = ApiSuccessEnvelope.serializer(DeviceRegisterResponse.serializer()),
                method = "POST",
                jsonBody = body,
                language = language
            )
        }
    }

    fun logout() {
        TokenStorage.clearTokens()
    }
}
