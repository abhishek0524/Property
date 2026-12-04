import SwiftUI

public struct PropertyDetailSheet: View {
    public let propertyId: String
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var discovery: DiscoveryViewModel
    public let palette: KeystoneColorScheme
    @StateObject private var vm = PropertyDetailViewModel()
    @State private var actionTab = 0
    @Environment(\.dismiss) private var dismiss

    public init(
        propertyId: String,
        shell: AppShellViewModel,
        discovery: DiscoveryViewModel,
        palette: KeystoneColorScheme
    ) {
        self.propertyId = propertyId
        self.shell = shell
        self.discovery = discovery
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings
        NavigationStack {
            ScrollView {
                if vm.loading {
                    ProgressView("Loading...")
                        .padding(KeystoneSpacing.gutterXl)
                } else if let prop = vm.property {
                    VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                        AsyncImage(url: URL(string: prop.photos.first ?? "")) { phase in
                            switch phase {
                            case .success(let image):
                                image.resizable().scaledToFill()
                            default:
                                Rectangle().fill(palette.surfaceContainer)
                            }
                        }
                        .frame(height: 220)
                        .clipped()
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))

                        HStack(alignment: .firstTextBaseline) {
                            Text(KeystoneFormatters.formatPropertyPrice(prop.price, mode: prop.mode, currency: prop.currency))
                                .font(KeystoneFonts.headlineLgMobile)
                                .foregroundColor(palette.primary)
                                .monospacedDigit()
                            Spacer()
                            Text("$\(Int(prop.pricePerSqFt))/sq ft")
                                .font(KeystoneFonts.monoMd)
                                .foregroundColor(palette.onSurfaceVariant)
                        }

                        Text(prop.title)
                            .font(KeystoneFonts.titleLg)
                            .foregroundColor(palette.onSurface)

                        Text("\(prop.addressLine) · \(prop.locality), \(prop.city)")
                            .font(KeystoneFonts.bodySm)
                            .foregroundColor(palette.onSurfaceVariant)

                        HStack(spacing: KeystoneSpacing.gutterSm) {
                            Button {
                                Task {
                                    await discovery.toggleFavorite(
                                        propertyId: prop.id,
                                        isAuthenticated: shell.currentUser != nil,
                                        onToast: { shell.showToast($0) }
                                    )
                                    await vm.load(propertyId: prop.id)
                                }
                            } label: {
                                Label(prop.isFavorite ? strings.savedHome : strings.saveHome, systemImage: prop.isFavorite ? "heart.fill" : "heart")
                                    .font(KeystoneFonts.labelMd)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, KeystoneSpacing.gutterSm)
                                    .background(palette.surfaceLow)
                                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.md).stroke(palette.outlineVariant, lineWidth: 1))
                                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                            }
                            .buttonStyle(.plain)

