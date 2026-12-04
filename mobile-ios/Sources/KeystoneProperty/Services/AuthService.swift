import Foundation

public enum AuthService {
    private struct LoginPayload: Encodable {
        let email: String
        let password: String
    }

    private struct RegisterPayload: Encodable {
        let name: String
        let email: String
        let phone: String
        let password: String
        let role: String
        let companyName: String?
        let reraNumber: String?
    }

    private struct DevicePayload: Encodable {
        let platform: String
        let pushToken: String
        let appVersion: String
        let locale: String
    }

    private struct DeviceResponse: Decodable {
        let deviceId: String
    }

    public static func login(email: String, password: String) async throws -> AuthResponse {
        let data = try JSONEncoder().encode(LoginPayload(email: email, password: password))
        let res: ApiSuccessEnvelope<AuthResponse> = try await ApiClient.request(
            path: "/auth/login",
            method: "POST",
            bodyData: data
        )
        TokenStorage.setTokens(access: res.data.tokens.accessToken, refresh: res.data.tokens.refreshToken)
        return res.data
    }

    public static func register(
        name: String,
        email: String,
        phone: String,
        password: String,
        role: String,
        companyName: String? = nil,
        reraNumber: String? = nil
    ) async throws -> AuthResponse {
        let payload = RegisterPayload(
            name: name,
            email: email,
            phone: phone,
            password: password,
            role: role,
            companyName: companyName,
            reraNumber: reraNumber
        )
        let data = try JSONEncoder().encode(payload)
        let res: ApiSuccessEnvelope<AuthResponse> = try await ApiClient.request(
            path: "/auth/register",
            method: "POST",
            bodyData: data
        )
        TokenStorage.setTokens(access: res.data.tokens.accessToken, refresh: res.data.tokens.refreshToken)
        return res.data
    }

    public static func getMe() async throws -> UserModel {
        let res: ApiSuccessEnvelope<MeResponse> = try await ApiClient.request(path: "/auth/me")
        return res.data.user
    }

    public static func registerDeviceToken(_ token: String, language: AppLanguage) async {
        let payload = DevicePayload(
            platform: "ios",
            pushToken: token,
            appVersion: "1.0.0",
            locale: language.rawValue
        )
        guard let data = try? JSONEncoder().encode(payload) else { return }
        let _: ApiSuccessEnvelope<DeviceResponse>? = try? await ApiClient.request(
            path: "/devices/register",
            method: "POST",
            bodyData: data,
            language: language
        )
    }

    public static func logout() {
        TokenStorage.clear()
    }
}
