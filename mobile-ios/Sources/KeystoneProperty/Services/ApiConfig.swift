import Foundation

public enum ApiConfig {
    /// Points to the shared Node.js + MongoDB + Python API Gateway.
    /// Override via `KEYSTONE_API_BASE_URL` environment variable if testing on a physical device.
    public static var baseUrl: String {
        ProcessInfo.processInfo.environment["KEYSTONE_API_BASE_URL"] ?? "http://127.0.0.1:4000/api/v1"
    }
}
