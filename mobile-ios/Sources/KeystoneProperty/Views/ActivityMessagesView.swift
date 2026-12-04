import SwiftUI

public struct ActivityMessagesView: View {
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var dashboard: DashboardViewModel
    public let palette: KeystoneColorScheme
    @State private var segment = 0

    public init(shell: AppShellViewModel, dashboard: DashboardViewModel, palette: KeystoneColorScheme) {
        self.shell = shell
        self.dashboard = dashboard
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings

        ScrollView {
            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                Text(strings.tabMessages)
                    .font(KeystoneFonts.headlineLgMobile)
                    .foregroundColor(palette.onSurface)

                Picker("Segment", selection: $segment) {
                    Text("Inquiries (\(dashboard.inquiries.count))").tag(0)
                    Text("Tours (\(dashboard.tours.count))").tag(1)
                    Text("Insights & Tools").tag(2)
                }
                .pickerStyle(.segmented)

                if segment == 2 {
                    InsightsToolsView(strings: strings, palette: palette)
                } else if shell.currentUser == nil {
                    VStack(spacing: KeystoneSpacing.gutterSm) {
                        Text("Sign in to view your inquiries, leads, and scheduled tours.")
                            .font(KeystoneFonts.bodyMd)
                            .multilineTextAlignment(.center)
                        Button(strings.signIn) { shell.authSheetPresented = true }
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
                } else if segment == 0 {
                    ForEach(dashboard.inquiries) { inq in
                        VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                            HStack {
                                Text(inq.propertyTitle).font(KeystoneFonts.titleMd)
                                Spacer()
                                Text(inq.status.uppercased())
                                    .font(KeystoneFonts.labelSm)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(palette.surfaceContainer)
                                    .clipShape(Capsule())
                            }
                            Text(inq.message)
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onSurfaceVariant)
                            Text("\(inq.name) · \(inq.phone) · \(inq.sourcePlatform)")
                                .font(KeystoneFonts.labelSm)
                                .foregroundColor(palette.primary)
                        }
                        .padding(KeystoneSpacing.gutterMd)
                        .background(palette.surfaceLowest)
                        .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                    }
                } else {
                    ForEach(dashboard.tours) { tour in
                        VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                            HStack {
                                Text(tour.propertyTitle).font(KeystoneFonts.titleMd)
                                Spacer()
                                Text(tour.status.uppercased())
                                    .font(KeystoneFonts.labelSm)
                                    .foregroundColor(palette.onPrimary)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(palette.primary)
                                    .clipShape(Capsule())
                            }
                            Text("\(tour.scheduledDate) · \(tour.timeSlot) (\(tour.tourMode))")
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onSurfaceVariant)
                        }
                        .padding(KeystoneSpacing.gutterMd)
                        .background(palette.surfaceLowest)
                        .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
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
