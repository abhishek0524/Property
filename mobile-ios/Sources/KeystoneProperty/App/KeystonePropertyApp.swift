import SwiftUI

/// Entry point for the iOS Xcode App Target (when opened as an iOS App in Xcode).
/// Uses KeystoneProperty library containing all separated MVVM layers.
public struct KeystonePropertyAppScene: Scene {
    public init() {}

    public var body: some Scene {
        WindowGroup {
            RootContentView()
        }
    }
}
