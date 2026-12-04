import SwiftUI

/// Mirrors the searchbar-standard + horizontal filter chips from homes-in-portland-mobile.html
public struct SearchFilterBarView: View {
    @ObservedObject public var vm: DiscoveryViewModel
    public let strings: AppStrings
    public let palette: KeystoneColorScheme

    public init(vm: DiscoveryViewModel, strings: AppStrings, palette: KeystoneColorScheme) {
        self.vm = vm
        self.strings = strings
        self.palette = palette
    }

    public var body: some View {
        VStack(spacing: KeystoneSpacing.gutterSm) {
            HStack(spacing: KeystoneSpacing.gutterSm) {
                Image(systemName: "mappin.and.ellipse")
                    .foregroundColor(palette.onSurfaceVariant)
                    .font(.system(size: 15))

                TextField(strings.searchPlaceholder, text: $vm.filters.q)
                    .font(KeystoneFonts.bodyMd)
                    .foregroundColor(palette.onSurface)
                    .textFieldStyle(.plain)
                    .onSubmit {
                        Task { await vm.loadListings() }
                    }

                Button {
                    Task { await vm.loadListings() }
                } label: {
                    Image(systemName: "magnifyingglass")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundColor(palette.onPrimary)
                        .frame(width: 30, height: 30)
                        .background(palette.primary)
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))
                }
                .buttonStyle(.plain)

                Button {
                    vm.moreFiltersPresented = true
                } label: {
                    Image(systemName: "slider.horizontal.3")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(palette.onSurface)
                        .frame(width: 32, height: 32)
                        .background(palette.surfaceLowest)
                        .overlay(
                            RoundedRectangle(cornerRadius: KeystoneShapes.sm)
                                .stroke(palette.outlineVariant, lineWidth: 1)
                        )
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, KeystoneSpacing.gutterSm)
            .padding(.vertical, KeystoneSpacing.gutterXs)
            .background(palette.surfaceLowest)
            .overlay(
                RoundedRectangle(cornerRadius: KeystoneShapes.md)
                    .stroke(palette.outlineVariant, lineWidth: 1)
            )
            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: KeystoneSpacing.gutterXs) {
                    ForEach(QuickChipFilter.allCases) { chip in
                        let selected = vm.activeChip == chip
                        Button {
                            vm.applyChip(chip)
                        } label: {
                            Text(chipTitle(chip))
                                .font(KeystoneFonts.labelMd)
                                .foregroundColor(selected ? palette.onPrimary : palette.onSurface)
                                .padding(.horizontal, KeystoneSpacing.gutterMd)
                                .padding(.vertical, KeystoneSpacing.gutterXs + 2)
                                .background(selected ? palette.primary : palette.surfaceLowest)
                                .overlay(
                                    Capsule()
                                        .stroke(selected ? palette.primary : palette.outlineVariant, lineWidth: 1)
                                )
                                .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .padding(.horizontal, KeystoneSpacing.gutterMd)
        .padding(.bottom, KeystoneSpacing.gutterSm)
        .background(palette.surfaceLowest)
        .overlay(
            Rectangle()
                .frame(height: 1)
                .foregroundColor(palette.outlineVariant),
            alignment: .bottom
        )
    }

    private func chipTitle(_ chip: QuickChipFilter) -> String {
        switch chip {
        case .all: return strings.chipAll
        case .sale: return strings.chipSale
        case .rent: return strings.chipRent
        case .owner: return strings.chipOwner
        case .verified: return strings.chipVerified
        case .rera: return strings.chipRera
        case .newLaunch: return strings.chipNewLaunch
        case .commercial: return strings.chipCommercial
        case .plots: return strings.chipPlots
        case .pg: return strings.chipPg
        }
    }
}
