import Combine
import Foundation
import SwiftUI

public enum MobileTab: Hashable {
    case explore
    case saved
    case post
    case messages
    case profile
}

public enum ActiveRoleTab: String, CaseIterable, Identifiable {
    case consumer
    case owner
    case agent
    case admin

    public var id: String { rawValue }
}

@MainActor
public final class AppShellViewModel: ObservableObject {
    @Published public var selectedTab: MobileTab = .explore
    @Published public var language: AppLanguage {
        didSet {
            UserDefaults.standard.set(language.rawValue, forKey: "keystone_lang")
        }
    }
    @Published public var activeRole: ActiveRoleTab = .consumer
    @Published public var currentUser: UserModel?
    @Published public var authSheetPresented = false
    @Published public var authLoading = false
    @Published public var authError: String?
    @Published public var toastMessage: String?
    @Published public var toastIsError = false

    public var strings: AppStrings {
        AppStrings.forLanguage(language)
    }

    public init() {
        let savedLang = UserDefaults.standard.string(forKey: "keystone_lang")
        self.language = AppLanguage(rawValue: savedLang ?? "en") ?? .en
        Task { await restoreSession() }
    }

    public func toggleLanguage() {
        language = (language == .en) ? .hi : .en
    }

    public func showToast(_ message: String, isError: Bool = false) {
        toastMessage = message
        toastIsError = isError
        Task {
            try? await Task.sleep(nanoseconds: 3_200_000_000)
            if toastMessage == message {
                toastMessage = nil
            }
        }
    }

    public func restoreSession() async {
        guard TokenStorage.getAccessToken() != nil else { return }
        do {
            let user = try await AuthService.getMe()
            currentUser = user
            syncRoleTab(for: user.role)
        } catch {
            AuthService.logout()
        }
    }

    public func login(email: String, password: String) async -> Bool {
        authLoading = true
        authError = nil
        defer { authLoading = false }
        do {
            let res = try await AuthService.login(email: email, password: password)
            currentUser = res.user
            syncRoleTab(for: res.user.role)
            authSheetPresented = false
            showToast("Signed in as \(res.user.name) (\(res.user.role))")
            await AuthService.registerDeviceToken("ios_sim_\(res.user.id)", language: language)
            return true
        } catch {
            authError = error.localizedDescription
            return false
        }
    }

    public func register(
        name: String,
        email: String,
        phone: String,
        password: String,
        role: String
    ) async -> Bool {
        authLoading = true
        authError = nil
        defer { authLoading = false }
        do {
            let res = try await AuthService.register(
                name: name,
                email: email,
                phone: phone,
                password: password,
                role: role
            )
            currentUser = res.user
            syncRoleTab(for: res.user.role)
            authSheetPresented = false
            showToast("Welcome to Keystone, \(res.user.name)")
            return true
        } catch {
            authError = error.localizedDescription
            return false
        }
    }

    public func logout() {
        AuthService.logout()
        currentUser = nil
        activeRole = .consumer
        showToast("Signed out of Keystone")
    }

    private func syncRoleTab(for role: String) {
        switch role {
        case "admin": activeRole = .admin
        case "agent", "builder": activeRole = .agent
        case "owner": activeRole = .owner
        default: activeRole = .consumer
        }
    }
}
