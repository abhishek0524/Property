import SwiftUI

/// Mirrors card-interactive in homes-in-portland-mobile.html
public struct PropertyCardView: View {
    public let property: PropertyModel
    public let strings: AppStrings
    public let palette: KeystoneColorScheme
    public let onToggleFavorite: () -> Void
    public let onTap: () -> Void

    public init(
        property: PropertyModel,
        strings: AppStrings,
        palette: KeystoneColorScheme,
        onToggleFavorite: @escaping () -> Void,
        onTap: @escaping () -> Void
    ) {
        self.property = property
        self.strings = strings
        self.palette = palette
        self.onToggleFavorite = onToggleFavorite
        self.onTap = onTap
    }

    private var isRentMode: Bool {
        property.mode == "rent" || property.mode == "commercial_lease" || property.mode == "pg"
    }

    private var modeLabel: String {
        switch property.mode {
        case "sale": return strings.badgeSale
        case "rent": return strings.badgeRent
        case "new_launch": return strings.badgeNewLaunch
        case "commercial_buy": return strings.badgeCommercialBuy
        case "commercial_lease": return strings.badgeCommercialLease
        case "pg": return strings.badgePg
        default: return property.mode
        }
    }

    private var listerLabel: String {
        switch property.listerRole {
        case "owner": return strings.badgeDirectOwner
        case "builder": return strings.badgeBuilderProject
        default: return strings.badgeVerifiedAgent
        }
    }

    private var specsLine: String {
        var parts: [String] = []
        if property.bedrooms > 0 { parts.append("\(property.bedrooms) bd") }
        if property.bathrooms > 0 { parts.append("\(property.bathrooms) ba") }
        parts.append(KeystoneFormatters.formatArea(property.areaSqFt))
        return parts.joined(separator: " · ")
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .top) {
                AsyncImage(url: URL(string: property.photos.first ?? "")) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .scaledToFill()
                    default:
                        Rectangle()
                            .fill(palette.surfaceContainer)
                            .overlay(
                                Image(systemName: "photo")
                                    .font(.system(size: 28))
                                    .foregroundColor(palette.outline)
                            )
                    }
                }
                .frame(height: 176)
                .clipped()

                HStack {
                    HStack(spacing: KeystoneSpacing.gutterXs) {
                        Text(modeLabel)
                            .font(KeystoneFonts.labelSm)
                            .foregroundColor(isRentMode ? palette.onSecondary : palette.onPrimary)
                            .padding(.horizontal, KeystoneSpacing.gutterSm)
                            .padding(.vertical, KeystoneSpacing.gutterXs)
                            .background(isRentMode ? palette.secondary : palette.primary)
                            .clipShape(Capsule())

                        if property.reraApproved {
                            Text(strings.badgeRera)
                                .font(KeystoneFonts.labelSm)
                                .foregroundColor(palette.onSuccess)
                                .padding(.horizontal, KeystoneSpacing.gutterSm)
                                .padding(.vertical, KeystoneSpacing.gutterXs)
                                .background(palette.success)
                                .clipShape(Capsule())
                        }
                    }

                    Spacer()

                    Button(action: onToggleFavorite) {
                        Image(systemName: property.isFavorite ? "heart.fill" : "heart")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundColor(property.isFavorite ? palette.secondary : palette.onSurface)
                            .frame(width: 36, height: 36)
                            .background(palette.surfaceLowest)
                            .overlay(Circle().stroke(palette.outlineVariant, lineWidth: 1))
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                }
                .padding(KeystoneSpacing.gutterSm)
            }

            VStack(alignment: .leading, spacing: KeystoneSpacing.gutterXs) {
                HStack(alignment: .firstTextBaseline) {
                    Text(KeystoneFormatters.formatPropertyPrice(property.price, mode: property.mode, currency: property.currency))
                        .font(KeystoneFonts.titleLg)
                        .foregroundColor(palette.onSurface)
                        .monospacedDigit()
                    Spacer()
                    Text(listerLabel)
                        .font(KeystoneFonts.labelMd)
                        .foregroundColor(property.listerRole == "owner" ? palette.secondary : palette.primary)
                }

                Text(property.title)
                    .font(KeystoneFonts.bodyMd)
                    .foregroundColor(palette.onSurface)
                    .lineLimit(1)

                Text(specsLine)
                    .font(KeystoneFonts.bodySm)
                    .foregroundColor(palette.onSurfaceVariant)
                    .monospacedDigit()

                Divider()
                    .background(palette.outlineVariant)
                    .padding(.top, KeystoneSpacing.gutterXs)

                HStack {
                    Text(property.badgeNote ?? "\(property.locality), \(property.city)")
                        .font(KeystoneFonts.bodySm)
                        .foregroundColor(palette.onSurfaceVariant)
                        .lineLimit(1)
                    Spacer()
                    Text(strings.viewDetails)
                        .font(KeystoneFonts.labelMd)
                        .foregroundColor(palette.primary)
                }
            }
            .padding(KeystoneSpacing.gutterMd)
        }
        .background(palette.surfaceLowest)
        .overlay(
            RoundedRectangle(cornerRadius: KeystoneShapes.lg)
                .stroke(palette.outlineVariant, lineWidth: 1)
        )
        .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.lg))
        .contentShape(Rectangle())
        .onTapGesture(perform: onTap)
    }
}
