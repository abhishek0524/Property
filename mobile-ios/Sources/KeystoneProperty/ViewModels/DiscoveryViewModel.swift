import Combine
import Foundation

@MainActor
public final class DiscoveryViewModel: ObservableObject {
    @Published public var filters = DiscoveryFilterState()
    @Published public var activeChip: QuickChipFilter = .all
    @Published public var properties: [PropertyModel] = []
    @Published public var totalCount = 0
    @Published public var loading = false
    @Published public var error: String?
    @Published public var showMap = false
    @Published public var moreFiltersPresented = false
    @Published public var selectedPinPropertyId: String?
    @Published public var activePropertyId: String?

    @Published public var localSavedIds: Set<String> = {
        let saved = UserDefaults.standard.stringArray(forKey: "keystone_ios_guest_favs") ?? []
        return Set(saved)
    }()

    public var displayedProperties: [PropertyModel] {
        properties.map { prop in
            var copy = prop
            if TokenStorage.getAccessToken() == nil {
                copy.isFavorite = localSavedIds.contains(prop.id)
            }
            return copy
        }
    }

    public var selectedPinProperty: PropertyModel? {
        displayedProperties.first { $0.id == selectedPinPropertyId }
    }

    public init() {}

    public func loadListings() async {
        loading = true
        error = nil
        defer { loading = false }
        do {
            let res = try await PropertyService.searchProperties(filters: filters)
            properties = res.items
            totalCount = res.total
        } catch {
            self.error = error.localizedDescription
        }
    }

    public func applyChip(_ chip: QuickChipFilter) {
        activeChip = chip
        filters.mode = switch chip {
        case .sale: "sale"
        case .rent: "rent"
        case .newLaunch: "new_launch"
        case .commercial: "commercial_buy"
        case .pg: "pg"
        default: "all"
        }
        filters.propertyType = (chip == .plots) ? "plot" : "all"
        filters.listerRole = (chip == .owner) ? "owner" : "all"
        filters.verifiedOnly = (chip == .verified)
        filters.reraOnly = (chip == .rera)
        Task { await loadListings() }
    }

    public func resetFilters() {
        activeChip = .all
        filters = DiscoveryFilterState()
        selectedPinPropertyId = nil
        Task { await loadListings() }
    }

    public func toggleFavorite(propertyId: String, isAuthenticated: Bool, onToast: (String) -> Void) async {
        if !isAuthenticated {
            if localSavedIds.contains(propertyId) {
                localSavedIds.remove(propertyId)
                onToast("Removed from saved homes")
            } else {
                localSavedIds.insert(propertyId)
                onToast("Saved locally — sign in to sync across web & mobile")
            }
            UserDefaults.standard.set(Array(localSavedIds), forKey: "keystone_ios_guest_favs")
            return
        }

        do {
            let res = try await PropertyService.toggleFavorite(propertyId: propertyId)
            if let idx = properties.firstIndex(where: { $0.id == propertyId }) {
                properties[idx].isFavorite = res.isFavorite
            }
            onToast(res.isFavorite ? "Saved to your Keystone account" : "Removed from saved homes")
        } catch {
            onToast("Could not update favorite")
        }
    }
}
