package com.keystone.property.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.languages.KeystoneFormatters
import com.keystone.property.models.UserModel
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.PropertyDetailViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PropertyDetailSheet(
    propertyId: String,
    currentUser: UserModel?,
    strings: AppStrings,
    detailVm: PropertyDetailViewModel,
    onToggleFavorite: (String) -> Unit,
    onToast: (String, Boolean) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = LocalKeystoneColors.current
    val state by detailVm.uiState.collectAsState()
    var actionTab by remember { mutableIntStateOf(0) }

    LaunchedEffect(propertyId) {
        detailVm.load(propertyId, currentUser)
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = palette.surface
    ) {
        if (state.loading || state.property == null) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(KeystoneSpacing.gutterXl),
                verticalArrangement = Arrangement.Center
            ) {
                CircularProgressIndicator(color = palette.primary)
            }
        } else {
            val prop = state.property!!
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(KeystoneSpacing.gutterMd),
                verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
            ) {
                AsyncImage(
                    model = prop.photos.firstOrNull(),
                    contentDescription = prop.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(210.dp)
                        .clip(KeystoneShapes.lg)
                )

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        text = KeystoneFormatters.formatPropertyPrice(prop.price, prop.mode, prop.currency),
                        style = KeystoneTypography.headlineLgMobile,
                        color = palette.primary
                    )
                    Text(
                        text = "$${prop.pricePerSqFt.toInt()}/sq ft",
                        style = KeystoneTypography.monoMd,
                        color = palette.onSurfaceVariant
                    )
                }

                Text(prop.title, style = KeystoneTypography.titleLg, color = palette.onSurface)
                Text(
                    "${prop.addressLine} · ${prop.locality}, ${prop.city}",
                    style = KeystoneTypography.bodySm,
                    color = palette.onSurfaceVariant
                )

                Row(horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)) {
                    OutlinedButton(
                        onClick = { onToggleFavorite(prop.id) },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(if (prop.isFavorite) strings.savedHome else strings.saveHome)
                    }
                    Button(
                        onClick = { detailVm.revealPhone { msg -> onToast(msg, true) } },
                        colors = ButtonDefaults.buttonColors(containerColor = palette.secondary),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(state.revealedPhone ?: strings.revealNumber)
                    }
                }

                Text(strings.overviewTitle, style = KeystoneTypography.titleMd)
                Text(prop.description, style = KeystoneTypography.bodyMd, color = palette.onSurfaceVariant)

                state.valuation?.let { valuation ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(KeystoneShapes.lg)
                            .background(palette.surfaceLow)
                            .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                            .padding(KeystoneSpacing.gutterMd),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(strings.valuationTitle, style = KeystoneTypography.titleMd)
                        Text(
                            "$${KeystoneFormatters.formatNumber(valuation.estimatedValue)} (${valuation.confidence.uppercase()})",
                            style = KeystoneTypography.headlineSm,
                            color = palette.primary
                        )
                        Text(
                            "Range $${KeystoneFormatters.formatNumber(valuation.minValue)} – $${KeystoneFormatters.formatNumber(valuation.maxValue)} · Yield ${valuation.grossRentalYieldPct}%",
                            style = KeystoneTypography.bodySm,
                            color = palette.onSurfaceVariant
                        )
                        Text(valuation.methodology, style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                    }
                }

                state.emi?.let { emi ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(KeystoneShapes.lg)
                            .background(palette.surfaceLow)
                            .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                            .padding(KeystoneSpacing.gutterMd),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(strings.emiTitle, style = KeystoneTypography.titleMd)
                        Text(
                            "$${KeystoneFormatters.formatNumber(emi.monthlyEmi)}/mo",
                            style = KeystoneTypography.headlineSm,
                            color = palette.secondary
                        )
                        Text(
                            "20% down · 6.5% APR · 30 yrs",
                            style = KeystoneTypography.bodySm,
                            color = palette.onSurfaceVariant
                        )
                    }
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.lg)
                        .background(palette.surfaceLow)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                        .padding(KeystoneSpacing.gutterMd),
                    verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
                ) {
                    TabRow(selectedTabIndex = actionTab) {
                        Tab(selected = actionTab == 0, onClick = { actionTab = 0 }, text = { Text(strings.contactLister) })
                        Tab(selected = actionTab == 1, onClick = { actionTab = 1 }, text = { Text(strings.scheduleTour) })
                    }

                    OutlinedTextField(
                        value = state.contactName,
                        onValueChange = { v -> detailVm.updateField { it.copy(contactName = v) } },
                        label = { Text("Name") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.contactPhone,
                        onValueChange = { v -> detailVm.updateField { it.copy(contactPhone = v) } },
                        label = { Text("Phone") },
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (actionTab == 0) {
                        OutlinedTextField(
                            value = state.contactEmail,
                            onValueChange = { v -> detailVm.updateField { it.copy(contactEmail = v) } },
                            label = { Text("Email") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = state.inquiryMessage,
                            onValueChange = { v -> detailVm.updateField { it.copy(inquiryMessage = v) } },
                            label = { Text("Message") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Button(
                            onClick = { detailVm.sendInquiry(onToast) },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.primary),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(strings.sendInquiry)
                        }
                    } else {
                        OutlinedTextField(
                            value = state.tourDate,
                            onValueChange = { v -> detailVm.updateField { it.copy(tourDate = v) } },
                            label = { Text("Date (YYYY-MM-DD)") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = state.tourSlot,
                            onValueChange = { v -> detailVm.updateField { it.copy(tourSlot = v) } },
                            label = { Text("Time Slot") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Button(
                            onClick = { detailVm.scheduleTour(onToast) },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.secondary),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(strings.submitTour)
                        }
                    }
                }
            }
        }
    }
}
