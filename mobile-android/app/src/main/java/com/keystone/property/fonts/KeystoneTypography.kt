package com.keystone.property.fonts

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * Keystone Typography & Font Tokens matching keystone_design_system.md
 * Separated font layer mirroring web/src/fonts/fonts.ts & iOS/Fonts/KeystoneFonts.swift
 */
object KeystoneFontFamilies {
    val Display = FontFamily.SansSerif // Instrument Sans
    val Headline = FontFamily.SansSerif // Instrument Sans
    val Body = FontFamily.SansSerif // Alata
    val Label = FontFamily.SansSerif // Instrument Sans
    val Mono = FontFamily.Monospace // Source Code Pro
}

object KeystoneTypography {
    val displayLg = TextStyle(
        fontFamily = KeystoneFontFamilies.Display,
        fontWeight = FontWeight.Bold,
        fontSize = 44.sp,
        lineHeight = 52.sp,
        letterSpacing = (-0.5).sp
    )
    val displayLgMobile = TextStyle(
        fontFamily = KeystoneFontFamilies.Display,
        fontWeight = FontWeight.Bold,
        fontSize = 30.sp,
        lineHeight = 36.sp,
        letterSpacing = (-0.25).sp
    )
    val headlineLgMobile = TextStyle(
        fontFamily = KeystoneFontFamilies.Headline,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.2).sp
    )
    val headlineMd = TextStyle(
        fontFamily = KeystoneFontFamilies.Headline,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.15).sp
    )
    val headlineSm = TextStyle(
        fontFamily = KeystoneFontFamilies.Headline,
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 28.sp
    )
    val titleLg = TextStyle(
        fontFamily = KeystoneFontFamilies.Headline,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 24.sp
    )
    val titleMd = TextStyle(
        fontFamily = KeystoneFontFamilies.Headline,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    )
    val bodyLg = TextStyle(
        fontFamily = KeystoneFontFamilies.Body,
        fontWeight = FontWeight.Normal,
        fontSize = 16.sp,
        lineHeight = 24.sp
    )
    val bodyMd = TextStyle(
        fontFamily = KeystoneFontFamilies.Body,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.1.sp
    )
    val bodySm = TextStyle(
        fontFamily = KeystoneFontFamilies.Body,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.2.sp
    )
    val labelLg = TextStyle(
        fontFamily = KeystoneFontFamilies.Label,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.1.sp
    )
    val labelMd = TextStyle(
        fontFamily = KeystoneFontFamilies.Label,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.2.sp
    )
    val labelSm = TextStyle(
        fontFamily = KeystoneFontFamilies.Label,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        letterSpacing = 0.3.sp
    )
    val monoMd = TextStyle(
        fontFamily = KeystoneFontFamilies.Mono,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontFeatureSettings = "tnum"
    )

    val Material3Typography = Typography(
        displayLarge = displayLgMobile,
        headlineLarge = headlineLgMobile,
        headlineMedium = headlineMd,
        headlineSmall = headlineSm,
        titleLarge = titleLg,
        titleMedium = titleMd,
        bodyLarge = bodyLg,
        bodyMedium = bodyMd,
        bodySmall = bodySm,
        labelLarge = labelLg,
        labelMedium = labelMd,
        labelSmall = labelSm
    )
}
