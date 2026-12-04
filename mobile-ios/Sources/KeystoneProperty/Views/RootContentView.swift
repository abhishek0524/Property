import SwiftUI

public struct RootContentView: View {
    @StateObject private var themeManager = ThemeManager()
    @StateObject private var shell = AppShellViewModel()
    @StateObject private var discovery = DiscoveryViewModel()
    @StateObject private var dashboard = DashboardViewModel()

    public init() {}

    public var body: some View {
        let palette = themeManager.palette
        let strings = shell.strings

        ZStack(alignment: .top) {
            VStack(spacing: 0) {
                MobileHeaderView(shell: shell, themeManager: themeManager)

                Group {
                    switch shell.selectedTab {
                    case .explore:
                        DiscoveryView(shell: shell, vm: discovery, palette: palette)
                    case .saved:
                        SavedHomesView(shell: shell, discovery: discovery, dashboard: dashboard, palette: palette)
                    case .post:
                        PostPropertyView(shell: shell, discovery: discovery, palette: palette)
                    case .messages:
                        ActivityMessagesView(shell: shell, dashboard: dashboard, palette: palette)
                    case .profile:
                        ProfileAndAdminView(shell: shell, dashboard: dashboard, discovery: discovery, palette: palette)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)

                // Bottom 5-tab mobile navigation mirroring homes-in-portland-mobile.html
                HStack(spacing: 0) {
                    tabButton(tab: .explore, icon: "safari", filledIcon: "safari.fill", title: strings.tabExplore, palette: palette)
                    tabButton(tab: .saved, icon: "heart", filledIcon: "heart.fill", title: strings.tabSaved, palette: palette)
                    tabButton(tab: .post, icon: "plus.square", filledIcon: "plus.square.fill", title: strings.tabPost, palette: palette)
                    tabButton(tab: .messages, icon: "bubble.left", filledIcon: "bubble.left.fill", title: strings.tabMessages, palette: palette)
                    tabButton(tab: .profile, icon: "person", filledIcon: "person.fill", title: strings.tabProfile, palette: palette)
                }
                .padding(.vertical, KeystoneSpacing.gutterXs + 2)
                .background(palette.surfaceLowest)
                .overlay(Rectangle().frame(height: 1).foregroundColor(palette.outlineVariant), alignment: .top)
            }
            .background(palette.surface)

            if let toast = shell.toastMessage {
                Text(toast)
                    .font(KeystoneFonts.labelMd)
                    .foregroundColor(shell.toastIsError ? palette.onError : palette.inverseOnSurface)
                    .padding(.horizontal, KeystoneSpacing.gutterMd)
                    .padding(.vertical, KeystoneSpacing.gutterSm)
                    .background(shell.toastIsError ? palette.error : palette.inverseSurface)
                    .clipShape(Capsule())
                    .padding(.top, 56)
            }
        }
        .preferredColorScheme(themeManager.isDarkMode ? .dark : .light)
        .task {
            await discovery.loadListings()
        }
        .sheet(isPresented: $shell.authSheetPresented) {
            AuthSheetView(shell: shell, palette: palette)
        }
        .sheet(isPresented: Binding(
            get: { discovery.activePropertyId != nil },
            set: { if !$0 { discovery.activePropertyId = nil } }
        )) {
            if let propId = discovery.activePropertyId {
                PropertyDetailSheet(propertyId: propId, shell: shell, discovery: discovery, palette: palette)
            }
        }
    }

    private func tabButton(
        tab: MobileTab,
        icon: String,
        filledIcon: String,
        title: String,
        palette: KeystoneColorScheme
    ) -> some View {
        let active = shell.selectedTab == tab
        return Button {
            shell.selectedTab = tab
        } label: {
            VStack(spacing: 3) {
                Image(systemName: active ? filledIcon : icon)
                    .font(.system(size: 18))
                Text(title)
                    .font(KeystoneFonts.labelSm)
            }
            .foregroundColor(active ? palette.primary : palette.onSurfaceVariant)
            .frame(maxWidth: .infinity)
            .padding(.vertical, KeystoneSpacing.gutterXs)
        }
        .buttonStyle(.plain)
    }
}
