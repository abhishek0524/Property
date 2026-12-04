package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.models.EmiResultModel
import com.keystone.property.models.PropertyModel
import com.keystone.property.models.UserModel
import com.keystone.property.models.ValuationEstimateModel
import com.keystone.property.services.InsightsService
import com.keystone.property.services.PropertyService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class PropertyDetailUiState(
    val property: PropertyModel? = null,
    val valuation: ValuationEstimateModel? = null,
    val emi: EmiResultModel? = null,
    val revealedPhone: String? = null,
    val loading: Boolean = false,
    val contactName: String = "",
    val contactPhone: String = "",
    val contactEmail: String = "",
    val inquiryMessage: String = "I would like full architectural specs and availability details.",
    val tourDate: String = "2026-12-10",
    val tourSlot: String = "11:00 AM",
    val tourMode: String = "in_person",
    val submitting: Boolean = false
)

class PropertyDetailViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(PropertyDetailUiState())
    val uiState: StateFlow<PropertyDetailUiState> = _uiState.asStateFlow()

    fun load(propertyId: String, user: UserModel?) {
        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    loading = true,
                    revealedPhone = null,
                    contactName = user?.name ?: it.contactName,
                    contactPhone = user?.phone ?: it.contactPhone,
                    contactEmail = user?.email ?: it.contactEmail
                )
            }
            runCatching { PropertyService.getProperty(propertyId) }
                .onSuccess { prop ->
                    _uiState.update { it.copy(property = prop, loading = false) }
                    val isRent = prop.mode == "rent" || prop.mode == "commercial_lease" || prop.mode == "pg"
                    val valuation = runCatching {
                        InsightsService.estimateValuation(
                            city = prop.city,
                            locality = prop.locality,
                            mode = if (isRent) "rent" else "sale",
                            propertyType = prop.propertyType,
                            areaSqFt = prop.areaSqFt,
                            bedrooms = prop.bedrooms,
                            furnishing = prop.furnishing,
                            constructionStatus = prop.constructionStatus,
                            reraApproved = prop.reraApproved,
                            amenitiesCount = prop.amenities.size
                        )
                    }.getOrNull()
                    val emi = if (!isRent) {
                        runCatching {
                            InsightsService.calculateEmi(
                                principal = prop.price * 0.8,
                                annualInterestRate = 6.5,
                                tenureYears = 30,
                                propertyValue = prop.price
                            )
                        }.getOrNull()
                    } else null
                    _uiState.update { it.copy(valuation = valuation, emi = emi) }
                }
                .onFailure {
                    _uiState.update { it.copy(loading = false) }
                }
        }
    }

    fun updateField(transform: (PropertyDetailUiState) -> PropertyDetailUiState) {
        _uiState.update(transform)
    }

    fun revealPhone(onToast: (String) -> Unit) {
        val id = _uiState.value.property?.id ?: return
        viewModelScope.launch {
            runCatching { PropertyService.revealPhone(id) }
                .onSuccess { res -> _uiState.update { it.copy(revealedPhone = res.listerPhone) } }
                .onFailure { onToast("Sign in to view verified phone number") }
        }
    }

    fun sendInquiry(onToast: (String, Boolean) -> Unit) {
        val state = _uiState.value
        val id = state.property?.id ?: return
        if (state.contactName.isBlank() || state.contactPhone.isBlank() || state.contactEmail.isBlank()) {
            onToast("Please fill name, phone, and email", true)
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(submitting = true) }
            runCatching {
                PropertyService.submitInquiry(id, state.contactName, state.contactPhone, state.contactEmail, state.inquiryMessage)
            }.onSuccess {
                _uiState.update { it.copy(submitting = false) }
                onToast("Inquiry sent to lister", false)
            }.onFailure { err ->
                _uiState.update { it.copy(submitting = false) }
                onToast(err.message ?: "Failed to send inquiry", true)
            }
        }
    }

    fun scheduleTour(onToast: (String, Boolean) -> Unit) {
        val state = _uiState.value
        val id = state.property?.id ?: return
        if (state.contactName.isBlank() || state.contactPhone.isBlank()) {
            onToast("Please fill name and phone", true)
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(submitting = true) }
            runCatching {
                PropertyService.scheduleTour(id, state.contactName, state.contactPhone, state.tourDate, state.tourSlot, state.tourMode)
            }.onSuccess {
                _uiState.update { it.copy(submitting = false) }
                onToast("Tour requested for ${state.tourDate}", false)
            }.onFailure { err ->
                _uiState.update { it.copy(submitting = false) }
                onToast(err.message ?: "Failed to schedule tour", true)
            }
        }
    }
}
