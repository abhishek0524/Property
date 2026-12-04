package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.models.DiscoveryFilterState
import com.keystone.property.models.PropertyModel
import com.keystone.property.models.QuickChipFilter
import com.keystone.property.services.PropertyService
import com.keystone.property.services.TokenStorage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class DiscoveryUiState(
    val filters: DiscoveryFilterState = DiscoveryFilterState(),
    val activeChip: QuickChipFilter = QuickChipFilter.ALL,
    val properties: List<PropertyModel> = emptyList(),
    val totalCount: Int = 0,
    val loading: Boolean = false,
    val error: String? = null,
    val showMap: Boolean = false,
    val moreFiltersOpen: Boolean = false,
    val selectedPinPropertyId: String? = null,
    val activePropertyId: String? = null,
    val guestFavoriteIds: Set<String> = TokenStorage.getGuestFavorites()
) {
    val displayedProperties: List<PropertyModel>
        get() = properties.map { prop ->
            if (TokenStorage.getAccessToken() == null) {
                prop.copy(isFavorite = guestFavoriteIds.contains(prop.id))
            } else {
                prop
            }
        }

    val selectedPinProperty: PropertyModel?
        get() = displayedProperties.firstOrNull { it.id == selectedPinPropertyId }
}

class DiscoveryViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(DiscoveryUiState())
    val uiState: StateFlow<DiscoveryUiState> = _uiState.asStateFlow()

    init {
        loadListings()
    }

    fun loadListings() {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            runCatching { PropertyService.searchProperties(_uiState.value.filters) }
                .onSuccess { (items, total) ->
                    _uiState.update { it.copy(properties = items, totalCount = total, loading = false) }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message ?: "Failed to load listings") }
                }
        }
    }

    fun updateSearchQuery(query: String) {
        _uiState.update { it.copy(filters = it.filters.copy(q = query)) }
    }

    fun applyChip(chip: QuickChipFilter) {
        val mode = when (chip) {
            QuickChipFilter.SALE -> "sale"
            QuickChipFilter.RENT -> "rent"
            QuickChipFilter.NEW_LAUNCH -> "new_launch"
            QuickChipFilter.COMMERCIAL -> "commercial_buy"
            QuickChipFilter.PG -> "pg"
            else -> "all"
        }
        val propertyType = if (chip == QuickChipFilter.PLOTS) "plot" else "all"
        val listerRole = if (chip == QuickChipFilter.OWNER) "owner" else "all"
        _uiState.update {
            it.copy(
                activeChip = chip,
                filters = it.filters.copy(
                    mode = mode,
                    propertyType = propertyType,
                    listerRole = listerRole,
                    verifiedOnly = chip == QuickChipFilter.VERIFIED,
                    reraOnly = chip == QuickChipFilter.RERA
                )
            )
        }
        loadListings()
    }

    fun updateFilters(transform: (DiscoveryFilterState) -> DiscoveryFilterState) {
        _uiState.update { it.copy(filters = transform(it.filters)) }
    }

    fun resetFilters() {
        _uiState.update {
            it.copy(
                activeChip = QuickChipFilter.ALL,
                filters = DiscoveryFilterState(),
                selectedPinPropertyId = null
            )
        }
        loadListings()
    }

    fun toggleMap() {
        _uiState.update { it.copy(showMap = !it.showMap) }
    }

    fun setMoreFiltersOpen(open: Boolean) {
        _uiState.update { it.copy(moreFiltersOpen = open) }
    }

    fun selectPin(id: String?) {
        _uiState.update { it.copy(selectedPinPropertyId = id) }
    }

    fun openPropertyDetail(id: String?) {
        _uiState.update { it.copy(activePropertyId = id) }
    }

    fun toggleFavorite(propertyId: String, isAuthenticated: Boolean, onToast: (String) -> Unit) {
        if (!isAuthenticated) {
            val current = _uiState.value.guestFavoriteIds.toMutableSet()
            val added = if (current.contains(propertyId)) {
                current.remove(propertyId)
                false
            } else {
                current.add(propertyId)
                true
            }
            TokenStorage.setGuestFavorites(current)
            _uiState.update { it.copy(guestFavoriteIds = current) }
            onToast(if (added) "Saved locally — sign in to sync across web & mobile" else "Removed from saved homes")
            return
        }

        viewModelScope.launch {
            runCatching { PropertyService.toggleFavorite(propertyId) }
                .onSuccess { res ->
                    _uiState.update { state ->
                        state.copy(
                            properties = state.properties.map {
                                if (it.id == propertyId) it.copy(isFavorite = res.isFavorite) else it
                            }
                        )
                    }
                    onToast(if (res.isFavorite) "Saved to your Keystone account" else "Removed from saved homes")
                }
                .onFailure { onToast("Could not update favorite") }
        }
    }
}
