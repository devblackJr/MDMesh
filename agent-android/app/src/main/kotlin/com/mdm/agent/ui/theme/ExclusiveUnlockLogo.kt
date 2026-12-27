package com.mdm.agent.ui.theme

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Vector lock-shield mark and gradient wordmark for Exclusive Unlock.
 */
@Composable
fun ExclusiveUnlockWordmark(
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    markSize: Dp = 36.dp,
    compact: Boolean = false,
) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 12.dp),
    ) {
        ExclusiveUnlockMark(modifier = Modifier.size(markSize))
        Column {
            Text(
                text = buildAnnotatedString {
                    withStyle(SpanStyle(color = ExclusiveUnlockColors.TextPrimary, fontWeight = FontWeight.Bold)) {
                        append("Exclusive")
                    }
                    append(" ")
                    withStyle(
                        SpanStyle(
                            brush = ExclusiveUnlockColors.BrandGradient,
                            fontWeight = FontWeight.ExtraBold,
                        ),
                    ) {
                        append("Unlock")
                    }
                },
                fontFamily = PlusJakartaSansFamily,
                fontSize = if (compact) 18.sp else 20.sp,
                letterSpacing = (-0.4).sp,
                lineHeight = if (compact) 21.sp else 24.sp,
            )
            if (!subtitle.isNullOrBlank()) {
                Text(
                    text = subtitle,
                    style = TechnicalTextStyles.Eyebrow,
                    color = ExclusiveUnlockColors.TextSecondary,
                )
            }
        }
    }
}

@Composable
fun ExclusiveUnlockMark(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        val stroke = w * 0.065f

        // Obsidian rounded base tile with luminous brand gradient border
        drawRoundRect(
            color = ExclusiveUnlockColors.ObsidianElevated,
            topLeft = Offset.Zero,
            size = Size(w, h),
            cornerRadius = CornerRadius(w * 0.28f, w * 0.28f),
        )
        drawRoundRect(
            brush = ExclusiveUnlockColors.BrandGradient,
            topLeft = Offset(stroke / 2f, stroke / 2f),
            size = Size(w - stroke, h - stroke),
            cornerRadius = CornerRadius(w * 0.26f, w * 0.26f),
            style = Stroke(width = stroke),
        )

        // Open-shackle unlock mark inside
        val shackle = Path().apply {
            moveTo(w * 0.36f, h * 0.45f)
            lineTo(w * 0.36f, h * 0.33f)
            cubicTo(w * 0.36f, h * 0.19f, w * 0.64f, h * 0.19f, w * 0.64f, h * 0.32f)
        }
        drawPath(
            path = shackle,
            brush = ExclusiveUnlockColors.BrandGradient,
            style = Stroke(width = w * 0.085f, cap = StrokeCap.Round, join = StrokeJoin.Round),
        )

        drawRoundRect(
            brush = ExclusiveUnlockColors.BrandGradient,
            topLeft = Offset(w * 0.29f, h * 0.45f),
            size = Size(w * 0.42f, h * 0.31f),
            cornerRadius = CornerRadius(w * 0.08f, w * 0.08f),
        )
        drawCircle(
            color = Color(0xFF05070B),
            radius = w * 0.052f,
            center = Offset(w * 0.50f, h * 0.605f),
        )
    }
}
