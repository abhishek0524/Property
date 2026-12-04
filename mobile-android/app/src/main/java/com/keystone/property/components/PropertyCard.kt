package com.keystone.property.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.languages.KeystoneFormatters
import com.keystone.property.models.PropertyModel
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneShapes
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors

@Composable
fun PropertyCard(
    property: PropertyModel,
    strings: AppStrings,
    onToggleFavorite: () -> Unit,
    onClick: () -> Unit
) {
    val palette = LocalKeystoneColors.current
    val isRentMode = property.mode == "rent" || property.mode == "commercial_lease" || property.mode == "pg"
    val modeLabel = when (property.mode) {
        "sale" -> strings.badgeSale
        "rent" -> strings.badgeRent
        "new_launch" -> strings.badgeNewLaunch
        "commercial_buy" -> strings.badgeCommercialBuy
        "commercial_lease" -> strings.badgeCommercialLease
        "pg" -> strings.badgePg
        else -> property.mode
    }
    val listerLabel = when (property.listerRole) {
        "owner" -> strings.badgeDirectOwner
        "builder" -> strings.badgeBuilderProject
        else -> strings.badgeVerifiedAgent
    }

    val specsParts = buildList {
        if (property.bedrooms > 0) add("${property.bedrooms} bd")
        if (property.bathrooms > 0) add("${property.bathrooms} ba")
        add(KeystoneFormatters.formatArea(property.areaSqFt))
    }.joinToString(" · ")

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(KeystoneShapes.lg)
            .background(palette.surfaceLowest)
            .border(1.dp, palette.outlineVariant, KeystoneShapes.lg)
            .clickable(onClick = onClick)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(176.dp)
                .background(palette.surfaceContainer)
        ) {
            AsyncImage(
                model = property.photos.firstOrNull(),
                contentDescription = property.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(KeystoneSpacing.gutterSm),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterXs)) {
                    Text(
                        text = modeLabel,
                        style = KeystoneTypography.labelSm,
                        color = if (isRentMode) palette.onSecondary else palette.onPrimary,
                        modifier = Modifier
                            .clip(KeystoneShapes.full)
                            .background(if (isRentMode) palette.secondary else palette.primary)
                            .padding(horizontal = KeystoneSpacing.gutterSm, vertical = KeystoneSpacing.gutterXs)
                    )
                    if (property.reraApproved) {
                        Text(
                            text = strings.badgeRera,
                            style = KeystoneTypography.labelSm,
                            color = palette.onSuccess,
                            modifier = Modifier
                                .clip(KeystoneShapes.full)
                                .background(palette.success)
                                .padding(horizontal = KeystoneSpacing.gutterSm, vertical = KeystoneSpacing.gutterXs)
                        )
                    }
                }

                IconButton(
                    onClick = onToggleFavorite,
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(palette.surfaceLowest)
                        .border(1.dp, palette.outlineVariant, CircleShape)
                ) {
                    Icon(
                        imageVector = if (property.isFavorite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                        contentDescription = "Save property",
                        tint = if (property.isFavorite) palette.secondary else palette.onSurface,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }

        Column(
            modifier = Modifier.padding(KeystoneSpacing.gutterMd),
            verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterXs)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = KeystoneFormatters.formatPropertyPrice(property.price, property.mode, property.currency),
                    style = KeystoneTypography.titleLg,
                    color = palette.onSurface
                )
                Text(
                    text = listerLabel,
                    style = KeystoneTypography.labelMd,
                    color = if (property.listerRole == "owner") palette.secondary else palette.primary
                )
            }

            Text(
                text = property.title,
                style = KeystoneTypography.bodyMd,
                color = palette.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Text(
                text = specsParts,
                style = KeystoneTypography.bodySm,
                color = palette.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(2.dp))
            HorizontalDivider(color = palette.outlineVariant)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = KeystoneSpacing.gutterXs),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = property.badgeNote ?: "${property.locality}, ${property.city}",
                    style = KeystoneTypography.bodySm,
                    color = palette.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = strings.viewDetails,
                    style = KeystoneTypography.labelMd,
                    color = palette.primary
                )
            }
        }
    }
}
