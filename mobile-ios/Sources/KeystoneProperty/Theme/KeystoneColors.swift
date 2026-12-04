import SwiftUI

/// Keystone Light & Dark Palette Tokens from keystone_design_system.md
public struct KeystoneColorScheme {
    public let primary: Color
    public let onPrimary: Color
    public let primaryContainer: Color
    public let onPrimaryContainer: Color
    public let secondary: Color
    public let onSecondary: Color
    public let secondaryContainer: Color
    public let onSecondaryContainer: Color
    public let tertiary: Color
    public let onTertiary: Color
    public let error: Color
    public let onError: Color
    public let errorContainer: Color
    public let onErrorContainer: Color
    public let background: Color
    public let onBackground: Color
    public let surface: Color
    public let surfaceLowest: Color
    public let surfaceLow: Color
    public let surfaceContainer: Color
    public let surfaceHigh: Color
    public let onSurface: Color
    public let surfaceVariant: Color
    public let onSurfaceVariant: Color
    public let outline: Color
    public let outlineVariant: Color
    public let inverseSurface: Color
    public let inverseOnSurface: Color
    public let success: Color
    public let onSuccess: Color
    public let warning: Color
    public let onWarning: Color

    public static let light = KeystoneColorScheme(
        primary: Color(hex: 0x00362A),
        onPrimary: Color(hex: 0xFFFFFF),
        primaryContainer: Color(hex: 0x1E4D40),
        onPrimaryContainer: Color(hex: 0xC9FBE9),
        secondary: Color(hex: 0x994626),
        onSecondary: Color(hex: 0xFFFFFF),
        secondaryContainer: Color(hex: 0xFFDBCF),
        onSecondaryContainer: Color(hex: 0x5C1A00),
        tertiary: Color(hex: 0x4B231C),
        onTertiary: Color(hex: 0xFFFFFF),
        error: Color(hex: 0xBA1A1A),
        onError: Color(hex: 0xFFFFFF),
        errorContainer: Color(hex: 0xFFDAD6),
        onErrorContainer: Color(hex: 0x93000A),
        background: Color(hex: 0xFEF8F2),
        onBackground: Color(hex: 0x1D1B18),
        surface: Color(hex: 0xFEF8F2),
        surfaceLowest: Color(hex: 0xFFFFFF),
        surfaceLow: Color(hex: 0xF8F3EC),
        surfaceContainer: Color(hex: 0xF2EDE7),
        surfaceHigh: Color(hex: 0xEDE7E1),
        onSurface: Color(hex: 0x1D1B18),
        surfaceVariant: Color(hex: 0xDCE4DF),
        onSurfaceVariant: Color(hex: 0x404945),
        outline: Color(hex: 0x717975),
        outlineVariant: Color(hex: 0xC0C8C4),
        inverseSurface: Color(hex: 0x32302C),
        inverseOnSurface: Color(hex: 0xF5F0E9),
        success: Color(hex: 0x1B6E4A),
        onSuccess: Color(hex: 0xFFFFFF),
        warning: Color(hex: 0x9A5B00),
        onWarning: Color(hex: 0xFFFFFF)
    )

    public static let dark = KeystoneColorScheme(
        primary: Color(hex: 0xA0D1BF),
        onPrimary: Color(hex: 0x02382C),
        primaryContainer: Color(hex: 0x1E4D40),
        onPrimaryContainer: Color(hex: 0xC9FBE9),
        secondary: Color(hex: 0xFFB59B),
        onSecondary: Color(hex: 0x5C1A00),
        secondaryContainer: Color(hex: 0x7E3113),
        onSecondaryContainer: Color(hex: 0xFFDBCF),
        tertiary: Color(hex: 0xF8B7AB),
        onTertiary: Color(hex: 0x4D251E),
        error: Color(hex: 0xFFB4AB),
        onError: Color(hex: 0x690005),
        errorContainer: Color(hex: 0x93000A),
        onErrorContainer: Color(hex: 0xFFDAD6),
        background: Color(hex: 0x151310),
        onBackground: Color(hex: 0xE7E2DB),
        surface: Color(hex: 0x151310),
        surfaceLowest: Color(hex: 0x0F0E0B),
        surfaceLow: Color(hex: 0x1D1B18),
        surfaceContainer: Color(hex: 0x211F1C),
        surfaceHigh: Color(hex: 0x2C2A26),
        onSurface: Color(hex: 0xE7E2DB),
        surfaceVariant: Color(hex: 0x404945),
        onSurfaceVariant: Color(hex: 0xC0C8C4),
        outline: Color(hex: 0x8A938E),
        outlineVariant: Color(hex: 0x404945),
        inverseSurface: Color(hex: 0xE7E2DB),
        inverseOnSurface: Color(hex: 0x32302C),
        success: Color(hex: 0x1B6E4A),
        onSuccess: Color(hex: 0xFFFFFF),
        warning: Color(hex: 0x9A5B00),
        onWarning: Color(hex: 0xFFFFFF)
    )
}

public extension Color {
    init(hex: UInt32) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}
