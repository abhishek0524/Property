# Keystone Property API — Native iOS & Android Integration Guide

The Keystone backend exposes a single versioned REST API (`/api/v1/*`) designed for Web, Admin Console, Native iOS (Swift / SwiftUI MVVM), and Native Android (Kotlin / Jetpack Compose MVVM).

## 1. Base URL & OpenAPI 3.1 Spec
- **Gateway Base URL:** `http://127.0.0.1:4000/api/v1` (or your production HTTPS domain)
- **OpenAPI 3.1 JSON:** `GET /api/v1/openapi.json` (can be used with `swift-openapi-generator` or OpenAPI Generator for Kotlin Retrofit)
- **Interactive Swagger Docs:** `GET /api/v1/docs`

## 2. Standard Request Headers for Mobile Clients
Send these headers on every request from iOS/Android:
```http
Authorization: Bearer <accessToken>
X-Client-Platform: ios   # or "android"
X-App-Version: 1.0.0
Accept-Language: en      # or "hi"
```

## 3. Unified JSON Envelope
Every response follows a strict, predictable envelope for Swift `Decodable` and Kotlin `@Serializable`:

### Success
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "requestId": "req_a1b2c3d4e5f6",
    "timestamp": "2026-12-01T12:00:00.000Z",
    "platform": "ios",
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 8,
      "totalPages": 1,
      "hasNext": false
    }
  }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Missing or invalid Bearer token"
  },
  "meta": {
    "requestId": "req_a1b2c3d4e5f6",
    "timestamp": "2026-12-01T12:00:00.000Z"
  }
}
```

## 4. Mobile App Bootstrap & Push Notifications
1. Call `GET /api/v1/app/config` on app launch to check `minSupportedVersion`, supported modes/languages, and the Keystone light/dark color tokens.
2. Authenticate with `POST /api/v1/auth/login` or `POST /api/v1/auth/register` to receive `{ accessToken, refreshToken }`, store in Keychain (iOS) / EncryptedSharedPreferences (Android), and rotate via `POST /api/v1/auth/refresh`.
3. Register APNs / FCM push tokens via `POST /api/v1/devices/register`:
```json
{
  "platform": "ios",
  "pushToken": "<apns-or-fcm-token>",
  "appVersion": "1.0.0",
  "deviceModel": "iPhone16,2",
  "osVersion": "18.1",
  "locale": "en"
}
```

## 5. Native Client Code Sketches
### Swift (`Codable` Envelope)
```swift
struct ApiResponse<T: Decodable>: Decodable {
    let success: Bool
    let data: T?
    let error: ApiErrorPayload?
}
```

### Kotlin (`Retrofit` Interface)
```kotlin
interface KeystoneApiService {
    @GET("properties")
    suspend fun searchProperties(
        @Query("q") query: String? = null,
        @Query("mode") mode: String? = null,
        @Query("page") page: Int = 1
    ): ApiResponse<PropertyListData>
}
```
