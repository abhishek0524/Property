import SwiftUI

/// Mirrors the mobile header in homes-in-portland-mobile.html with Role pill, Language toggle, and Theme toggle
public struct MobileHeaderView: View {
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var themeManager: ThemeManager

    public init(shell: AppShellViewModel, themeManager: ThemeManager) {
        self.shell = shell
        self.themeManager = themeManager
    }

    public var body: some View {
        let palette = themeManager.palette
        let strings = shell.strings

        HStack(spacing: KeystoneSpacing.gutterSm) {
            HStack(spacing: KeystoneSpacing.gutterXs) {
                RoundedRectangle(cornerRadius: KeystoneShapes.md)
                    .fill(palette.primary)
                    .frame(width: 32, height: 32)
                    .overlay(
                        Image(systemName: "building.2.fill")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundColor(palette.onPrimary)
                    )
                Text(strings.brandName)
                    .font(KeystoneFonts.titleMd)
                    .foregroundColor(palette.onSurface)
            }

            Spacer()

            Menu {
                ForEach(ActiveRoleTab.allCases) { role in
                    Button {
                        shell.activeRole = role
                        if role == .admin {
                            shell.selectedTab = .profile
                        }
                    } label: {
                        Text(roleLabel(role, strings: strings))
                    }
                }
            } label: {
                Text(roleLabel(shell.activeRole, strings: strings))
                    .font(KeystoneFonts.labelSm)
                    .foregroundColor(palette.onSurfaceVariant)
                    .padding(.horizontal, KeystoneSpacing.gutterSm)
                    .padding(.vertical, KeystoneSpacing.gutterXs)
                    .background(palette.surfaceLow)
                    .overlay(
                        Capsule().stroke(palette.outlineVariant, lineWidth: 1)
                    )
                    .clipShape(Capsule())
            }

            Button {
                shell.toggleLanguage()
            } label: {
                Text(shell.language.toggleBadge)
                    .font(KeystoneFonts.labelSm)
                    .foregroundColor(palette.onSurface)
                    .padding(.horizontal, KeystoneSpacing.gutterSm)
                    .padding(.vertical, KeystoneSpacing.gutterXs)
                    .background(palette.surfaceLowest)
                    .overlay(Capsule().stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(Capsule())
            }
            .buttonStyle(.plain)

            Button {
                themeManager.toggle()
            } label: {
                Image(systemName: themeManager.isDarkMode ? "sun.max.fill" : "moon.fill")
                    .font(.system(size: 13))
                    .foregroundColor(palette.onSurface)
                    .frame(width: 30, height: 30)
                    .background(palette.surfaceLowest)
                    .overlay(Circle().stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(Circle())
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, KeystoneSpacing.gutterMd)
        .padding(.vertical, KeystoneSpacing.gutterSm)
        .background(palette.surfaceLowest)
    }

    private func roleLabel(_ role: ActiveRoleTab, strings: AppStrings) -> String {
        switch role {
        case .consumer: return strings.roleConsumer
        case .owner: return strings.roleOwner
        case .agent: return strings.roleAgent
        case .admin: return strings.roleAdmin
        }
    }
}
