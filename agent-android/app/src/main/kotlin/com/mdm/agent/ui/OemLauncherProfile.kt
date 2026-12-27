package com.mdm.agent.ui

import android.os.Build
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

/**
 * Adaptive launcher/kiosk visual profile per Android OEM skin.
 * Automatically adjusts corner radii, icon geometry, clock layout, and dock glass opacity
 * based on `Build.MANUFACTURER` and `Build.BRAND`.
 */
enum class OemSkin(
    val displayName: String,
    val cardRadiusDp: Int,
    val dockRadiusDp: Int,
    val iconShapeKind: IconShapeKind,
    val clockStyle: LauncherClockStyle,
    val dockGlassAlpha: Float,
    val gridColumns: Int,
) {
    ONE_UI(
        displayName = "One UI",
        cardRadiusDp = 26,
        dockRadiusDp = 30,
        iconShapeKind = IconShapeKind.SQUIRCLE,
        clockStyle = LauncherClockStyle.STACKED_CENTER,
        dockGlassAlpha = 0.62f,
        gridColumns = 4,
    ),
    HYPER_OS(
        displayName = "HyperOS",
        cardRadiusDp = 24,
        dockRadiusDp = 28,
        iconShapeKind = IconShapeKind.ROUNDED_SQUARE,
        clockStyle = LauncherClockStyle.EDITORIAL_LEFT,
        dockGlassAlpha = 0.50f,
        gridColumns = 4,
    ),
    HELLO_UI(
        displayName = "Hello UI",
        cardRadiusDp = 22,
        dockRadiusDp = 32,
        iconShapeKind = IconShapeKind.CIRCLE,
        clockStyle = LauncherClockStyle.CLEAN_MINIMAL,
        dockGlassAlpha = 0.38f,
        gridColumns = 4,
    ),
    MAGIC_OS(
        displayName = "MagicOS",
        cardRadiusDp = 22,
        dockRadiusDp = 26,
        iconShapeKind = IconShapeKind.SQUIRCLE,
        clockStyle = LauncherClockStyle.DUAL_ACCENT,
        dockGlassAlpha = 0.58f,
        gridColumns = 4,
    ),
    COLOR_OS(
        displayName = "ColorOS",
        cardRadiusDp = 24,
        dockRadiusDp = 28,
        iconShapeKind = IconShapeKind.PEBBLE,
        clockStyle = LauncherClockStyle.STACKED_ACCENT_BAR,
        dockGlassAlpha = 0.66f,
        gridColumns = 4,
    ),
    ORIGIN_OS(
        displayName = "OriginOS",
        cardRadiusDp = 28,
        dockRadiusDp = 30,
        iconShapeKind = IconShapeKind.ROUNDED_SQUARE,
        clockStyle = LauncherClockStyle.WIDGET_CARD,
        dockGlassAlpha = 0.72f,
        gridColumns = 4,
    ),
    GENERIC(
        displayName = "Android",
        cardRadiusDp = 20,
        dockRadiusDp = 28,
        iconShapeKind = IconShapeKind.CIRCLE,
        clockStyle = LauncherClockStyle.CLEAN_MINIMAL,
        dockGlassAlpha = 0.42f,
        gridColumns = 4,
    ),
    ;

    val cardRadius: Dp get() = cardRadiusDp.dp
    val dockRadius: Dp get() = dockRadiusDp.dp

    fun iconShape(): Shape = when (iconShapeKind) {
        IconShapeKind.CIRCLE -> CircleShape
        IconShapeKind.SQUIRCLE -> SquircleShape
        IconShapeKind.ROUNDED_SQUARE -> RoundedCornerShape(24)
        IconShapeKind.PEBBLE -> PebbleShape
    }

    companion object {
        fun detect(
            manufacturer: String = Build.MANUFACTURER.orEmpty(),
            brand: String = Build.BRAND.orEmpty(),
        ): OemSkin {
            val id = "${manufacturer.lowercase()} ${brand.lowercase()}"
            return when {
                "samsung" in id -> ONE_UI
                "xiaomi" in id || "redmi" in id || "poco" in id -> HYPER_OS
                "motorola" in id || "moto" in id -> HELLO_UI
                "honor" in id -> MAGIC_OS
                "oppo" in id || "oneplus" in id || "realme" in id -> COLOR_OS
                "vivo" in id || "iqoo" in id -> ORIGIN_OS
                else -> GENERIC
            }
        }
    }
}

enum class IconShapeKind(val label: String) {
    CIRCLE("Círculo"),
    SQUIRCLE("Squircle"),
    ROUNDED_SQUARE("Cuadrado redondeado"),
    PEBBLE("Pebble"),
}

enum class LauncherClockStyle {
    STACKED_CENTER,
    EDITORIAL_LEFT,
    CLEAN_MINIMAL,
    DUAL_ACCENT,
    STACKED_ACCENT_BAR,
    WIDGET_CARD,
}

/** Smooth continuous superellipse approximating One UI / MagicOS squircle icons. */
val SquircleShape: Shape = object : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline {
        val w = size.width
        val h = size.height
        val c = 0.08f
        val path = Path().apply {
            moveTo(0f, h * 0.5f)
            cubicTo(0f, h * c, w * c, 0f, w * 0.5f, 0f)
            cubicTo(w * (1f - c), 0f, w, h * c, w, h * 0.5f)
            cubicTo(w, h * (1f - c), w * (1f - c), h, w * 0.5f, h)
            cubicTo(w * c, h, 0f, h * (1f - c), 0f, h * 0.5f)
            close()
        }
        return Outline.Generic(path)
    }
}

/** Organic asymmetric pebble silhouette used for ColorOS adaptive styling. */
val PebbleShape: Shape = RoundedCornerShape(
    topStartPercent = 42,
    topEndPercent = 50,
    bottomEndPercent = 38,
    bottomStartPercent = 50,
)
