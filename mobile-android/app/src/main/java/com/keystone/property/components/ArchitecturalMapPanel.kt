package com.keystone.property.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Map
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.languages.KeystoneFormatters
import com.keystone.property.models.PropertyModel
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors
import kotlin.math.roundToInt

@Composable
fun ArchitecturalMapPanel(
    properties: List<PropertyModel>,
    selectedProperty: PropertyModel?,
    strings: AppStrings,
    onSelectPin: (String) -> Unit,
    onOpenDetail: (String) -> Unit
) {
    val palette = LocalKeystoneColors.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(KeystoneShapes.lg)
            .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(palette.surfaceLowest)
                .padding(KeystoneSpacing.gutterMd),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.Map, contentDescription = null, tint = palette.primary)
                Text(strings.mapTitle, style = KeystoneTypography.titleMd, color = palette.onSurface)
            }
            Text(
                text = "${properties.size} ${strings.pinsVisible}",
                style = KeystoneTypography.labelMd,
                color = palette.onSurfaceVariant
            )
        }
        HorizontalDivider(color = palette.outlineVariant)

        BoxWithConstraints(
            modifier = Modifier
                .fillMaxWidth()
                .height(440.dp)
                .background(palette.surfaceVariant)
        ) {
            val widthPx = constraints.maxWidth.toFloat()
            val heightPx = constraints.maxHeight.toFloat()

            Canvas(modifier = Modifier.fillMaxSize()) {
                val step = 44.dp.toPx()
                var x = 0f
                while (x <= size.width) {
                    drawLine(
                        color = palette.outlineVariant.copy(alpha = 0.45f),
                        start = Offset(x, 0f),
                        end = Offset(x, size.height),
                        strokeWidth = 1.dp.toPx()
                    )
                    x += step
                }
                var y = 0f
                while (y <= size.height) {
                    drawLine(
                        color = palette.outlineVariant.copy(alpha = 0.45f),
                        start = Offset(0f, y),
                        end = Offset(size.width, y),
                        strokeWidth = 1.dp.toPx()
                    )
                    y += step
                }
            }

            properties.take(12).forEachIndexed { idx, prop ->
                val isRent = prop.mode == "rent" || prop.mode == "commercial_lease" || prop.mode == "pg"
                val xRatio = ((if (prop.mapPosition.xPct > 0) prop.mapPosition.xPct else (20 + (idx * 17) % 64).toDouble()) / 100.0).toFloat()
                val yRatio = ((if (prop.mapPosition.yPct > 0) prop.mapPosition.yPct else (18 + (idx * 21) % 62).toDouble()) / 100.0).toFloat()

                Box(
                    modifier = Modifier
                        .offset {
                            IntOffset(
                                x = ((widthPx * xRatio) - 42f).roundToInt().coerceIn(12, (widthPx - 120).roundToInt().coerceAtLeast(12)),
                                y = ((heightPx * yRatio) - 20f).roundToInt().coerceIn(12, (heightPx - 60).roundToInt().coerceAtLeast(12))
                            )
                        }
                        .clip(KeystoneShapes.full)
                        .background(if (isRent) palette.secondary else palette.primary)
                        .border(1.5.dp, palette.surfaceLowest, KeystoneShapes.full)
                        .clickable { onSelectPin(prop.id) }
                        .padding(horizontal = KeystoneSpacing.gutterSm, vertical = KeystoneSpacing.gutterXs)
                ) {
                    Text(
                        text = KeystoneFormatters.formatPropertyPrice(prop.price, prop.mode, prop.currency, compact = true),
                        style = KeystoneTypography.monoMd,
                        color = if (isRent) palette.onSecondary else palette.onPrimary
                    )
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(KeystoneSpacing.gutterMd),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                if (selectedProperty != null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(KeystoneShapes.md)
                            .background(palette.surfaceLowest)
                            .border(1.dp, palette.outlineVariant, KeystoneShapes.md)
                            .padding(KeystoneSpacing.gutterSm),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(selectedProperty.title, style = KeystoneTypography.labelLg, color = palette.onSurface, maxLines = 1)
                            Text(
                                "${KeystoneFormatters.formatPropertyPrice(selectedProperty.price, selectedProperty.mode, selectedProperty.currency)} · ${KeystoneFormatters.formatArea(selectedProperty.areaSqFt)}",
                                style = KeystoneTypography.bodySm,
                                color = palette.onSurfaceVariant
                            )
                        }
                        Button(
                            onClick = { onOpenDetail(selectedProperty.id) },
                            colors = ButtonDefaults.buttonColors(containerColor = palette.primary)
                        ) {
                            Text(strings.viewDetails, style = KeystoneTypography.labelMd)
                        }
                    }
                } else {
                    Spacer(modifier = Modifier.height(1.dp))
                }

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(KeystoneShapes.md)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, KeystoneShapes.md)
                        .padding(KeystoneSpacing.gutterSm),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterMd)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Box(modifier = Modifier.size(10.dp).clip(CircleShape).background(palette.primary))
                            Text(strings.badgeSale, style = KeystoneTypography.labelMd, color = palette.onSurface)
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Box(modifier = Modifier.size(10.dp).clip(CircleShape).background(palette.secondary))
                            Text(strings.badgeRent, style = KeystoneTypography.labelMd, color = palette.onSurface)
                        }
                    }
                    Text(strings.clickPinHint, style = KeystoneTypography.bodySm, color = palette.onSurfaceVariant)
                }
            }
        }
    }
}
