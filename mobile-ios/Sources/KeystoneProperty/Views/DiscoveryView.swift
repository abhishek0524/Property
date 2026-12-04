import SwiftUI

/// Mirrors the vertical mobile feed + floating Map pill toggle from homes-in-portland-mobile.html
public struct DiscoveryView: View {
    @ObservedObject public var shell: AppShellViewModel
    @ObservedObject public var vm: DiscoveryViewModel
    public let palette: KeystoneColorScheme

    public init(shell: AppShellViewModel, vm: DiscoveryViewModel, palette: KeystoneColorScheme) {
        self.shell = shell
        self.vm = vm
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings
        let headingCity = vm.filters.q.trimmingCharacters(in: .whitespaces).isEmpty ? strings.allMarkets : vm.filters.q

        ZStack(alignment: .bottom) {
            VStack(spacing: 0) {
                SearchFilterBarView(vm: vm, strings: strings, palette: palette)

                ScrollView {
                    VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                        HStack(alignment: .firstTextBaseline) {
                            Text("\(strings.homesHeadingPrefix) \(headingCity)")
                                .font(KeystoneFonts.headlineLgMobile)
                                .foregroundColor(palette.onSurface)
                            Spacer()
                            Text("\(vm.totalCount) \(vm.totalCount == 1 ? strings.homesCountSingular : strings.homesCountPlural)")
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onSurfaceVariant)
                                .monospacedDigit()
                        }

                        if let err = vm.error {
                            Text(err)
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onErrorContainer)
                                .padding(KeystoneSpacing.gutterSm)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(palette.errorContainer)
                                .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                        }

                        if vm.showMap {
                            ArchitecturalMapView(
                                properties: vm.displayedProperties,
                                selectedProperty: vm.selectedPinProperty,
                                strings: strings,
                                palette: palette,
                                onSelectPin: { vm.selectedPinPropertyId = $0 },
                                onOpenDetail: { vm.activePropertyId = $0 }
                            )
                        } else if vm.loading {
                            ForEach(0..<3, id: \.self) { _ in
                                RoundedRectangle(cornerRadius: KeystoneShapes.lg)
                                    .fill(palette.surfaceContainer)
                                    .frame(height: 250)
                            }
                        } else if vm.displayedProperties.isEmpty {
                            VStack(spacing: KeystoneSpacing.gutterSm) {
                                Image(systemName: "building.2")
                                    .font(.system(size: 32))
                                    .foregroundColor(palette.outline)
                                Text(strings.noResultsTitle)
                                    .font(KeystoneFonts.titleMd)
                                Text(strings.noResultsSubtitle)
                                    .font(KeystoneFonts.bodySm)
                                    .foregroundColor(palette.onSurfaceVariant)
                                    .multilineTextAlignment(.center)
                                Button(strings.resetFilters) {
                                    vm.resetFilters()
                                }
                                .font(KeystoneFonts.labelLg)
                                .foregroundColor(palette.onPrimary)
                                .padding(.horizontal, KeystoneSpacing.gutterMd)
                                .padding(.vertical, KeystoneSpacing.gutterSm)
                                .background(palette.primary)
                                .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                            }
                            .frame(maxWidth: .infinity)
                            .padding(KeystoneSpacing.gutterXl)
                            .background(palette.surfaceLowest)
                            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
                        } else {
                            LazyVStack(spacing: KeystoneSpacing.gutterMd) {
                                ForEach(vm.displayedProperties) { property in
                                    PropertyCardView(
                                        property: property,
                                        strings: strings,
                                        palette: palette,
                                        onToggleFavorite: {
                                            Task {
                                                await vm.toggleFavorite(
                                                    propertyId: property.id,
                                                    isAuthenticated: shell.currentUser != nil,
                                                    onToast: { shell.showToast($0) }
                                                )
                                            }
                                        },
                                        onTap: {
                                            vm.activePropertyId = property.id
                                        }
                                    )
                                }
                            }
                        }
                    }
                    .padding(KeystoneSpacing.gutterMd)
                    .padding(.bottom, 72)
                }
            }

            // Floating Map / List Toggle Pill matching homes-in-portland-mobile.html
            Button {
                withAnimation(KeystoneMotion.stateChange) {
                    vm.showMap.toggle()
                }
            } label: {
                HStack(spacing: KeystoneSpacing.gutterXs) {
                    Image(systemName: vm.showMap ? "list.bullet" : "map.fill")
                        .font(.system(size: 14, weight: .semibold))
                    Text(vm.showMap ? strings.listButton : strings.mapButton)
                        .font(KeystoneFonts.labelLg)
                }
                .foregroundColor(palette.inverseOnSurface)
                .padding(.horizontal, KeystoneSpacing.gutterMd)
                .padding(.vertical, KeystoneSpacing.gutterSm)
                .background(palette.inverseSurface)
                .overlay(Capsule().stroke(palette.outlineVariant, lineWidth: 1))
                .clipShape(Capsule())
            }
            .buttonStyle(.plain)
            .padding(.bottom, KeystoneSpacing.gutterMd)
        }
        .sheet(isPresented: $vm.moreFiltersPresented) {
            MoreFiltersSheet(vm: vm, strings: strings, palette: palette)
        }
    }
}
