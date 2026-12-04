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
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.languages.KeystoneFormatters
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.AdminViewModel

@Composable
fun AdminConsoleScreen(
    strings: AppStrings,
    adminVm: AdminViewModel,
    onToast: (String, Boolean) -> Unit
) {
    val palette = LocalKeystoneColors.current
    val state by adminVm.uiState.collectAsState()
    var tab by remember { mutableIntStateOf(0) }

    LaunchedEffect(Unit) {
        adminVm.loadAll()
    }

    Column(verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)) {
        Text(strings.adminTitle, style = KeystoneTypography.headlineSm, color = palette.onSurface)

        state.kpis?.let { kpis ->
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                KpiChip("Total", kpis.totalProperties, Modifier.weight(1f))
                KpiChip("Approved", kpis.approvedCount, Modifier.weight(1f))
                KpiChip("Screening", kpis.screeningCount, Modifier.weight(1f))
                KpiChip("Flagged", kpis.flaggedCount, Modifier.weight(1f))
            }
        }

        TabRow(selectedTabIndex = tab) {
            Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("Moderation") })
            Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("Users") })
            Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("Audit") })
        }

        if (tab == 0) {
            state.properties.forEach { prop ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.lg)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                        .padding(KeystoneSpacing.gutterMd),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(prop.moderationStatus.uppercase(), style = KeystoneTypography.labelSm, color = palette.secondary)
                        Text("Score: ${prop.screeningScore}/100", style = KeystoneTypography.monoMd, color = palette.primary)
                    }
                    Text(prop.title, style = KeystoneTypography.titleMd)
                    Text(
                        "${KeystoneFormatters.formatPropertyPrice(prop.price, prop.mode, prop.currency)} · ${prop.locality}, ${prop.city}",
                        style = KeystoneTypography.bodySm,
                        color = palette.onSurfaceVariant
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Button(
                            onClick = { adminVm.moderateProperty(prop.id, "approved", isVerified = true, onToast = onToast) },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.success)
                        ) {
                            Text(strings.approveBtn, style = KeystoneTypography.labelSm)
                        }
                        OutlinedButton(
                            onClick = { adminVm.moderateProperty(prop.id, prop.moderationStatus, isFeatured = !prop.isFeatured, onToast = onToast) }
                        ) {
                            Text(if (prop.isFeatured) "Unfeature" else "Feature", style = KeystoneTypography.labelSm)
                        }
                        Button(
                            onClick = { adminVm.moderateProperty(prop.id, "flagged", onToast = onToast) },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.warning)
                        ) {
                            Text(strings.flagBtn, style = KeystoneTypography.labelSm)
                        }
                    }
                }
            }
        } else if (tab == 1) {
            state.users.forEach { user ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.lg)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                        .padding(KeystoneSpacing.gutterMd),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(user.name, style = KeystoneTypography.titleMd)
                        Text("${user.email} · ${user.role.uppercase()}", style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                    }
                    Button(
                        onClick = { adminVm.toggleUserVerify(user.id, !user.isVerified, onToast) },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (user.isVerified) palette.success else palette.primary
                        )
                    ) {
                        Text(if (user.isVerified) "Verified" else "Verify", style = KeystoneTypography.labelSm)
                    }
                }
            }
        } else {
            state.auditLogs.forEach { log ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.md)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.md)
                        .padding(KeystoneSpacing.gutterSm)
                ) {
                    Text("${log.action} · ${log.actorName}", style = KeystoneTypography.labelMd)
                    Text("${log.targetType} (${log.targetId})", style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                }
            }
        }
    }
}

@Composable
private fun KpiChip(label: String, value: Int, modifier: Modifier = Modifier) {
    val palette = LocalKeystoneColors.current
    Column(
        modifier = modifier
            .clip(KeystoneShapes.md)
            .background(palette.surfaceLowest)
            .border(1.dp, palette.outlineVariant, KeystoneShapes.md)
            .padding(KeystoneSpacing.gutterSm)
    ) {
        Text(label.uppercase(), style = KeystoneTypography.labelSm, color = palette.onSurfaceVariant)
        Text("$value", style = KeystoneTypography.headlineSm, color = palette.primary)
    }
}
