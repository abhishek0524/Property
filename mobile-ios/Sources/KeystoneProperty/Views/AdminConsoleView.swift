import SwiftUI

public struct AdminConsoleView: View {
    @ObservedObject public var shell: AppShellViewModel
    public let palette: KeystoneColorScheme
    @StateObject private var vm = AdminViewModel()
    @State private var tab = 1

    public init(shell: AppShellViewModel, palette: KeystoneColorScheme) {
        self.shell = shell
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings

        VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
            Text(strings.adminTitle)
                .font(KeystoneFonts.headlineSm)
                .foregroundColor(palette.onSurface)

            if let kpis = vm.kpis {
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                    kpiCard("Total", kpis.totalProperties)
                    kpiCard("Approved", kpis.approvedCount)
                    kpiCard("Screening", kpis.screeningCount)
                    kpiCard("Flagged", kpis.flaggedCount)
                    kpiCard("Verified", kpis.verifiedListers)
                    kpiCard("Leads", kpis.totalInquiries + kpis.totalTours)
                }
            }

            Picker("Admin Tab", selection: $tab) {
                Text(strings.adminModerationTab).tag(1)
                Text(strings.adminUsersTab).tag(2)
                Text(strings.adminAuditTab).tag(3)
            }
            .pickerStyle(.segmented)

            if tab == 1 {
                ForEach(vm.properties) { prop in
                    VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                        HStack {
                            Text(prop.moderationStatus.uppercased())
                                .font(KeystoneFonts.labelSm)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(palette.surfaceContainer)
                                .clipShape(Capsule())
                            Spacer()
                            Text("Python Score: \(prop.screeningScore)/100")
                                .font(KeystoneFonts.monoMd)
                                .foregroundColor(palette.primary)
                        }

                        Text(prop.title).font(KeystoneFonts.titleMd)
                        Text("\(KeystoneFormatters.formatPropertyPrice(prop.price, mode: prop.mode, currency: prop.currency)) · \(prop.locality), \(prop.city)")
                            .font(KeystoneFonts.bodySm)
                            .foregroundColor(palette.onSurfaceVariant)

                        HStack(spacing: KeystoneSpacing.gutterXs) {
                            Button(strings.approveBtn) {
                                Task {
                                    let ok = await vm.moderateProperty(id: prop.id, status: "approved", isVerified: true)
                                    shell.showToast(ok ? "Listing approved" : "Update failed", isError: !ok)
                                }
                            }
                            .font(KeystoneFonts.labelSm)
                            .foregroundColor(palette.onSuccess)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 6)
                            .background(palette.success)
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))

                            Button(prop.isFeatured ? "Unfeature" : "Feature") {
                                Task {
                                    _ = await vm.moderateProperty(id: prop.id, status: prop.moderationStatus, isFeatured: !prop.isFeatured)
                                }
                            }
                            .font(KeystoneFonts.labelSm)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 6)
                            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.sm).stroke(palette.outlineVariant, lineWidth: 1))

                            Button(strings.flagBtn) {
                                Task { _ = await vm.moderateProperty(id: prop.id, status: "flagged") }
                            }
                            .font(KeystoneFonts.labelSm)
                            .foregroundColor(palette.onWarning)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 6)
                            .background(palette.warning)
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))
                        }
                    }
                    .padding(KeystoneSpacing.gutterMd)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                }
            } else if tab == 2 {
                ForEach(vm.users) { user in
                    HStack {
                        VStack(alignment: .leading) {
                            Text(user.name).font(KeystoneFonts.titleMd)
                            Text("\(user.email) · \(user.role.uppercased())")
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onSurfaceVariant)
                        }
                        Spacer()
                        Button(user.isVerified ? "Verified" : "Verify") {
                            Task { _ = await vm.toggleUserVerify(id: user.id, isVerified: !user.isVerified) }
                        }
                        .font(KeystoneFonts.labelSm)
                        .foregroundColor(user.isVerified ? palette.onSuccess : palette.onSurface)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .background(user.isVerified ? palette.success : palette.surfaceLow)
                        .clipShape(Capsule())
                    }
                    .padding(KeystoneSpacing.gutterMd)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                }
            } else {
                ForEach(vm.auditLogs) { log in
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(log.action) · \(log.actorName)").font(KeystoneFonts.labelMd)
                        Text("\(log.targetType) (\(log.targetId))")
                            .font(KeystoneFonts.bodySm)
                            .foregroundColor(palette.onSurfaceVariant)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(KeystoneSpacing.gutterSm)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.md).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                }
            }
        }
        .task {
            await vm.loadAll()
        }
    }

    private func kpiCard(_ label: String, _ value: Int) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label.uppercased())
                .font(KeystoneFonts.labelSm)
                .foregroundColor(palette.onSurfaceVariant)
            Text("\(value)")
                .font(KeystoneFonts.headlineSm)
                .foregroundColor(palette.primary)
                .monospacedDigit()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(KeystoneSpacing.gutterSm)
        .background(palette.surfaceLowest)
        .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.md).stroke(palette.outlineVariant, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
    }
}
