package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.languages.AppLanguage
import com.keystone.property.models.UserModel
import com.keystone.property.services.AuthService
import com.keystone.property.services.TokenStorage
import com.keystone.property.strings.AppStrings
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class MobileTab { EXPLORE, SAVED, POST, MESSAGES, PROFILE }
enum class ActiveRoleTab { CONSUMER, OWNER, AGENT, ADMIN }

data class AppShellUiState(
    val selectedTab: MobileTab = MobileTab.EXPLORE,
    val language: AppLanguage = AppLanguage.fromCode(TokenStorage.getLanguageCode()),
    val isDarkMode: Boolean = TokenStorage.isDarkMode(),
    val activeRole: ActiveRoleTab = ActiveRoleTab.CONSUMER,
    val currentUser: UserModel? = null,
    val authDialogOpen: Boolean = false,
    val authLoading: Boolean = false,
    val authError: String? = null,
    val toastMessage: String? = null,
    val toastIsError: Boolean = false
) {
    val strings: AppStrings get() = AppStrings.forLanguage(language)
}

class AppShellViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(AppShellUiState())
    val uiState: StateFlow<AppShellUiState> = _uiState.asStateFlow()

    init {
        restoreSession()
    }

    fun selectTab(tab: MobileTab) {
        _uiState.update { it.copy(selectedTab = tab) }
    }

    fun toggleLanguage() {
        val next = if (_uiState.value.language == AppLanguage.EN) AppLanguage.HI else AppLanguage.EN
        TokenStorage.setLanguageCode(next.code)
        _uiState.update { it.copy(language = next) }
    }

    fun toggleDarkMode() {
        val next = !_uiState.value.isDarkMode
        TokenStorage.setDarkMode(next)
        _uiState.update { it.copy(isDarkMode = next) }
    }

    fun switchRole(role: ActiveRoleTab) {
        _uiState.update {
            it.copy(
                activeRole = role,
                selectedTab = if (role == ActiveRoleTab.ADMIN) MobileTab.PROFILE else it.selectedTab
            )
        }
    }

    fun setAuthDialogOpen(open: Boolean) {
        _uiState.update { it.copy(authDialogOpen = open, authError = null) }
    }

    fun showToast(message: String, isError: Boolean = false) {
        _uiState.update { it.copy(toastMessage = message, toastIsError = isError) }
        viewModelScope.launch {
            delay(3200)
            _uiState.update { state ->
                if (state.toastMessage == message) state.copy(toastMessage = null) else state
            }
        }
    }

    private fun restoreSession() {
        if (TokenStorage.getAccessToken() == null) return
        viewModelScope.launch {
            runCatching { AuthService.getMe() }
                .onSuccess { user ->
                    _uiState.update { it.copy(currentUser = user, activeRole = mapRole(user.role)) }
                }
                .onFailure { AuthService.logout() }
        }
    }

    fun login(email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null) }
            runCatching { AuthService.login(email, password) }
                .onSuccess { res ->
                    _uiState.update {
                        it.copy(
                            authLoading = false,
                            currentUser = res.user,
                            activeRole = mapRole(res.user.role),
                            authDialogOpen = false
                        )
                    }
                    showToast("Signed in as ${res.user.name} (${res.user.role})")
                    AuthService.registerDevice("fcm_android_${res.user.id}", _uiState.value.language)
                }
                .onFailure { err ->
                    _uiState.update { it.copy(authLoading = false, authError = err.message ?: "Login failed") }
                }
        }
    }

    fun register(name: String, email: String, phone: String, password: String, role: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null) }
            runCatching { AuthService.register(name, email, phone, password, role) }
                .onSuccess { res ->
                    _uiState.update {
                        it.copy(
                            authLoading = false,
                            currentUser = res.user,
                            activeRole = mapRole(res.user.role),
                            authDialogOpen = false
                        )
                    }
                    showToast("Welcome to Keystone, ${res.user.name}")
                }
                .onFailure { err ->
                    _uiState.update { it.copy(authLoading = false, authError = err.message ?: "Registration failed") }
                }
        }
    }

    fun logout() {
        AuthService.logout()
        _uiState.update {
            it.copy(currentUser = null, activeRole = ActiveRoleTab.CONSUMER)
        }
        showToast("Signed out of Keystone")
    }

    private fun mapRole(role: String): ActiveRoleTab = when (role) {
        "admin" -> ActiveRoleTab.ADMIN
        "agent", "builder" -> ActiveRoleTab.AGENT
        "owner" -> ActiveRoleTab.OWNER
        else -> ActiveRoleTab.CONSUMER
    }
}
