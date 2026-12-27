package com.mdm.agent.ui.theme

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

/**
 * Exclusive Unlock obsidian dark Material Design 3 palette.
 * High-contrast dark surfaces paired with electric blue, cyan, teal, and emerald accents.
 */
object ExclusiveUnlockColors {
    // Obsidian surfaces
    val Obsidian = Color(0xFF05070B)
    val ObsidianSurface = Color(0xFF0D131D)
    val ObsidianElevated = Color(0xFF131C2B)
    val ObsidianGlass = Color(0xFF0E1624)

    // Borders & dividers
    val BorderSubtle = Color(0xFF1D2A3F)
    val BorderStrong = Color(0xFF2B3F5E)

    // Text hierarchy
    val TextPrimary = Color(0xFFF1F6FC)
    val TextSecondary = Color(0xFF9FB0C7)
    val TextMuted = Color(0xFF6E829E)

    // Exclusive Unlock brand accents
    val ElectricBlue = Color(0xFF2563EB)
    val ElectricBlueBright = Color(0xFF3B82F6)
    val Cyan = Color(0xFF06B6D4)
    val CyanBright = Color(0xFF22D3EE)
    val Teal = Color(0xFF14B8A6)
    val TealBright = Color(0xFF2DD4BF)
    val Emerald = Color(0xFF10B981)
    val EmeraldBright = Color(0xFF34D399)

    // Semantic feedback
    val OkBg = Color(0xFF08241C)
    val OkBorder = Color(0xFF115E46)
    val OkInk = Color(0xFF34D399)

    val WarnBg = Color(0xFF241B0A)
    val WarnBorder = Color(0xFF5C4212)
    val WarnInk = Color(0xFFFBBF24)

    val AlertBg = Color(0xFF261217)
    val AlertBorder = Color(0xFF5E222E)
    val AlertInk = Color(0xFFF87171)

    // Brand gradients matching the Exclusive Unlock identity
    val BrandGradient = Brush.linearGradient(
        colors = listOf(ElectricBlueBright, Cyan, Teal, Emerald),
    )

    val BrandButtonGradient = Brush.horizontalGradient(
        colors = listOf(ElectricBlue, Cyan, Teal),
    )

    val BrandAccentBorder = Brush.linearGradient(
        colors = listOf(
            ElectricBlueBright.copy(alpha = 0.65f),
            Cyan.copy(alpha = 0.5f),
            Emerald.copy(alpha = 0.45f),
        ),
    )

    val ObsidianBackdropGradient = Brush.verticalGradient(
        colors = listOf(
            Color(0xFF081224),
            Obsidian,
            Color(0xFF061116),
        ),
    )
}

// Top-level aliases used by AppIconImage and BrandVisualStyle
val PgAccent = ExclusiveUnlockColors.CyanBright
val PgAccentSoft = Color(0xFF0A1F2E)
val EuGradientTeal = ExclusiveUnlockColors.Teal
val EuHeroGradient: List<Color> = listOf(
    ExclusiveUnlockColors.ElectricBlue,
    ExclusiveUnlockColors.Cyan,
    ExclusiveUnlockColors.Teal,
    ExclusiveUnlockColors.Emerald,
)

