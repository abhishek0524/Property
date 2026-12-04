package com.keystone.property.views

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.models.UserModel
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.PostListingViewModel

private val AMENITY_OPTIONS = listOf(
    "Lift", "Power Backup", "24x7 Security", "EV Charger", "Gym", "Garden Terrace", "Clubhouse"
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PostPropertyScreen(
    currentUser: UserModel?,
    strings: AppStrings,
    postVm: PostListingViewModel,
    onRequireAuth: () -> Unit,
    onToast: (String, Boolean) -> Unit,
    onRefreshDiscovery: () -> Unit
) {
    val palette = LocalKeystoneColors.current
    val state by postVm.uiState.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(KeystoneSpacing.gutterMd),
        verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)
    ) {
        Text(strings.postTitle, style = KeystoneTypography.headlineLgMobile, color = palette.onSurface)
        Text(strings.postSubtitle, style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)

        if (currentUser == null) {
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
                Text(strings.postAuthRequired, style = KeystoneTypography.bodyMd)
                Button(
                    onClick = onRequireAuth,
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                ) {
                    Text(strings.signIn)
                }
            }
        } else if (state.result != null) {
            val res = state.result!!
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(KeystoneShapes.lg)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                    .padding(KeystoneSpacing.gutterMd),
                verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
            ) {
                Text("Submitted for Moderation · Score ${res.screening.qualityScore}/100", style = KeystoneTypography.titleMd, color = palette.primary)
                Text("${res.property.title} is now ${res.property.moderationStatus.uppercase()} in MongoDB.", style = KeystoneTypography.bodyMd)
                Button(
                    onClick = postVm::reset,
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                ) {
                    Text("Post Another Listing")
                }
            }
        } else {
            TabRow(selectedTabIndex = state.step - 1) {
                Tab(selected = state.step == 1, onClick = { postVm.update { it.copy(step = 1) } }, text = { Text(strings.postStep1, style = KeystoneTypography.labelSm) })
                Tab(selected = state.step == 2, onClick = { postVm.update { it.copy(step = 2) } }, text = { Text(strings.postStep2, style = KeystoneTypography.labelSm) })
                Tab(selected = state.step == 3, onClick = { postVm.update { it.copy(step = 3) } }, text = { Text(strings.postStep3, style = KeystoneTypography.labelSm) })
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
                if (state.step == 1) {
                    OutlinedTextField(
                        value = state.title,
                        onValueChange = { v -> postVm.update { it.copy(title = v) } },
                        label = { Text("Listing Title") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.mode,
                        onValueChange = { v -> postVm.update { it.copy(mode = v) } },
                        label = { Text("Mode (sale / rent / new_launch / commercial_buy / pg)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.propertyType,
                        onValueChange = { v -> postVm.update { it.copy(propertyType = v) } },
                        label = { Text("Type (apartment / villa / builder_floor / plot / office)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.city,
                        onValueChange = { v -> postVm.update { it.copy(city = v) } },
                        label = { Text("City") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.locality,
                        onValueChange = { v -> postVm.update { it.copy(locality = v) } },
                        label = { Text("Locality") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.addressLine,
                        onValueChange = { v -> postVm.update { it.copy(addressLine = v) } },
                        label = { Text("Street Address") },
                        modifier = Modifier.fillMaxWidth()
                    )
                } else if (state.step == 2) {
                    OutlinedTextField(
                        value = state.price,
                        onValueChange = { v -> postVm.update { it.copy(price = v) } },
                        label = { Text("Price / Monthly Rent") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.areaSqFt,
                        onValueChange = { v -> postVm.update { it.copy(areaSqFt = v) } },
                        label = { Text("Area (sq ft)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.bedrooms.toString(),
                        onValueChange = { v -> postVm.update { it.copy(bedrooms = v.toIntOrNull() ?: 2) } },
                        label = { Text("Bedrooms") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = state.description,
                        onValueChange = { v -> postVm.update { it.copy(description = v) } },
                        label = { Text("Architectural Description") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth()
                    )
                } else {
                    Text("Amenities", style = KeystoneTypography.labelLg)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        AMENITY_OPTIONS.forEach { amenity ->
                            val selected = state.amenities.contains(amenity)
                            FilterChip(
                                selected = selected,
                                onClick = { postVm.toggleAmenity(amenity) },
                                label = { Text(amenity) }
                            )
                        }
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(
                            checked = state.reraApproved,
                            onCheckedChange = { c -> postVm.update { it.copy(reraApproved = c) } }
                        )
                        Text("RERA Approved", style = KeystoneTypography.bodyMd)
                    }
                    OutlinedTextField(
                        value = state.reraId,
                        onValueChange = { v -> postVm.update { it.copy(reraId = v) } },
                        label = { Text("RERA Registration ID (optional)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                Row(modifier = Modifier.fillMaxWidth()) {
                    if (state.step > 1) {
                        OutlinedButton(onClick = { postVm.update { it.copy(step = it.step - 1) } }) {
                            Text("Back")
                        }
                    }
                    Spacer(modifier = Modifier.weight(1f))
                    if (state.step < 3) {
                        Button(
                            onClick = { postVm.update { it.copy(step = it.step + 1) } },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                        ) {
                            Text("Continue")
                        }
                    } else {
                        Button(
                            enabled = !state.submitting,
                            onClick = { postVm.submit(onToast, onRefreshDiscovery) },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.secondary)
                        ) {
                            Text(if (state.submitting) "Screening..." else strings.postSubmit)
                        }
                    }
                }
            }
        }
    }
}
