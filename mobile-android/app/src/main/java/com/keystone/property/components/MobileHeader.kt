package com.keystone.property.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Apartment
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.languages.AppLanguage
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import com.keystone.property.viewmodels.ActiveRoleTab

@Composable
fun MobileHeader(
    strings: AppStrings,
    language: AppLanguage,
    isDarkMode: Boolean,
    activeRole: ActiveRoleTab,
    onSelectRole: (ActiveRoleTab) -> Unit,
    onToggleLanguage: () -> Unit,
    onToggleDarkMode: () -> Unit
) {
    val palette = LocalKeystoneColors.current
    var roleMenuExpanded by remember { mutableStateOf(false) }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(palette.surfaceLowest)
            .padding(horizontal = KeystoneSpacing.gutterMd, vertical = KeystoneSpacing.gutterSm),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(KeystoneShapes.md)
                    .background(palette.primary),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Apartment,
                    contentDescription = null,
                    tint = palette.onPrimary,
                    modifier = Modifier.size(18.dp)
                )
            }
            Spacer(modifier = Modifier.width(KeystoneSpacing.gutterXs))
            Text(
                text = strings.brandName,
                style = KeystoneTypography.titleMd,
                color = palette.onSurface
            )
        }

        Spacer(modifier = Modifier.weight(1f))

        Row(
            horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterXs),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box {
                val roleLabel = when (activeRole) {
                    ActiveRoleTab.CONSUMER -> strings.roleConsumer
                    ActiveRoleTab.OWNER -> strings.roleOwner
                    ActiveRoleTab.AGENT -> strings.roleAgent
                    ActiveRoleTab.ADMIN -> strings.roleAdmin
                }
                Text(
                    text = roleLabel,
                    style = KeystoneTypography.labelSm,
                    color = palette.onSurfaceVariant,
                    modifier = Modifier
                        .clip(KeystoneShapes.full)
                        .background(palette.surfaceLow)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.full)
                        .clickable { roleMenuExpanded = true }
                        .padding(horizontal = KeystoneSpacing.gutterSm, vertical = KeystoneSpacing.gutterXs)
                )
                DropdownMenu(
                    expanded = roleMenuExpanded,
                    onDismissRequest = { roleMenuExpanded = false }
                ) {
                    ActiveRoleTab.entries.forEach { role ->
                        val label = when (role) {
                            ActiveRoleTab.CONSUMER -> strings.roleConsumer
                            ActiveRoleTab.OWNER -> strings.roleOwner
                            ActiveRoleTab.AGENT -> strings.roleAgent
                            ActiveRoleTab.ADMIN -> strings.roleAdmin
                        }
                        DropdownMenuItem(
                            text = { Text(label) },
                            onClick = {
                                roleMenuExpanded = false
                                onSelectRole(role)
                            }
                        )
                    }
                }
            }

            Text(
                text = language.toggleBadge,
                style = KeystoneTypography.labelSm,
                color = palette.onSurface,
                modifier = Modifier
                    .clip(KeystoneShapes.full)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, KeystoneShapes.full)
                    .clickable(onClick = onToggleLanguage)
                    .padding(horizontal = KeystoneSpacing.gutterSm, vertical = KeystoneSpacing.gutterXs)
            )

            IconButton(
                onClick = onToggleDarkMode,
                modifier = Modifier
                    .size(30.dp)
                    .clip(CircleShape)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, CircleShape)
            ) {
                Icon(
                    imageVector = if (isDarkMode) Icons.Default.LightMode else Icons.Default.DarkMode,
                    contentDescription = "Toggle theme",
                    tint = palette.onSurface,
                    modifier = Modifier.size(15.dp)
                )
            }
        }
    }
}
