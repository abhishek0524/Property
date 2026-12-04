import Combine
import SwiftUI

public final class ThemeManager: ObservableObject {
    @Published public var isDarkMode: Bool {
        didSet {
            UserDefaults.standard.set(isDarkMode, forKey: "keystone_dark_mode")
        }
    }

    public var palette: KeystoneColorScheme {
        isDarkMode ? .dark : .light
    }

    public init() {
        self.isDarkMode = UserDefaults.standard.bool(forKey: "keystone_dark_mode")
    }

    public func toggle() {
        withAnimation(KeystoneMotion.stateChange) {
            isDarkMode.toggle()
        }
    }
}
