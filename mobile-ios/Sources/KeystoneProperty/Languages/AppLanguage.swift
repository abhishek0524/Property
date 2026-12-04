import Foundation

public enum AppLanguage: String, CaseIterable, Codable {
    case en
    case hi

    public var displayName: String {
        switch self {
        case .en: return "English"
        case .hi: return "हिन्दी"
        }
    }

    public var toggleBadge: String {
        switch self {
        case .en: return "EN / हिं"
        case .hi: return "हिं / EN"
        }
    }
}
