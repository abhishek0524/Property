package com.keystone.property.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.models.DiscoveryFilterState
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MoreFiltersSheet(
    filters: DiscoveryFilterState,
    strings: AppStrings,
    onUpdate: ((DiscoveryFilterState) -> DiscoveryFilterState) -> Unit,
    onReset: () -> Unit,
    onApply: () -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalKeystoneColors.current

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = palette.surfaceLowest
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(KeystoneSpacing.gutterLg),
            verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
        ) {
            Text(strings.moreFilters, style = KeystoneTypography.headlineSm, color = palette.onSurface)

            Row(horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)) {
                OutlinedTextField(
                    value = filters.minPrice,
                    onValueChange = { v -> onUpdate { it.copy(minPrice = v) } },
                    label = { Text("Min Budget") },
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = filters.maxPrice,
                    onValueChange = { v -> onUpdate { it.copy(maxPrice = v) } },
                    label = { Text("Max Budget") },
                    modifier = Modifier.weight(1f)
                )
            }

            OutlinedTextField(
                value = filters.minArea,
                onValueChange = { v -> onUpdate { it.copy(minArea = v) } },
                label = { Text("Minimum Area (sq ft)") },
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = filters.bedrooms,
                onValueChange = { v -> onUpdate { it.copy(bedrooms = v) } },
                label = { Text("Bedrooms (1, 2, 3, 4)") },
                modifier = Modifier.fillMaxWidth()
            )

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    checked = filters.verifiedOnly,
                    onCheckedChange = { c -> onUpdate { it.copy(verifiedOnly = c) } }
                )
                Text("Verified Properties Only", style = KeystoneTypography.bodyMd)
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    checked = filters.reraOnly,
                    onCheckedChange = { c -> onUpdate { it.copy(reraOnly = c) } }
                )
                Text("RERA Approved Only", style = KeystoneTypography.bodyMd)
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
            ) {
                OutlinedButton(
                    onClick = {
                        onReset()
                        onDismiss()
                    },
                    modifier = Modifier.weight(1f)
                ) {
                    Text(strings.resetFilters)
                }
                Button(
                    onClick = {
                        onApply()
                        onDismiss()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Apply")
                }
            }
        }
    }
}
