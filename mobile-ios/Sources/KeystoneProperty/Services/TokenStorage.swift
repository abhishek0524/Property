import Foundation

public enum TokenStorage {
    private static let accessKey = "keystone_ios_access_token"
    private static let refreshKey = "keystone_ios_refresh_token"

    public static func getAccessToken() -> String? {
        UserDefaults.standard.string(forKey: accessKey)
    }

    public static func getRefreshToken() -> String? {
        UserDefaults.standard.string(forKey: refreshKey)
    }

    public static func setTokens(access: String, refresh: String) {
        UserDefaults.standard.set(access, forKey: accessKey)
        UserDefaults.standard.set(refresh, forKey: refreshKey)
    }

    public static func clear() {
        UserDefaults.standard.removeObject(forKey: accessKey)
        UserDefaults.standard.removeObject(forKey: refreshKey)
    }
}
