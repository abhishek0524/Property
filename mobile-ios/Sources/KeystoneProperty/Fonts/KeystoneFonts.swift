import SwiftUI

/// Keystone Typography & Font Scale matching keystone_design_system.md
public enum KeystoneFonts {
    public static let displayFamily = "Instrument Sans"
    public static let headlineFamily = "Instrument Sans"
    public static let bodyFamily = "Alata"
    public static let labelFamily = "Instrument Sans"
    public static let monoFamily = "Source Code Pro"

    public static let displayLg: Font = .system(size: 44, weight: .bold)
    public static let displayLgMobile: Font = .system(size: 30, weight: .bold)
    public static let headlineLg: Font = .system(size: 34, weight: .semibold)
    public static let headlineLgMobile: Font = .system(size: 24, weight: .semibold)
    public static let headlineMd: Font = .system(size: 24, weight: .semibold)
    public static let headlineSm: Font = .system(size: 20, weight: .semibold)
    public static let titleLg: Font = .system(size: 18, weight: .semibold)
    public static let titleMd: Font = .system(size: 16, weight: .semibold)
    public static let bodyLg: Font = .system(size: 16, weight: .regular)
    public static let bodyMd: Font = .system(size: 14, weight: .regular)
    public static let bodySm: Font = .system(size: 12, weight: .regular)
    public static let labelLg: Font = .system(size: 14, weight: .semibold)
    public static let labelMd: Font = .system(size: 12, weight: .semibold)
    public static let labelSm: Font = .system(size: 11, weight: .semibold)
    public static let monoMd: Font = .system(size: 14, weight: .semibold, design: .monospaced)
}
