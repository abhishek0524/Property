import SwiftUI

/// Interactive Architectural Market Map matching code.html & homes-in-portland-mobile.html
public struct ArchitecturalMapView: View {
    public let properties: [PropertyModel]
    public let selectedProperty: PropertyModel?
    public let strings: AppStrings
    public let palette: KeystoneColorScheme
    public let onSelectPin: (String) -> Void
    public let onOpenDetail: (String) -> Void

    public init(
        properties: [PropertyModel],
        selectedProperty: PropertyModel?,
        strings: AppStrings,
        palette: KeystoneColorScheme,
        onSelectPin: @escaping (String) -> Void,
        onOpenDetail: @escaping (String) -> Void
    ) {
        self.properties = properties
        self.selectedProperty = selectedProperty
        self.strings = strings
        self.palette = palette
        self.onSelectPin = onSelectPin
        self.onOpenDetail = onOpenDetail
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack {
                Label(strings.mapTitle, systemImage: "map.fill")
                    .font(KeystoneFonts.titleMd)
                    .foregroundColor(palette.onSurface)
                Spacer()
                Text("\(properties.count) \(strings.pinsVisible)")
                    .font(KeystoneFonts.labelMd)
                    .foregroundColor(palette.onSurfaceVariant)
                    .monospacedDigit()
            }
            .padding(KeystoneSpacing.gutterMd)
            .background(palette.surfaceLowest)
            .overlay(Rectangle().frame(height: 1).foregroundColor(palette.outlineVariant), alignment: .bottom)

            GeometryReader { geo in
                ZStack {
                    palette.surfaceVariant

                    // Architectural grid lines
                    Canvas { context, size in
                        let step: CGFloat = 44
                        var path = Path()
                        var x: CGFloat = 0
                        while x <= size.width {
                            path.move(to: CGPoint(x: x, y: 0))
                            path.addLine(to: CGPoint(x: x, y: size.height))
                            x += step
                        }
                        var y: CGFloat = 0
                        while y <= size.height {
                            path.move(to: CGPoint(x: 0, y: y))
                            path.addLine(to: CGPoint(x: size.width, y: y))
                            y += step
                        }
                        context.stroke(path, with: .color(palette.outlineVariant.opacity(0.45)), lineWidth: 1)
                    }

                    // River band
                    Rectangle()
                        .fill(palette.primaryContainer.opacity(0.2))
                        .frame(width: 56)
                        .rotationEffect(.degrees(12))

                    ForEach(Array(properties.prefix(12).enumerated()), id: \.element.id) { idx, prop in
                        let isRent = prop.mode == "rent" || prop.mode == "commercial_lease" || prop.mode == "pg"
                        let xRatio = CGFloat(prop.mapPosition.xPct > 0 ? prop.mapPosition.xPct : Double(20 + ((idx * 17) % 64))) / 100.0
                        let yRatio = CGFloat(prop.mapPosition.yPct > 0 ? prop.mapPosition.yPct : Double(18 + ((idx * 21) % 62))) / 100.0
                        let isSelected = selectedProperty?.id == prop.id

                        Button {
                            onSelectPin(prop.id)
                        } label: {
                            Text(KeystoneFormatters.formatPropertyPrice(prop.price, mode: prop.mode, currency: prop.currency, compact: true))
                                .font(KeystoneFonts.monoMd)
                                .foregroundColor(isRent ? palette.onSecondary : palette.onPrimary)
                                .padding(.horizontal, KeystoneSpacing.gutterSm)
                                .padding(.vertical, KeystoneSpacing.gutterXs)
                                .background(isRent ? palette.secondary : palette.primary)
                                .overlay(Capsule().stroke(palette.surfaceLowest, lineWidth: 1.5))
                                .clipShape(Capsule())
                                .scaleEffect(isSelected ? 1.12 : 1.0)
                        }
                        .buttonStyle(.plain)
                        .position(x: geo.size.width * xRatio, y: geo.size.height * yRatio)
                    }

                    VStack {
                        if let selected = selectedProperty {
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(selected.title)
                                        .font(KeystoneFonts.labelLg)
                                        .foregroundColor(palette.onSurface)
                                        .lineLimit(1)
                                    Text("\(KeystoneFormatters.formatPropertyPrice(selected.price, mode: selected.mode, currency: selected.currency)) · \(KeystoneFormatters.formatArea(selected.areaSqFt))")
                                        .font(KeystoneFonts.bodySm)
                                        .foregroundColor(palette.onSurfaceVariant)
                                }
                                Spacer()
                                Button(strings.viewDetails) {
                                    onOpenDetail(selected.id)
                                }
                                .font(KeystoneFonts.labelMd)
                                .foregroundColor(palette.onPrimary)
                                .padding(.horizontal, KeystoneSpacing.gutterSm)
                                .padding(.vertical, KeystoneSpacing.gutterXs + 2)
                                .background(palette.primary)
                                .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))
                            }
                            .padding(KeystoneSpacing.gutterSm)
                            .background(palette.surfaceLowest)
                            .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.md).stroke(palette.outlineVariant, lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                            .padding(KeystoneSpacing.gutterMd)
                        }

                        Spacer()

                        HStack {
                            HStack(spacing: KeystoneSpacing.gutterMd) {
                                Label {
                                    Text(strings.badgeSale).font(KeystoneFonts.labelMd).foregroundColor(palette.onSurface)
                                } icon: {
                                    Circle().fill(palette.primary).frame(width: 10, height: 10)
                                }
                                Label {
                                    Text(strings.badgeRent).font(KeystoneFonts.labelMd).foregroundColor(palette.onSurface)
                                } icon: {
                                    Circle().fill(palette.secondary).frame(width: 10, height: 10)
                                }
                            }
                            Spacer()
                            Text(strings.clickPinHint)
                                .font(KeystoneFonts.bodySm)
                                .foregroundColor(palette.onSurfaceVariant)
                        }
                        .padding(KeystoneSpacing.gutterSm)
                        .background(palette.surfaceLowest)
                        .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.md).stroke(palette.outlineVariant, lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                        .padding(KeystoneSpacing.gutterMd)
                    }
                }
            }
            .frame(minHeight: 420)
        }
        .overlay(RoundedRectangle(cornerRadius: KeystoneShapes.lg).stroke(palette.outlineVariant, lineWidth: 1))
        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
    }
}
