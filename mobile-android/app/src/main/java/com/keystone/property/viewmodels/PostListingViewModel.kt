package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.models.CreatePropertyPayload
import com.keystone.property.models.CreatePropertyResponse
import com.keystone.property.services.PropertyService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class PostListingUiState(
    val step: Int = 1,
    val title: String = "",
    val description: String = "",
    val mode: String = "sale",
    val propertyType: String = "apartment",
    val price: String = "650000",
    val areaSqFt: String = "1650",
    val bedrooms: Int = 3,
    val furnishing: String = "semi-furnished",
    val city: String = "Portland",
    val locality: String = "Laurelhurst",
    val addressLine: String = "",
    val reraApproved: Boolean = false,
    val reraId: String = "",
    val amenities: Set<String> = setOf("Lift", "Power Backup", "24x7 Security"),
    val submitting: Boolean = false,
    val result: CreatePropertyResponse? = null
)

class PostListingViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(PostListingUiState())
    val uiState: StateFlow<PostListingUiState> = _uiState.asStateFlow()

    fun update(transform: (PostListingUiState) -> PostListingUiState) {
        _uiState.update(transform)
    }

    fun toggleAmenity(amenity: String) {
        _uiState.update { state ->
            val next = state.amenities.toMutableSet()
            if (!next.add(amenity)) next.remove(amenity)
            state.copy(amenities = next)
        }
    }

    fun submit(onDone: (String, Boolean) -> Unit, onRefreshDiscovery: () -> Unit) {
        val state = _uiState.value
        if (state.title.isBlank() || state.addressLine.isBlank() || state.description.length < 15) {
            onDone("Enter title, street address, and at least 15 chars description", true)
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(submitting = true) }
            val payload = CreatePropertyPayload(
                title = state.title,
                description = state.description,
                mode = state.mode,
                propertyType = state.propertyType,
                price = state.price.toDoubleOrNull() ?: 650000.0,
                areaSqFt = state.areaSqFt.toDoubleOrNull() ?: 1650.0,
                bedrooms = state.bedrooms,
                furnishing = state.furnishing,
                city = state.city,
                locality = state.locality,
                addressLine = state.addressLine,
                reraApproved = state.reraApproved,
                reraId = state.reraId.ifBlank { null },
                amenities = state.amenities.toList(),
                photos = listOf("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80")
            )
            runCatching { PropertyService.createProperty(payload) }
                .onSuccess { res ->
                    _uiState.update { it.copy(submitting = false, result = res) }
                    onDone("Submitted! Score ${res.screening.qualityScore}/100", false)
                    onRefreshDiscovery()
                }
                .onFailure { err ->
                    _uiState.update { it.copy(submitting = false) }
                    onDone(err.message ?: "Submission failed", true)
                }
        }
    }

    fun reset() {
        _uiState.value = PostListingUiState()
    }
}
