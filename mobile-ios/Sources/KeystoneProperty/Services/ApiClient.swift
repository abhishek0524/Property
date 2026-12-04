import Foundation

public struct ApiClientError: Error, LocalizedError {
    public let status: Int
    public let code: String
    public let message: String

    public var errorDescription: String? { message }
}

public enum ApiClient {
    public static func request<T: Decodable>(
        path: String,
        method: String = "GET",
        bodyData: Data? = nil,
        language: AppLanguage = .en
    ) async throws -> ApiSuccessEnvelope<T> {
        guard let url = URL(string: "\(ApiConfig.baseUrl)\(path)") else {
            throw ApiClientError(status: 400, code: "INVALID_URL", message: "Invalid API URL")
        }

        var req = URLRequest(url: url)
        req.httpMethod = method
        req.setValue("ios", forHTTPHeaderField: "X-Client-Platform")
        req.setValue("1.0.0", forHTTPHeaderField: "X-App-Version")
        req.setValue(language.rawValue, forHTTPHeaderField: "Accept-Language")
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")

        if let token = TokenStorage.getAccessToken() {
            req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        req.httpBody = bodyData

        let (data, response) = try await URLSession.shared.data(for: req)
        let status = (response as? HTTPURLResponse)?.statusCode ?? 500
        let decoder = JSONDecoder()

        if status >= 200 && status < 300 {
            return try decoder.decode(ApiSuccessEnvelope<T>.self, from: data)
        }

        if let errEnvelope = try? decoder.decode(ApiErrorEnvelope.self, from: data) {
            throw ApiClientError(
                status: status,
                code: errEnvelope.error.code,
                message: errEnvelope.error.message
            )
        }

        throw ApiClientError(status: status, code: "HTTP_\(status)", message: "Request failed (\(status))")
    }
}
