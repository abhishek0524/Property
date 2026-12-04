package com.keystone.property.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import com.keystone.property.fonts.KeystoneTypography

val LocalKeystoneColors = staticCompositionLocalOf { KeystoneColors.Light }

@Composable
fun KeystoneTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit
) {
    val palette = if (darkTheme) KeystoneColors.Dark else KeystoneColors.Light
    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = palette.primary,
            onPrimary = palette.onPrimary,
            secondary = palette.secondary,
            onSecondary = palette.onSecondary,
            background = palette.background,
            onBackground = palette.onBackground,
            surface = palette.surface,
            onSurface = palette.onSurface,
            error = palette.error
        )
    } else {
        lightColorScheme(
            primary = palette.primary,
            onPrimary = palette.onPrimary,
            secondary = palette.secondary,
            onSecondary = palette.onSecondary,
            background = palette.background,
            onBackground = palette.onBackground,
            surface = palette.surface,
            onSurface = palette.onSurface,
            error = palette.error
        )
    }

    CompositionLocalProvider(LocalKeystoneColors provides palette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = KeystoneTypography.Material3Typography,
            content = content
        )
    }
}
