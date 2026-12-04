package com.keystone.property.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.models.QuickChipFilter
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors

@Composable
fun SearchFilterBar(
    query: String,
    activeChip: QuickChipFilter,
    strings: AppStrings,
    onQueryChange: (String) -> Unit,
    onSearch: () -> Unit,
    onSelectChip: (QuickChipFilter) -> Unit,
    onOpenMoreFilters: () -> Unit
) {
    val palette = LocalKeystoneColors.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(palette.surfaceLowest)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = KeystoneSpacing.gutterMd, vertical = KeystoneSpacing.gutterSm),
            verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(KeystoneShapes.md)
                    .background(palette.surfaceLowest)
                    .border(1.dp, palette.outlineVariant, KeystoneShapes.md)
                    .padding(horizontal = KeystoneSpacing.gutterSm, vertical = KeystoneSpacing.gutterXs),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)
            ) {
                Icon(
                    imageVector = Icons.Default.LocationOn,
                    contentDescription = null,
                    tint = palette.onSurfaceVariant,
                    modifier = Modifier.size(18.dp)
                )
                Box(modifier = Modifier.weight(1f)) {
                    if (query.isEmpty()) {
                        Text(
                            text = strings.searchPlaceholder,
                            style = KeystoneTypography.bodyMd,
                            color = palette.outline
                        )
                    }
                    BasicTextField(
                        value = query,
                        onValueChange = onQueryChange,
                        singleLine = true,
                        textStyle = KeystoneTypography.bodyMd.copy(color = palette.onSurface),
                        cursorBrush = SolidColor(palette.primary),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                IconButton(
                    onClick = onSearch,
                    modifier = Modifier
                        .size(32.dp)
                        .clip(KeystoneShapes.sm)
                        .background(palette.primary)
                ) {
                    Icon(
                        imageVector = Icons.Default.Search,
                        contentDescription = "Search",
                        tint = palette.onPrimary,
                        modifier = Modifier.size(16.dp)
                    )
                }
                IconButton(
                    onClick = onOpenMoreFilters,
                    modifier = Modifier
                        .size(32.dp)
                        .clip(KeystoneShapes.sm)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.sm)
                ) {
                    Icon(
                        imageVector = Icons.Default.Tune,
                        contentDescription = strings.moreFilters,
                        tint = palette.onSurface,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterXs)
            ) {
                QuickChipFilter.entries.forEach { chip ->
                    val selected = activeChip == chip
                    val label = when (chip) {
                        QuickChipFilter.ALL -> strings.chipAll
                        QuickChipFilter.SALE -> strings.chipSale
                        QuickChipFilter.RENT -> strings.chipRent
                        QuickChipFilter.OWNER -> strings.chipOwner
                        QuickChipFilter.VERIFIED -> strings.chipVerified
                        QuickChipFilter.RERA -> strings.chipRera
                        QuickChipFilter.NEW_LAUNCH -> strings.chipNewLaunch
                        QuickChipFilter.COMMERCIAL -> strings.chipCommercial
                        QuickChipFilter.PLOTS -> strings.chipPlots
                        QuickChipFilter.PG -> strings.chipPg
                    }
                    Text(
                        text = label,
                        style = KeystoneTypography.labelMd,
                        color = if (selected) palette.onPrimary else palette.onSurface,
                        modifier = Modifier
                            .clip(KeystoneShapes.full)
                            .background(if (selected) palette.primary else palette.surfaceLowest)
                            .border(
                                1.dp,
                                if (selected) palette.primary else palette.outlineVariant,
                                KeystoneShapes.full
                            )
                            .clickable { onSelectChip(chip) }
                            .padding(horizontal = KeystoneSpacing.gutterMd, vertical = 6.dp)
                    )
                }
            }
        }
        HorizontalDivider(color = palette.outlineVariant)
    }
}
