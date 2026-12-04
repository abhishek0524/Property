import SwiftUI

public struct MoreFiltersSheet: View {
    @ObservedObject public var vm: DiscoveryViewModel
    public let strings: AppStrings
    public let palette: KeystoneColorScheme
    @Environment(\.dismiss) private var dismiss

    public init(vm: DiscoveryViewModel, strings: AppStrings, palette: KeystoneColorScheme) {
        self.vm = vm
        self.strings = strings
        self.palette = palette
    }

    public var body: some View {
        NavigationStack {
            Form {
                Section("Sort By") {
                    Picker("Sort", selection: $vm.filters.sort) {
                        ForEach(SortOrder.allCases) { order in
                            Text(order.label).tag(order)
                        }
                    }
                }

                Section("Property Type & Bedrooms") {
                    Picker("Property Type", selection: $vm.filters.propertyType) {
                        Text("All Types").tag("all")
                        Text("Apartment").tag("apartment")
                        Text("Builder Floor / Townhome").tag("builder_floor")
                        Text("Villa / Independent House").tag("villa")
                        Text("Plot / Land").tag("plot")
                        Text("Studio").tag("studio")
                        Text("Commercial Office").tag("office")
                        Text("Retail Shop").tag("shop")
                        Text("Warehouse").tag("warehouse")
                        Text("PG / Co-living").tag("pg_room")
                    }

                    Picker("Bedrooms", selection: $vm.filters.bedrooms) {
                        Text("Any").tag("")
                        Text("1 BHK").tag("1")
                        Text("2 BHK").tag("2")
                        Text("3 BHK").tag("3")
                        Text("4+ BHK").tag("4")
                    }
                }

                Section("Budget & Area") {
                    TextField("Min Budget", text: $vm.filters.minPrice)
                    TextField("Max Budget", text: $vm.filters.maxPrice)
                    TextField("Minimum Area (sq ft)", text: $vm.filters.minArea)
                }

                Section("Status & Verification") {
                    Picker("Furnishing", selection: $vm.filters.furnishing) {
                        Text("Any").tag("all")
                        Text("Furnished").tag("furnished")
                        Text("Semi-Furnished").tag("semi-furnished")
                        Text("Unfurnished").tag("unfurnished")
                    }

                    Picker("Construction Status", selection: $vm.filters.constructionStatus) {
                        Text("Any").tag("all")
                        Text("Ready to Move").tag("ready-to-move")
                        Text("Under Construction").tag("under-construction")
                        Text("New Launch").tag("new-launch")
                    }

                    Toggle("Verified Properties Only", isOn: $vm.filters.verifiedOnly)
                    Toggle("RERA Approved Only", isOn: $vm.filters.reraOnly)
                }
            }
            .navigationTitle(strings.moreFilters)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(strings.resetFilters) {
                        vm.resetFilters()
                        dismiss()
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Apply") {
                        Task { await vm.loadListings() }
                        dismiss()
                    }
                    .foregroundColor(palette.primary)
                }
            }
        }
    }
}
