package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.models.InquiryModel
import com.keystone.property.models.PropertyModel
import com.keystone.property.models.TourModel
import com.keystone.property.models.UserModel
import com.keystone.property.services.PropertyService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class DashboardUiState(
    val savedHomes: List<PropertyModel> = emptyList(),
    val myListings: List<PropertyModel> = emptyList(),
    val inquiries: List<InquiryModel> = emptyList(),
    val tours: List<TourModel> = emptyList(),
    val loading: Boolean = false
)

class DashboardViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(DashboardUiState())
    val uiState: StateFlow<DashboardUiState> = _uiState.asStateFlow()

    fun load(user: UserModel?) {
        if (user == null) {
            _uiState.value = DashboardUiState()
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true) }
            val isLister = user.role in listOf("owner", "agent", "builder", "admin")
            val favs = runCatching { PropertyService.getFavorites().items }.getOrDefault(emptyList())
            val listings = if (isLister) runCatching { PropertyService.getMyListings() }.getOrDefault(emptyList()) else emptyList()
            val inquiries = runCatching { PropertyService.getInquiries(if (isLister) "received" else "sent") }.getOrDefault(emptyList())
            val tours = runCatching { PropertyService.getTours(if (isLister) "received" else "requested") }.getOrDefault(emptyList())
            _uiState.value = DashboardUiState(favs, listings, inquiries, tours, loading = false)
        }
    }
}
