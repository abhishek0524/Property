package com.keystone.property.views

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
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
import com.keystone.property.viewmodels.DashboardViewModel
import com.keystone.property.viewmodels.DiscoveryViewModel

@Composable
fun SavedHomesScreen(
    currentUser: UserModel?,
    strings: AppStrings,
    discoveryVm: DiscoveryViewModel,
    dashboardVm: DashboardViewModel,
    onToast: (String) -> Unit
) {
    val palette = LocalKeystoneColors.current
    val dashState by dashboardVm.uiState.collectAsState()
    val discState by discoveryVm.uiState.collectAsState()

    LaunchedEffect(currentUser?.id) {
        dashboardVm.load(currentUser)
    }

    val items = if (currentUser != null) dashState.savedHomes else discState.displayedProperties.filter { it.isFavorite }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(KeystoneSpacing.gutterMd),
        verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(strings.tabSaved, style = KeystoneTypography.headlineLgMobile, color = palette.onSurface)
                Text("${items.size}", style = KeystoneTypography.monoMd, color = palette.primary)
            }
        }

        if (items.isEmpty()) {
            item {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.lg)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                        .padding(KeystoneSpacing.gutterXl),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
                ) {
                    Text("No saved properties yet", style = KeystoneTypography.titleMd)
                    Text(
                        "Tap the heart icon on any listing to sync saved homes across Web, iOS, and Android.",
                        style = KeystoneTypography.bodySm,
                        color = palette.onSurfaceVariant
                    )
                }
            }
        } else {
            items(items, key = { it.id }) { prop ->
                PropertyCard(
                    property = prop,
                    strings = strings,
                    onToggleFavorite = {
                        discoveryVm.toggleFavorite(prop.id, currentUser != null) { msg ->
                            onToast(msg)
                            dashboardVm.load(currentUser)
                        }
                    },
                    onClick = { discoveryVm.openPropertyDetail(prop.id) }
                )
            }
        }
    }
}
