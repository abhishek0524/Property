package com.keystone.property.views

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.languages.KeystoneFormatters
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.InsightsViewModel

@Composable
fun InsightsToolsScreen(
    strings: AppStrings,
    insightsVm: InsightsViewModel
) {
    val palette = LocalKeystoneColors.current
    val state by insightsVm.uiState.collectAsState()

    LaunchedEffect(Unit) {
        insightsVm.loadAll()
    }

    Column(verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(KeystoneShapes.lg)
                .background(palette.surfaceLowest)
                .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                .padding(KeystoneSpacing.gutterMd),
            verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
        ) {
            Text(strings.emiCalcTitle, style = KeystoneTypography.titleMd)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedTextField(
                    value = state.principal,
                    onValueChange = { v -> insightsVm.update { it.copy(principal = v) } },
                    label = { Text("Principal") },
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = state.interestRate,
                    onValueChange = { v -> insightsVm.update { it.copy(interestRate = v) } },
                    label = { Text("Rate %") },
                    modifier = Modifier.weight(0.7f)
                )
                OutlinedTextField(
                    value = state.tenureYears,
                    onValueChange = { v -> insightsVm.update { it.copy(tenureYears = v) } },
                    label = { Text("Yrs") },
                    modifier = Modifier.weight(0.6f)
                )
            }
            Button(
                onClick = insightsVm::loadAll,
                colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
            ) {
                Text("Calculate EMI")
            }
            state.emiResult?.let { emi ->
                Text(
                    "Monthly EMI: $${KeystoneFormatters.formatNumber(emi.monthlyEmi)} · Interest $${KeystoneFormatters.formatNumber(emi.totalInterest)}",
                    style = KeystoneTypography.monoMd,
                    color = palette.primary
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(KeystoneShapes.lg)
                .background(palette.surfaceLowest)
                .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                .padding(KeystoneSpacing.gutterMd),
            verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
        ) {
            Text(strings.areaCalcTitle, style = KeystoneTypography.titleMd)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedTextField(
                    value = state.areaValue,
                    onValueChange = { v -> insightsVm.update { it.copy(areaValue = v) } },
                    label = { Text("Value") },
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = state.areaUnit,
                    onValueChange = { v -> insightsVm.update { it.copy(areaUnit = v) } },
                    label = { Text("Unit (sqft/sqm/acre)") },
                    modifier = Modifier.weight(1f)
                )
            }
            Button(
                onClick = insightsVm::loadAll,
                colors = ButtonDefaults.buttonColors(containerColor = palette.secondary)
            ) {
                Text("Convert Area")
            }
            state.areaResult?.conversions?.entries?.sortedBy { it.key }?.forEach { (unit, value) ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(unit.uppercase(), style = KeystoneTypography.labelMd, color = palette.onSurfaceVariant)
                    Text(String.format("%.4f", value), style = KeystoneTypography.monoMd, color = palette.onSurface)
                }
            }
        }

        state.trends?.let { trends ->
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(KeystoneShapes.lg)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                    .padding(KeystoneSpacing.gutterMd),
                verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
            ) {
                Text(strings.trendsTitle, style = KeystoneTypography.titleMd)
                trends.localities.forEach { loc ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column {
                            Text("${loc.locality}, ${loc.city}", style = KeystoneTypography.labelLg)
                            Text("${loc.mode.uppercase()} · ${loc.listingCount} listings", style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                        }
                        Text("$${loc.avgPricePerSqFt.toInt()}/sq ft", style = KeystoneTypography.monoMd, color = palette.primary)
                    }
                    HorizontalDivider(color = palette.outlineVariant.copy(alpha = 0.5f))
                }
            }
        }
    }
}
