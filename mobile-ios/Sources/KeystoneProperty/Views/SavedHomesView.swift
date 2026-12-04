import SwiftUI

public struct SavedHomesView: View {
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var discovery: DiscoveryViewModel
    @ObservedObject public var dashboard: DashboardViewModel
    public let palette: KeystoneColorScheme

    public init(
        shell: AppShellViewModel,
        discovery: DiscoveryViewModel,
        dashboard: DashboardViewModel,
        palette: KeystoneColorScheme
    ) {
        self.shell = shell
        self.discovery = discovery
        self.dashboard = dashboard
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings
        let items = shell.currentUser != nil
            ? dashboard.savedHomes
            : discovery.displayedProperties.filter { $0.isFavorite }

        ScrollView {
            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                HStack {
                    Text(strings.tabSaved)
                        .font(KeystoneFonts.headlineLgMobile)
                        .foregroundColor(palette.onSurface)
                    Spacer()
                    Text("\(items.count)")
                        .font(KeystoneFonts.monoMd)
                        .foregroundColor(palette.primary)
                }

                if items.isEmpty {
                    VStack(spacing: KeystoneSpacing.gutterSm) {
                        Image(systemName: "heart")
                            .font(.system(size: 32))
                            .foregroundColor(palette.outline)
                        Text("No saved properties yet")
                            .font(KeystoneFonts.titleMd)
                        Text("Tap the heart icon on any listing to save it across Web, iOS, and Android.")
                            .font(KeystoneFonts.bodySm)
                            .foregroundColor(palette.onSurfaceVariant)
                            .multilineTextAlignment(.center)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(KeystoneSpacing.gutterXl)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                } else {
                    LazyVStack(spacing: KeystoneSpacing.gutterMd) {
                        ForEach(items) { prop in
                            PropertyCardView(
                                property: prop,
                                strings: strings,
                                palette: palette,
                                onToggleFavorite: {
                                    Task {
                                        await discovery.toggleFavorite(
                                            propertyId: prop.id,
                                            isAuthenticated: shell.currentUser != nil,
                                            onToast: { shell.showToast($0) }
                                        )
                                        await dashboard.load(for: shell.currentUser)
                                    }
                                },
                                onTap: { discovery.activePropertyId = prop.id }
                            )
                        }
                    }
                }
            }
            .padding(KeystoneSpacing.gutterMd)
        }
        .task(id: shell.currentUser?.id) {
            await dashboard.load(for: shell.currentUser)
        }
    }
}
