import SwiftUI

public struct PostPropertyView: View {
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var discovery: DiscoveryViewModel
    public let palette: KeystoneColorScheme
    @StateObject private var vm = PostListingViewModel()

    private let amenityOptions = ["Lift", "Power Backup", "24x7 Security", "EV Charger", "Gym", "Garden Terrace", "Clubhouse"]

    public init(shell: AppShellViewModel, discovery: DiscoveryViewModel, palette: KeystoneColorScheme) {
        self.shell = shell
        self.discovery = discovery
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings

        ScrollView {
            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                Text(strings.postTitle)
                    .font(KeystoneFonts.headlineLgMobile)
                    .foregroundColor(palette.onSurface)
                Text(strings.postSubtitle)
                    .font(KeystoneFonts.bodySm)
                    .foregroundColor(palette.onSurfaceVariant)

                if shell.currentUser == nil {
                    VStack(spacing: KeystoneSpacing.gutterMd) {
                        Image(systemName: "house.and.flag")
                            .font(.system(size: 34))
                            .foregroundColor(palette.primary)
                        Text(strings.postAuthRequired)
                            .font(KeystoneFonts.bodyMd)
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
                } else if let result = vm.result {
                    VStack(alignment: .leading, spacing: KeystoneSpacing.gutterSm) {
                        HStack {
                            Text("Submitted for Moderation")
                                .font(KeystoneFonts.titleLg)
                            Spacer()
                            Text("Score \(result.screening.qualityScore)/100")
                                .font(KeystoneFonts.monoMd)
                                .foregroundColor(palette.onPrimary)
                                .padding(.horizontal, KeystoneSpacing.gutterSm)
                                .padding(.vertical, KeystoneSpacing.gutterXs)
                                .background(palette.primary)
                                .clipShape(Capsule())
                        }
                        Text("\(result.property.title) is now \(result.property.moderationStatus.uppercased()) in MongoDB.")
                            .font(KeystoneFonts.bodyMd)
                        Button("Post Another") { vm.reset() }
                            .font(KeystoneFonts.labelLg)
                            .foregroundColor(palette.onPrimary)
                            .padding(.horizontal, KeystoneSpacing.gutterMd)
                            .padding(.vertical, KeystoneSpacing.gutterSm)
                            .background(palette.primary)
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                    }
                    .padding(KeystoneSpacing.gutterMd)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                } else {
                    Picker("Step", selection: $vm.step) {
                        Text(strings.postStep1).tag(1)
                        Text(strings.postStep2).tag(2)
                        Text(strings.postStep3).tag(3)
                    }
                    .pickerStyle(.segmented)

                    VStack(alignment: .leading, spacing: KeystoneSpacing.gutterSm) {
                        if vm.step == 1 {
                            TextField("Listing Title", text: $vm.title).textFieldStyle(.roundedBorder)
                            Picker("Mode", selection: $vm.mode) {
                                Text("Sell (For Sale)").tag("sale")
                                Text("List for Rent").tag("rent")
                                Text("New Launch").tag("new_launch")
                                Text("Commercial Sale").tag("commercial_buy")
                                Text("Commercial Lease").tag("commercial_lease")
                                Text("PG / Co-living").tag("pg")
                            }
                            Picker("Property Type", selection: $vm.propertyType) {
                                Text("Apartment").tag("apartment")
                                Text("Builder Floor").tag("builder_floor")
                                Text("Villa").tag("villa")
                                Text("Plot").tag("plot")
                                Text("Studio").tag("studio")
                                Text("Office").tag("office")
                            }
                            TextField("City", text: $vm.city).textFieldStyle(.roundedBorder)
                            TextField("Locality", text: $vm.locality).textFieldStyle(.roundedBorder)
                            TextField("Street Address", text: $vm.addressLine).textFieldStyle(.roundedBorder)
                        } else if vm.step == 2 {
                            TextField("Price / Monthly Rent", text: $vm.price).textFieldStyle(.roundedBorder)
                            TextField("Area (sq ft)", text: $vm.areaSqFt).textFieldStyle(.roundedBorder)
                            Stepper("Bedrooms: \(vm.bedrooms)", value: $vm.bedrooms, in: 0...10)
                            Picker("Furnishing", selection: $vm.furnishing) {
                                Text("Furnished").tag("furnished")
                                Text("Semi-Furnished").tag("semi-furnished")
                                Text("Unfurnished").tag("unfurnished")
                            }
                            TextField("Architectural Description", text: $vm.description)
                                .textFieldStyle(.roundedBorder)
                        } else {
                            Text("Amenities").font(KeystoneFonts.labelLg)
                            LazyVGrid(columns: [GridItem(.adaptive(minimum: 110), spacing: 8)], spacing: 8) {
                                ForEach(amenityOptions, id: \.self) { amenity in
                                    let selected = vm.amenities.contains(amenity)
                                    Button(amenity) { vm.toggleAmenity(amenity) }
                                        .font(KeystoneFonts.labelMd)
                                        .foregroundColor(selected ? palette.onPrimary : palette.onSurface)
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, KeystoneSpacing.gutterXs + 2)
                                        .background(selected ? palette.primary : palette.surfaceLow)
                                        .clipShape(Capsule())
                                }
                            }
                            Toggle("RERA Approved", isOn: $vm.reraApproved)
                            TextField("RERA Registration ID (optional)", text: $vm.reraId).textFieldStyle(.roundedBorder)
                        }

                        HStack {
                            if vm.step > 1 {
                                Button("Back") { vm.step -= 1 }
                                    .font(KeystoneFonts.labelLg)
                                    .padding(.horizontal, KeystoneSpacing.gutterMd)
                                    .padding(.vertical, KeystoneSpacing.gutterSm)
                                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.md).stroke(palette.outlineVariant, lineWidth: 1))
                            }
                            Spacer()
                            if vm.step < 3 {
                                Button("Continue") { vm.step += 1 }
                                    .font(KeystoneFonts.labelLg)
                                    .foregroundColor(palette.onPrimary)
                                    .padding(.horizontal, KeystoneSpacing.gutterMd)
                                    .padding(.vertical, KeystoneSpacing.gutterSm)
                                    .background(palette.primary)
                                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                            } else {
                                Button(vm.submitting ? "Screening..." : strings.postSubmit) {
                                    Task {
                                        do {
                                            let res = try await vm.submit()
                                            shell.showToast("Submitted! Score \(res.screening.qualityScore)/100")
                                            await discovery.loadListings()
                                        } catch {
                                            shell.showToast(error.localizedDescription, isError: true)
                                        }
                                    }
                                }
                                .font(KeystoneFonts.labelLg)
                                .foregroundColor(palette.onSecondary)
                                .padding(.horizontal, KeystoneSpacing.gutterMd)
                                .padding(.vertical, KeystoneSpacing.gutterSm)
                                .background(palette.secondary)
                                .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                            }
                        }
                        .padding(.top, KeystoneSpacing.gutterSm)
                    }
                    .padding(KeystoneSpacing.gutterMd)
                    .background(palette.surfaceLowest)
                    .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                    .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                }
            }
            .padding(KeystoneSpacing.gutterMd)
        }
    }
}