                            Button {
                                if shell.currentUser == nil {
                                    dismiss()
                                    shell.authSheetPresented = true
                                } else {
                                    Task { _ = await vm.revealNumber() }
                                }
                            } label: {
                                Text(vm.revealedPhone ?? strings.revealNumber)
                                    .font(KeystoneFonts.labelMd)
                                    .foregroundColor(palette.onSecondary)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, KeystoneSpacing.gutterSm)
                                    .background(palette.secondary)
                                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                            }
                            .buttonStyle(.plain)
                        }

                        VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                            Text(strings.overviewTitle)
                                .font(KeystoneFonts.titleMd)
                            Text(prop.description)
                                .font(KeystoneFonts.bodyMd)
                                .foregroundColor(palette.onSurfaceVariant)
                        }

                        if let valuation = vm.valuation {
                            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                                HStack {
                                    Text(strings.valuationTitle).font(KeystoneFonts.titleMd)
                                    Spacer()
                                    Text(valuation.confidence.uppercased())
                                        .font(KeystoneFonts.labelSm)
                                        .foregroundColor(palette.onPrimary)
                                        .padding(.horizontal, KeystoneSpacing.gutterSm)
                                        .padding(.vertical, 2)
                                        .background(palette.primary)
                                        .clipShape(Capsule())
                                }
                                Text("$\(KeystoneFormatters.formatNumber(valuation.estimatedValue))")
                                    .font(KeystoneFonts.headlineSm)
                                    .foregroundColor(palette.primary)
                                    .monospacedDigit()
                                Text("Range $\(KeystoneFormatters.formatNumber(valuation.minValue)) – $\(KeystoneFormatters.formatNumber(valuation.maxValue)) · Yield \(String(format: "%.1f", valuation.grossRentalYieldPct))%")
                                    .font(KeystoneFonts.bodySm)
                                    .foregroundColor(palette.onSurfaceVariant)
                                Text(valuation.methodology)
                                    .font(KeystoneFonts.bodySm)
                                    .foregroundColor(palette.onSurfaceVariant)
                            }
                            .padding(KeystoneSpacing.gutterMd)
                            .background(palette.surfaceLow)
                            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                        }

                        if let emi = vm.emi {
                            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                                Text(strings.emiTitle).font(KeystoneFonts.titleMd)
                                Text("$\(KeystoneFormatters.formatNumber(emi.monthlyEmi))/mo")
                                    .font(KeystoneFonts.headlineSm)
                                    .foregroundColor(palette.secondary)
                                    .monospacedDigit()
                                Text("20% down · 6.5% APR · 30 yrs · Stamp Duty $\(KeystoneFormatters.formatNumber(emi.estimatedStampDuty ?? 0))")
                                    .font(KeystoneFonts.bodySm)
                                    .foregroundColor(palette.onSurfaceVariant)
                            }
                            .padding(KeystoneSpacing.gutterMd)
                            .background(palette.surfaceLow)
                            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                        }

                        VStack(alignment: .leading, spacing: KeystoneSpacing.gutterSm) {
                            Picker("Action", selection: $actionTab) {
                                Text(strings.contactLister).tag(0)
                                Text(strings.scheduleTour).tag(1)
                            }
                            .pickerStyle(.segmented)

                            TextField("Your Name", text: $vm.contactName)
                                .textFieldStyle(.roundedBorder)
                            TextField("Phone Number", text: $vm.contactPhone)
                                .textFieldStyle(.roundedBorder)

                            if actionTab == 0 {
                                TextField("Email Address", text: $vm.contactEmail)
                                    .textFieldStyle(.roundedBorder)
                                TextField("Message", text: $vm.inquiryMessage)
                                    .textFieldStyle(.roundedBorder)
                                Button {
                                    Task {
                                        let ok = await vm.sendInquiry()
                                        shell.showToast(ok ? "Inquiry sent to lister" : "Fill name, phone & email", isError: !ok)
                                    }
                                } label: {
                                    Text(strings.sendInquiry)
                                        .font(KeystoneFonts.labelLg)
                                        .foregroundColor(palette.onPrimary)
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, KeystoneSpacing.gutterSm)
                                        .background(palette.primary)
                                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                                }
                                .buttonStyle(.plain)
                            } else {
                                TextField("Date (YYYY-MM-DD)", text: $vm.tourDate)
                                    .textFieldStyle(.roundedBorder)
                                Picker("Time Slot", selection: $vm.tourSlot) {
                                    Text("10:00 AM").tag("10:00 AM")
                                    Text("11:00 AM").tag("11:00 AM")
                                    Text("02:30 PM").tag("02:30 PM")
                                    Text("05:00 PM").tag("05:00 PM")
                                }
                                Picker("Tour Mode", selection: $vm.tourMode) {
                                    Text("In-Person").tag("in_person")
                                    Text("Live Video").tag("video")
                                }
                                Button {
                                    Task {
                                        let ok = await vm.requestTour()
                                        shell.showToast(ok ? "Tour requested for \(vm.tourDate)" : "Fill name & phone", isError: !ok)
                                    }
                                } label: {
                                    Text(strings.submitTour)
                                        .font(KeystoneFonts.labelLg)
                                        .foregroundColor(palette.onSecondary)
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, KeystoneSpacing.gutterSm)
                                        .background(palette.secondary)
                                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(KeystoneSpacing.gutterMd)
                        .background(palette.surfaceLow)
                        .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                    }
                    .padding(KeystoneSpacing.gutterMd)
                }
            }
            .background(palette.surface)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(strings.close) { dismiss() }
                }
            }
        }
        .task {
            vm.prefill(user: shell.currentUser)
            await vm.load(propertyId: propertyId)
        }
    }
}
