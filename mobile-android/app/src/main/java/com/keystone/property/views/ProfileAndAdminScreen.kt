package com.keystone.property.views

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.keystone.property.components.PropertyCard
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.models.UserModel
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.AdminViewModel
import com.keystone.property.viewmodels.DashboardViewModel
import com.keystone.property.viewmodels.DiscoveryViewModel

@Composable
fun ProfileAndAdminScreen(
    currentUser: UserModel?,
    strings: AppStrings,
    dashboardVm: DashboardViewModel,
    discoveryVm: DiscoveryViewModel,
    adminVm: AdminViewModel,
    onRequireAuth: () -> Unit,
    onLogout: () -> Unit,
    onToast: (String, Boolean) -> Unit
) {
    val palette = LocalKeystoneColors.current
    val dashState by dashboardVm.uiState.collectAsState()

    LaunchedEffect(currentUser?.id) {
        dashboardVm.load(currentUser)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(KeystoneSpacing.gutterMd),
        verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
    ) {
        if (currentUser != null) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(KeystoneShapes.lg)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                    .padding(KeystoneSpacing.gutterMd),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(currentUser.name, style = KeystoneTypography.headlineMd, color = palette.onSurface)
                    Text("${currentUser.email} · ${currentUser.role.uppercase()}", style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                }
                TextButton(onClick = onLogout) {
                    Text(strings.signOut, color = palette.error, style = KeystoneTypography.labelMd)
                }
            }

            if (currentUser.role == "admin") {
                AdminConsoleScreen(strings = strings, adminVm = adminVm, onToast = onToast)
            } else if (dashState.myListings.isNotEmpty()) {
                Text("My Listings (${dashState.myListings.size})", style = KeystoneTypography.titleLg)
                dashState.myListings.forEach { prop ->
                    PropertyCard(
                        property = prop,
                        strings = strings,
                        onToggleFavorite = {},
                        onClick = { discoveryVm.openPropertyDetail(prop.id) }
                    )
                }
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(KeystoneShapes.lg)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                    .padding(KeystoneSpacing.gutterXl),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
            ) {
                Text("Sign in to Keystone", style = KeystoneTypography.headlineSm)
                Text(
                    "Sync saved homes across Web, iOS, and Android, post listings, or access the Admin Moderation Console.",
                    style = KeystoneTypography.bodySm,
                    color = palette.onSurfaceVariant
                )
                Button(
                    onClick = onRequireAuth,
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                ) {
                    Text(strings.signIn)
                }
            }
        }
    }
}
