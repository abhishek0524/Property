import SwiftUI

public struct ProfileAndAdminView: View {
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var dashboard: DashboardViewModel
    @ObservedObject public var discovery: DiscoveryViewModel
    public let palette: KeystoneColorScheme

    public init(
        shell: AppShellViewModel,
        dashboard: DashboardViewModel,
        discovery: DiscoveryViewModel,
        palette: KeystoneColorScheme
    ) {
        self.shell = shell
        self.dashboard = dashboard
        self.discovery = discovery
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings

        ScrollView {
            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                if let user = shell.currentUser {
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(user.name).font(KeystoneFonts.headlineMd)
                            Text("\(user.email) · \(user.role.uppercased())")
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onSurfaceVariant)
                        }
                        Spacer()
                        Button(strings.signOut) {
                            shell.logout()
                        }
                        .font(KeystoneFonts.labelMd)
                        .foregroundColor(palette.error)
                    }
                    .padding(KeystoneSpacing.gutterMd)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))

                    if user.role == "admin" {
                        AdminConsoleView(shell: shell, palette: palette)
                    } else if !dashboard.myListings.isEmpty {
                        Text("My Listings (\(dashboard.myListings.count))")
                            .font(KeystoneFonts.titleLg)
                        ForEach(dashboard.myListings) { prop in
                            PropertyCardView(
                                property: prop,
                                strings: strings,
                                palette: palette,
                                onToggleFavorite: {},
                                onTap: { discovery.activePropertyId = prop.id }
                            )
                        }
                    }
                } else {
                    VStack(spacing: KeystoneSpacing.gutterMd) {
                        Image(systemName: "person.crop.circle.badge.checkmark")
                            .font(.system(size: 38))
                            .foregroundColor(palette.primary)
                        Text("Sign in to Keystone")
                            .font(KeystoneFonts.headlineSm)
                        Text("Sync saved homes across Web, iOS, and Android, post listings, or access the Admin Moderation Console.")
                            .font(KeystoneFonts.bodySm)
                            .foregroundColor(palette.onSurfaceVariant)
                            .multilineTextAlignment(.center)
                        Button(strings.signIn) {
                            shell.authSheetPresented = true
                        }
                        .font(KeystoneFonts.labelLg)
                        .foregroundColor(palette.onPrimary)
                        .padding(.horizontal, KeystoneSpacing.gutterLg)
                        .padding(.vertical, KeystoneSpacing.gutterSm)
                        .background(palette.primary)
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                    }
                    .frame(maxWidth: .infinity)
                    .padding(KeystoneSpacing.gutterXl)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                }
            }
            .padding(KeystoneSpacing.gutterMd)
        }
        .task(id: shell.currentUser?.id) {
            await dashboard.load(for: shell.currentUser)
        }
    }
}
