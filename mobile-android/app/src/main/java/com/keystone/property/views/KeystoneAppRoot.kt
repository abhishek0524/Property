package com.keystone.property.views

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddHome
import androidx.compose.material.icons.filled.ChatBubble
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Snackbar
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import com.keystone.property.components.AuthDialog
import com.keystone.property.components.MobileHeader
import com.keystone.property.components.PropertyDetailSheet
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.KeystoneTheme
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.AdminViewModel
import com.keystone.property.viewmodels.AppShellViewModel
import com.keystone.property.viewmodels.DashboardViewModel
import com.keystone.property.viewmodels.DiscoveryViewModel
import com.keystone.property.viewmodels.InsightsViewModel
import com.keystone.property.viewmodels.MobileTab
import com.keystone.property.viewmodels.PostListingViewModel
import com.keystone.property.viewmodels.PropertyDetailViewModel

@Composable
fun KeystoneAppRoot(
    shellVm: AppShellViewModel = viewModel(),
    discoveryVm: DiscoveryViewModel = viewModel(),
    detailVm: PropertyDetailViewModel = viewModel(),
    postVm: PostListingViewModel = viewModel(),
    dashboardVm: DashboardViewModel = viewModel(),
    insightsVm: InsightsViewModel = viewModel(),
    adminVm: AdminViewModel = viewModel()
) {
    val shellState by shellVm.uiState.collectAsState()
    val discState by discoveryVm.uiState.collectAsState()

    KeystoneTheme(darkTheme = shellState.isDarkMode) {
        val palette = LocalKeystoneColors.current
        val strings = shellState.strings

        Scaffold(
            containerColor = palette.surface,
            topBar = {
                MobileHeader(
                    strings = strings,
                    language = shellState.language,
                    isDarkMode = shellState.isDarkMode,
                    activeRole = shellState.activeRole,
                    onSelectRole = shellVm::switchRole,
                    onToggleLanguage = shellVm::toggleLanguage,
                    onToggleDarkMode = shellVm::toggleDarkMode
                )
            },
            bottomBar = {
                Column {
                    HorizontalDivider(color = palette.outlineVariant)
                    NavigationBar(containerColor = palette.surfaceLowest) {
                        NavigationBarItem(
                            selected = shellState.selectedTab == MobileTab.EXPLORE,
                            onClick = { shellVm.selectTab(MobileTab.EXPLORE) },
                            icon = { Icon(Icons.Default.Explore, contentDescription = null) },
                            label = { Text(strings.tabExplore, style = KeystoneTypography.labelSm) }
                        )
                        NavigationBarItem(
                            selected = shellState.selectedTab == MobileTab.SAVED,
                            onClick = { shellVm.selectTab(MobileTab.SAVED) },
                            icon = { Icon(Icons.Default.Favorite, contentDescription = null) },
                            label = { Text(strings.tabSaved, style = KeystoneTypography.labelSm) }
                        )
                        NavigationBarItem(
                            selected = shellState.selectedTab == MobileTab.POST,
                            onClick = { shellVm.selectTab(MobileTab.POST) },
                            icon = { Icon(Icons.Default.AddHome, contentDescription = null) },
                            label = { Text(strings.tabPost, style = KeystoneTypography.labelSm) }
                        )
                        NavigationBarItem(
                            selected = shellState.selectedTab == MobileTab.MESSAGES,
                            onClick = { shellVm.selectTab(MobileTab.MESSAGES) },
                            icon = { Icon(Icons.Default.ChatBubble, contentDescription = null) },
                            label = { Text(strings.tabMessages, style = KeystoneTypography.labelSm) }
                        )
                        NavigationBarItem(
                            selected = shellState.selectedTab == MobileTab.PROFILE,
                            onClick = { shellVm.selectTab(MobileTab.PROFILE) },
                            icon = { Icon(Icons.Default.Person, contentDescription = null) },
                            label = { Text(strings.tabProfile, style = KeystoneTypography.labelSm) }
                        )
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .background(palette.surface)
            ) {
                when (shellState.selectedTab) {
                    MobileTab.EXPLORE -> DiscoveryScreen(
                        discoveryVm = discoveryVm,
                        strings = strings,
                        isAuthenticated = shellState.currentUser != null,
                        onToast = { shellVm.showToast(it) }
                    )
                    MobileTab.SAVED -> SavedHomesScreen(
                        currentUser = shellState.currentUser,
                        strings = strings,
                        discoveryVm = discoveryVm,
                        dashboardVm = dashboardVm,
                        onToast = { shellVm.showToast(it) }
                    )
                    MobileTab.POST -> PostPropertyScreen(
                        currentUser = shellState.currentUser,
                        strings = strings,
                        postVm = postVm,
                        onRequireAuth = { shellVm.setAuthDialogOpen(true) },
                        onToast = shellVm::showToast,
                        onRefreshDiscovery = discoveryVm::loadListings
                    )
                    MobileTab.MESSAGES -> ActivityMessagesScreen(
                        currentUser = shellState.currentUser,
                        strings = strings,
                        dashboardVm = dashboardVm,
                        insightsVm = insightsVm,
                        onRequireAuth = { shellVm.setAuthDialogOpen(true) }
                    )
                    MobileTab.PROFILE -> ProfileAndAdminScreen(
                        currentUser = shellState.currentUser,
                        strings = strings,
                        dashboardVm = dashboardVm,
                        discoveryVm = discoveryVm,
                        adminVm = adminVm,
                        onRequireAuth = { shellVm.setAuthDialogOpen(true) },
                        onLogout = shellVm::logout,
                        onToast = shellVm::showToast
                    )
                }

                shellState.toastMessage?.let { toast ->
                    Snackbar(
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .fillMaxWidth()
                            .padding(KeystoneSpacing.gutterMd),
                        containerColor = if (shellState.toastIsError) palette.error else palette.inverseSurface,
                        contentColor = if (shellState.toastIsError) palette.onError else palette.inverseOnSurface
                    ) {
                        Text(toast, style = KeystoneTypography.labelMd)
                    }
                }
            }
        }

        if (shellState.authDialogOpen) {
            AuthDialog(
                loading = shellState.authLoading,
                error = shellState.authError,
                strings = strings,
                onDismiss = { shellVm.setAuthDialogOpen(false) },
                onLogin = shellVm::login,
                onRegister = shellVm::register
            )
        }

        discState.activePropertyId?.let { propId ->
            PropertyDetailSheet(
                propertyId = propId,
                currentUser = shellState.currentUser,
                strings = strings,
                detailVm = detailVm,
                onToggleFavorite = { id ->
                    discoveryVm.toggleFavorite(id, shellState.currentUser != null) { msg ->
                        shellVm.showToast(msg)
                    }
                },
                onToast = shellVm::showToast,
                onDismiss = { discoveryVm.openPropertyDetail(null) }
            )
        }
    }
}
