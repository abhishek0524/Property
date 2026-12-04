package com.keystone.property.views

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.FormatListBulleted
import androidx.compose.material.icons.filled.Map
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.keystone.property.components.ArchitecturalMapPanel
import com.keystone.property.components.MoreFiltersSheet
import com.keystone.property.components.PropertyCard
import com.keystone.property.components.SearchFilterBar
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.DiscoveryViewModel

@Composable
fun DiscoveryScreen(
    discoveryVm: DiscoveryViewModel,
    strings: AppStrings,
    isAuthenticated: Boolean,
    onToast: (String) -> Unit
) {
    val palette = LocalKeystoneColors.current
    val state by discoveryVm.uiState.collectAsState()
    val headingCity = state.filters.q.trim().ifEmpty { strings.allMarkets }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(modifier = Modifier.fillMaxSize()) {
            SearchFilterBar(
                query = state.filters.q,
                activeChip = state.activeChip,
                strings = strings,
                onQueryChange = discoveryVm::updateSearchQuery,
                onSearch = discoveryVm::loadListings,
                onSelectChip = discoveryVm::applyChip,
                onOpenMoreFilters = { discoveryVm.setMoreFiltersOpen(true) }
            )

            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(
                    start = KeystoneSpacing.gutterMd,
                    end = KeystoneSpacing.gutterMd,
                    top = KeystoneSpacing.gutterMd,
                    bottom = 84.dp
                ),
                verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
            ) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        Text(
                            text = "${strings.homesHeadingPrefix} $headingCity",
                            style = KeystoneTypography.headlineLgMobile,
                            color = palette.onSurface
                        )
                        Text(
                            text = "${state.totalCount} ${if (state.totalCount == 1) strings.homesCountSingular else strings.homesCountPlural}",
                            style = KeystoneTypography.bodySm,
                            color = palette.onSurfaceVariant
                        )
                    }
                }

                if (state.error != null) {
                    item {
                        Text(
                            text = state.error!!,
                            style = KeystoneTypography.bodySm,
                            color = palette.onErrorContainer,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(KeystoneShapes.md)
                                .background(palette.errorContainer)
                                .padding(KeystoneSpacing.gutterSm)
                        )
                    }
                }

                if (state.showMap) {
                    item {
                        ArchitecturalMapPanel(
                            properties = state.displayedProperties,
                            selectedProperty = state.selectedPinProperty,
                            strings = strings,
                            onSelectPin = discoveryVm::selectPin,
                            onOpenDetail = discoveryVm::openPropertyDetail
                        )
                    }
                } else if (state.loading) {
                    item {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(KeystoneSpacing.gutterXl),
                            contentAlignment = Alignment.Center
                        ) {
                            CircularProgressIndicator(color = palette.primary)
                        }
                    }
                } else if (state.displayedProperties.isEmpty()) {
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
                            Text(strings.noResultsTitle, style = KeystoneTypography.titleMd)
                            Text(strings.noResultsSubtitle, style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                            Button(
                                onClick = discoveryVm::resetFilters,
                                colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                            ) {
                                Text(strings.resetFilters)
                            }
                        }
                    }
                } else {
                    items(state.displayedProperties, key = { it.id }) { prop ->
                        PropertyCard(
                            property = prop,
                            strings = strings,
                            onToggleFavorite = {
                                discoveryVm.toggleFavorite(prop.id, isAuthenticated, onToast)
                            },
                            onClick = { discoveryVm.openPropertyDetail(prop.id) }
                        )
                    }
                }
            }
        }

        // Floating Map / List toggle pill mirroring homes-in-portland-mobile.html
        FloatingActionButton(
            onClick = discoveryVm::toggleMap,
            shape = KeystoneShapes.full,
            containerColor = palette.inverseSurface,
            contentColor = palette.inverseOnSurface,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = KeystoneSpacing.gutterMd)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = KeystoneSpacing.gutterMd),
                horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterXs),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = if (state.showMap) Icons.Default.FormatListBulleted else Icons.Default.Map,
                    contentDescription = null
                )
                Text(
                    text = if (state.showMap) strings.listButton else strings.mapButton,
                    style = KeystoneTypography.labelLg
                )
            }
        }
    }

    if (state.moreFiltersOpen) {
        MoreFiltersSheet(
            filters = state.filters,
            strings = strings,
            onUpdate = discoveryVm::updateFilters,
            onReset = discoveryVm::resetFilters,
            onApply = discoveryVm::loadListings,
            onDismiss = { discoveryVm.setMoreFiltersOpen(false) }
        )
    }
}
