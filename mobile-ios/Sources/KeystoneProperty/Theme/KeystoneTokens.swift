import SwiftUI

/// Keystone Spacing, Shapes, and Motion Tokens
public enum KeystoneSpacing {
    public static let gutterXs: CGFloat = 4
    public static let gutterSm: CGFloat = 8
    public static let gutterMd: CGFloat = 16
    public static let gutterLg: CGFloat = 24
    public static let gutterXl: CGFloat = 32
    public static let section: CGFloat = 48
    public static let pageMargin: CGFloat = 24
}

public enum KeystoneShapes {
    public static let sm: CGFloat = 6
    public static let standard: CGFloat = 10
    public static let md: CGFloat = 12
    public static let lg: CGFloat = 16
    public static let xl: CGFloat = 24
    public static let full: CGFloat = 9999
}

public enum KeystoneMotion {
    public static let stateChange = Animation.easeOut(duration: 0.12)
    public static let surfaceEnter = Animation.timingCurve(0.2, 0.0, 0.0, 1.0, duration: 0.24)
    public static let surfaceExit = Animation.timingCurve(0.3, 0.0, 1.0, 1.0, duration: 0.16)
}
