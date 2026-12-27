package com.mdm.agent.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

private val ExclusiveUnlockDarkColorScheme = darkColorScheme(
    primary = ExclusiveUnlockColors.CyanBright,
    onPrimary = ExclusiveUnlockColors.Obsidian,
    primaryContainer = Color(0xFF0A2A3B),
    onPrimaryContainer = ExclusiveUnlockColors.CyanBright,
    secondary = ExclusiveUnlockColors.TealBright,
    onSecondary = ExclusiveUnlockColors.Obsidian,
    secondaryContainer = Color(0xFF0A2927),
    onSecondaryContainer = ExclusiveUnlockColors.TealBright,
    tertiary = ExclusiveUnlockColors.EmeraldBright,
    onTertiary = ExclusiveUnlockColors.Obsidian,
    tertiaryContainer = ExclusiveUnlockColors.OkBg,
    onTertiaryContainer = ExclusiveUnlockColors.EmeraldBright,
    background = ExclusiveUnlockColors.Obsidian,
    onBackground = ExclusiveUnlockColors.TextPrimary,
    surface = ExclusiveUnlockColors.ObsidianSurface,
    onSurface = ExclusiveUnlockColors.TextPrimary,
    surfaceVariant = ExclusiveUnlockColors.ObsidianElevated,
    onSurfaceVariant = ExclusiveUnlockColors.TextSecondary,
    outline = ExclusiveUnlockColors.BorderStrong,
    outlineVariant = ExclusiveUnlockColors.BorderSubtle,
    error = ExclusiveUnlockColors.AlertInk,
    onError = ExclusiveUnlockColors.Obsidian,
    errorContainer = ExclusiveUnlockColors.AlertBg,
    onErrorContainer = ExclusiveUnlockColors.AlertInk,
)

private fun adaptiveShapes(cardRadius: Dp): Shapes = Shapes(
    small = RoundedCornerShape((cardRadius * 0.45f).coerceAtLeast(8.dp)),
    medium = RoundedCornerShape((cardRadius * 0.65f).coerceAtLeast(12.dp)),
    large = RoundedCornerShape(cardRadius),
    extraLarge = RoundedCornerShape(cardRadius + 4.dp),
)

/**
 * Material Design 3 obsidian dark theme for Exclusive Unlock.
 * [cardCornerRadius] adapts automatically to the detected OEM skin on the launcher and status cards.
 */
@Composable
fun ExclusiveUnlockTheme(
    cardCornerRadius: Dp = 20.dp,
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = ExclusiveUnlockDarkColorScheme,
        typography = ExclusiveUnlockTypography,
        shapes = adaptiveShapes(cardCornerRadius),
        content = content,
    )
}
