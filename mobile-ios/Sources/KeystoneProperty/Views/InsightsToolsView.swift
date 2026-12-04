import SwiftUI

public struct InsightsToolsView: View {
    public let strings: AppStrings
    public let palette: KeystoneColorScheme
    @StateObject private var vm = InsightsViewModel()

    public init(strings: AppStrings, palette: KeystoneColorScheme) {
        self.strings = strings
        self.palette = palette
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterSm) {
                Text(strings.emiCalcTitle).font(KeystoneFonts.titleMd)
                HStack {
                    TextField("Loan Amount", text: $vm.principal).textFieldStyle(.roundedBorder)
                    TextField("Rate %", text: $vm.interestRate).textFieldStyle(.roundedBorder)
                    TextField("Years", text: $vm.tenureYears).textFieldStyle(.roundedBorder)
                }
                Button("Recalculate EMI") {
                    Task { await vm.loadAll() }
                }
                .font(KeystoneFonts.labelMd)
                .foregroundColor(palette.onPrimary)
                .padding(.horizontal, KeystoneSpacing.gutterMd)
                .padding(.vertical, KeystoneSpacing.gutterXs + 2)
                .background(palette.primary)
                .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))

                if let emi = vm.emiResult {
                    Text("Monthly EMI: $\(KeystoneFormatters.formatNumber(emi.monthlyEmi)) · Interest $\(KeystoneFormatters.formatNumber(emi.totalInterest))")
                        .font(KeystoneFonts.monoMd)
                        .foregroundColor(palette.primary)
                }
            }
            .padding(KeystoneSpacing.gutterMd)
            .background(palette.surfaceLowest)
            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))

            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterSm) {
                Text(strings.areaCalcTitle).font(KeystoneFonts.titleMd)
                HStack {
                    TextField("Value", text: $vm.areaValue).textFieldStyle(.roundedBorder)
                    Picker("Unit", selection: $vm.areaUnit) {
                        Text("sq ft").tag("sqft")
                        Text("sq m").tag("sqm")
                        Text("sq yd").tag("sqyd")
                        Text("acre").tag("acre")
                        Text("marla").tag("marla")
                        Text("kanal").tag("kanal")
                    }
                    Button("Convert") {
                        Task { await vm.loadAll() }
                    }
                    .font(KeystoneFonts.labelMd)
                }
                if let area = vm.areaResult {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 110), spacing: 8)], spacing: 8) {
                        ForEach(area.conversions.keys.sorted(), id: \.self) { unit in
                            VStack(alignment: .leading, spacing: 2) {
                                Text(unit.uppercased())
                                    .font(KeystoneFonts.labelSm)
                                    .foregroundColor(palette.onSurfaceVariant)
                                Text(String(format: "%.2f", area.conversions[unit] ?? 0))
                                    .font(KeystoneFonts.monoMd)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(KeystoneSpacing.gutterSm)
                            .background(palette.surfaceLow)
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))
                        }
                    }
                }
            }
            .padding(KeystoneSpacing.gutterMd)
            .background(palette.surfaceLowest)
            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))

            if let trends = vm.trends {
                VStack(alignment: .leading, spacing: KeystoneSpacing.gutterSm) {
                    Text(strings.trendsTitle).font(KeystoneFonts.titleMd)
                    ForEach(trends.localities) { loc in
                        HStack {
                            VStack(alignment: .leading) {
                                Text("\(loc.locality), \(loc.city)").font(KeystoneFonts.labelLg)
                                Text("\(loc.mode.uppercased()) · \(loc.listingCount) listings")
                                    .font(KeystoneFonts.bodySm)
                                    .foregroundColor(palette.onSurfaceVariant)
                            }
                            Spacer()
                            Text("$\(Int(loc.avgPricePerSqFt))/sq ft")
                                .font(KeystoneFonts.monoMd)
                                .foregroundColor(palette.primary)
                        }
                        .padding(.vertical, 4)
                        Divider()
                    }
                }
                .padding(KeystoneSpacing.gutterMd)
                .background(palette.surfaceLowest)
                .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
                .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
            }
        }
        .task {
            await vm.loadAll()
        }
    }
}
