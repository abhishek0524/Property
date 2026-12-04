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
import com.keystone.property.viewmodels.DashboardViewModel
import com.keystone.property.viewmodels.InsightsViewModel

@Composable
fun ActivityMessagesScreen(
    currentUser: UserModel?,
    strings: AppStrings,
    dashboardVm: DashboardViewModel,
    insightsVm: InsightsViewModel,
    onRequireAuth: () -> Unit
) {
    val palette = LocalKeystoneColors.current
    val dashState by dashboardVm.uiState.collectAsState()
    var segment by remember { mutableIntStateOf(0) }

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
        Text(strings.tabMessages, style = KeystoneTypography.headlineLgMobile, color = palette.onSurface)

        TabRow(selectedTabIndex = segment) {
            Tab(selected = segment == 0, onClick = { segment = 0 }, text = { Text("Inquiries (${dashState.inquiries.size})") })
            Tab(selected = segment == 1, onClick = { segment = 1 }, text = { Text("Tours (${dashState.tours.size})") })
            Tab(selected = segment == 2, onClick = { segment = 2 }, text = { Text("Insights") })
        }

        if (segment == 2) {
            InsightsToolsScreen(strings = strings, insightsVm = insightsVm)
        } else if (currentUser == null) {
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
                Text("Sign in to view your inquiries, leads, and scheduled tours.", style = KeystoneTypography.bodyMd)
                Button(
                    onClick = onRequireAuth,
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                ) {
                    Text(strings.signIn)
                }
            }
        } else if (segment == 0) {
            dashState.inquiries.forEach { inq ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.lg)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                        .padding(KeystoneSpacing.gutterMd),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(inq.propertyTitle, style = KeystoneTypography.titleMd)
                        Text(inq.status.uppercase(), style = KeystoneTypography.labelSm, color = palette.primary)
                    }
                    Text(inq.message, style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                    Text("${inq.name} · ${inq.phone} (${inq.sourcePlatform})", style = KeystoneTypography.labelSm, color = palette.secondary)
                }
            }
        } else {
            dashState.tours.forEach { tour ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.lg)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
                        .padding(KeystoneSpacing.gutterMd),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(tour.propertyTitle, style = KeystoneTypography.titleMd)
                        Text(tour.status.uppercase(), style = KeystoneTypography.labelSm, color = palette.primary)
                    }
                    Text("${tour.scheduledDate} · ${tour.timeSlot} (${tour.tourMode})", style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                }
            }
        }
    }
}
