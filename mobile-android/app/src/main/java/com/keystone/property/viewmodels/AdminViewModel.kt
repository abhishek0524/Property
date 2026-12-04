package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.models.AdminKpisModel
import com.keystone.property.models.AuditLogModel
import com.keystone.property.models.PropertyModel
import com.keystone.property.models.UserModel
import com.keystone.property.services.AdminService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class AdminUiState(
    val kpis: AdminKpisModel? = null,
    val properties: List<PropertyModel> = emptyList(),
    val users: List<UserModel> = emptyList(),
    val auditLogs: List<AuditLogModel> = emptyList(),
    val loading: Boolean = false
)

class AdminViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(AdminUiState())
    val uiState: StateFlow<AdminUiState> = _uiState.asStateFlow()

    fun loadAll() {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true) }
            val kpis = runCatching { AdminService.getOverview() }.getOrNull()
            val props = runCatching { AdminService.getProperties("all") }.getOrDefault(emptyList())
            val users = runCatching { AdminService.getUsers() }.getOrDefault(emptyList())
            val logs = runCatching { AdminService.getAuditLogs() }.getOrDefault(emptyList())
            _uiState.value = AdminUiState(kpis, props, users, logs, loading = false)
        }
    }

    fun moderateProperty(id: String, status: String, isVerified: Boolean? = null, isFeatured: Boolean? = null, onToast: (String, Boolean) -> Unit) {
        viewModelScope.launch {
            runCatching { AdminService.moderateProperty(id, status, isVerified, isFeatured) }
                .onSuccess {
                    onToast("Listing updated ($status)", false)
                    loadAll()
                }
                .onFailure { err -> onToast(err.message ?: "Moderation failed", true) }
        }
    }

    fun toggleUserVerify(id: String, isVerified: Boolean, onToast: (String, Boolean) -> Unit) {
        viewModelScope.launch {
            runCatching { AdminService.verifyUser(id, isVerified) }
                .onSuccess {
                    onToast("User verification updated", false)
                    loadAll()
                }
                .onFailure { err -> onToast(err.message ?: "Update failed", true) }
        }
    }
}
