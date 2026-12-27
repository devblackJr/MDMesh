package com.mdm.agent.ui

import android.graphics.Bitmap
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mdm.agent.R
import com.mdm.agent.ui.theme.ExclusiveUnlockColors
import com.mdm.agent.ui.theme.ExclusiveUnlockTheme
import com.mdm.agent.ui.theme.ExclusiveUnlockWordmark
import com.mdm.agent.ui.theme.PlusJakartaSansFamily
import com.mdm.agent.ui.theme.TechnicalTextStyles
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private const val EXIT_GESTURE_TAPS = 7
private const val EXIT_GESTURE_WINDOW_MS = 3_000L
private const val CLOCK_TICK_MS = 30_000L
private const val DOCK_MAX_ITEMS = 4

/**
 * Adaptive Material Design 3 obsidian kiosk/launcher rendered in Jetpack Compose.
 * Styled via [BrandStyleSpec] ([BrandVisualStyle]) and renders each installed app's original
 * icon via [AppIconImage].
 */
@Composable
fun KioskComposeScreen(
    screen: KioskScreen,
    backdropBitmap: Bitmap?,
    brandStyle: BrandStyleSpec,
    onOpenApp: (String) -> Unit,
    onOpenAgain: () -> Unit,
    onRequestExit: () -> Unit,
) {
    ExclusiveUnlockTheme(cardCornerRadius = brandStyle.cardCorner) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Brush.verticalGradient(brandStyle.wallpaperGradient)),
        ) {
            if (backdropBitmap != null && screen != KioskScreen.Idle) {
                Image(
                    bitmap = backdropBitmap.asImageBitmap(),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(ExclusiveUnlockColors.Obsidian.copy(alpha = 0.56f)),
                )
            } else {
                KioskAmbientGlow(
                    accent = brandStyle.accentColor,
                    modifier = Modifier.fillMaxSize(),
                )
            }

            when (screen) {
                KioskScreen.Idle -> KioskIdleContent(brandStyle = brandStyle)
                is KioskScreen.Splash -> KioskSplashContent(screen = screen, brandStyle = brandStyle)
                is KioskScreen.Grid -> KioskGridContent(
                    screen = screen,
                    brandStyle = brandStyle,
                    onOpenApp = onOpenApp,
                    onRequestExit = onRequestExit,
                )
                is KioskScreen.Hold -> KioskHoldContent(
                    brandStyle = brandStyle,
                    onOpenAgain = onOpenAgain,
                    onRequestExit = onRequestExit,
                    showExit = screen.exit == KioskExit.VISIBLE,
                )
            }

            // Secret 7-tap top-right gesture exit target
            if (screen.exit == KioskExit.GESTURE) {
                var taps by remember { mutableStateOf(0) }
                var windowStart by remember { mutableLongStateOf(0L) }
                Box(
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .size(72.dp)
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null,
                        ) {
                            val now = System.currentTimeMillis()
                            if (now - windowStart > EXIT_GESTURE_WINDOW_MS) {
                                taps = 0
                                windowStart = now
                            }
                            taps += 1
                            if (taps >= EXIT_GESTURE_TAPS) {
                                taps = 0
                                onRequestExit()
                            }
                        },
                )
            }
        }
    }
}

@Composable
private fun KioskAmbientGlow(
    accent: Color,
    modifier: Modifier = Modifier,
) {
    Canvas(modifier = modifier) {
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(ExclusiveUnlockColors.ElectricBlue.copy(alpha = 0.24f), Color.Transparent),
                center = Offset(size.width * 0.2f, size.height * 0.14f),
                radius = size.width * 0.78f,
            ),
            radius = size.width * 0.78f,
            center = Offset(size.width * 0.2f, size.height * 0.14f),
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(accent.copy(alpha = 0.22f), Color.Transparent),
                center = Offset(size.width * 0.85f, size.height * 0.45f),
                radius = size.width * 0.65f,
            ),
            radius = size.width * 0.65f,
            center = Offset(size.width * 0.85f, size.height * 0.45f),
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(ExclusiveUnlockColors.Emerald.copy(alpha = 0.18f), Color.Transparent),
                center = Offset(size.width * 0.5f, size.height * 0.92f),
                radius = size.width * 0.75f,
            ),
            radius = size.width * 0.75f,
            center = Offset(size.width * 0.5f, size.height * 0.92f),
        )
    }
}

@Composable
private fun KioskIdleContent(brandStyle: BrandStyleSpec) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        BrandAdaptiveClock(brandStyle = brandStyle)
        Spacer(Modifier.height(32.dp))
        ExclusiveUnlockWordmark(
            subtitle = stringResource(R.string.kiosk_idle_subtitle).uppercase(),
            markSize = 44.dp,
        )
    }
}

@Composable
private fun KioskSplashContent(screen: KioskScreen.Splash, brandStyle: BrandStyleSpec) {
    val label = screen.appName?.let { stringResource(R.string.kiosk_opening, it) }
        ?: stringResource(R.string.kiosk_loading)
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        CircularProgressIndicator(
            modifier = Modifier.size(40.dp),
            color = brandStyle.accentColor,
            trackColor = ExclusiveUnlockColors.BorderStrong,
            strokeWidth = 3.dp,
        )
        Spacer(Modifier.height(18.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.titleMedium,
            color = ExclusiveUnlockColors.TextPrimary,
        )
    }
}

@Composable
private fun KioskHoldContent(
    brandStyle: BrandStyleSpec,
    onOpenAgain: () -> Unit,
    onRequestExit: () -> Unit,
    showExit: Boolean,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(24.dp),
    ) {
        Surface(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth()
                .border(1.dp, ExclusiveUnlockColors.BorderStrong, RoundedCornerShape(brandStyle.cardCorner)),
            shape = RoundedCornerShape(brandStyle.cardCorner),
            color = ExclusiveUnlockColors.ObsidianSurface.copy(alpha = 0.92f),
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_v2_warning),
                    contentDescription = null,
                    tint = ExclusiveUnlockColors.WarnInk,
                    modifier = Modifier.size(34.dp),
                )
                Text(
                    text = stringResource(R.string.kiosk_hold_title),
                    style = MaterialTheme.typography.titleLarge,
                    color = ExclusiveUnlockColors.TextPrimary,
                )
                Text(
                    text = stringResource(R.string.kiosk_hold_message),
                    style = MaterialTheme.typography.bodyMedium,
                    color = ExclusiveUnlockColors.TextSecondary,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(6.dp))
                GradientActionButton(
                    text = stringResource(R.string.kiosk_hold_retry),
                    enabled = true,
                    onClick = onOpenAgain,
                )
            }
        }

        if (showExit) {
            ExitKioskPill(
                onClick = onRequestExit,
                modifier = Modifier.align(Alignment.BottomCenter),
            )
        }
    }
}

@Composable
private fun KioskGridContent(
    screen: KioskScreen.Grid,
    brandStyle: BrandStyleSpec,
    onOpenApp: (String) -> Unit,
    onRequestExit: () -> Unit,
) {
    val context = LocalContext.current
    val allApps = screen.apps.orEmpty()
    val dockApps = allApps.take(DOCK_MAX_ITEMS)
    val iconShape = brandStyle.iconShape()
    val iconDp = when (screen.iconSize) {
        IconSize.LARGE -> 68.dp
        IconSize.MEDIUM -> 58.dp
        IconSize.SMALL -> 52.dp
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 18.dp),
    ) {
        Spacer(Modifier.height(10.dp))

        // Top header bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            ExclusiveUnlockWordmark(markSize = 30.dp, compact = true)
            Surface(
                shape = CircleShape,
                color = Color.White.copy(alpha = 0.08f),
                border = BorderStroke(1.dp, Color.White.copy(alpha = brandStyle.dockBorderAlpha)),
            ) {
                Text(
                    text = "${brandStyle.uiName} · ${brandStyle.iconShapeKind.label}",
                    style = TechnicalTextStyles.Eyebrow,
                    color = brandStyle.accentColor,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                )
            }
        }

        Spacer(Modifier.height(18.dp))

        // Adaptive brand clock widget
        BrandAdaptiveClock(
            brandStyle = brandStyle,
            modifier = Modifier.fillMaxWidth(),
        )

        Spacer(Modifier.height(18.dp))

        screen.missingApp?.let { pkg ->
            val msg = if (pkg == context.packageName) {
                stringResource(R.string.kiosk_app_is_agent)
            } else {
                stringResource(R.string.kiosk_app_missing, pkg)
            }
            NoticeSurface(text = msg, cornerRadius = brandStyle.cardCorner)
            Spacer(Modifier.height(12.dp))
        }

        // App grid using original app icons via AppIconImage
        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            when {
                screen.apps != null && allApps.isEmpty() -> {
                    NoticeSurface(
                        text = stringResource(R.string.kiosk_empty),
                        cornerRadius = brandStyle.cardCorner,
                    )
                }
                else -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(
                            if (screen.iconSize == IconSize.LARGE) 3 else brandStyle.defaultColumnsCompact,
                        ),
                        contentPadding = PaddingValues(vertical = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(18.dp),
                    ) {
                        items(allApps, key = { it.packageName }) { app ->
                            KioskAppTile(
                                app = app,
                                iconDp = iconDp,
                                iconShape = iconShape,
                                accentSoftColor = brandStyle.accentSoftColor,
                                onClick = { onOpenApp(app.packageName) },
                            )
                        }
                    }
                }
            }
        }

        // Frosted glass dock using exact brandStyle.dockCorner / dockGlassAlpha / dockBorderAlpha
        if (dockApps.isNotEmpty()) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = if (screen.exit == KioskExit.VISIBLE) 10.dp else 16.dp)
                    .border(
                        1.dp,
                        Color.White.copy(alpha = brandStyle.dockBorderAlpha),
                        RoundedCornerShape(brandStyle.dockCorner),
                    ),
                shape = RoundedCornerShape(brandStyle.dockCorner),
                color = Color.White.copy(alpha = brandStyle.dockGlassAlpha),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    dockApps.forEach { app ->
                        AppIconImage(
                            packageName = app.packageName,
                            contentDescription = app.label,
                            size = iconDp - 4.dp,
                            shape = iconShape,
                            backgroundColor = brandStyle.accentSoftColor,
                            modifier = Modifier.clickable { onOpenApp(app.packageName) },
                        )
                    }
                }
            }
        }

        if (screen.exit == KioskExit.VISIBLE) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                contentAlignment = Alignment.Center,
            ) {
                ExitKioskPill(onClick = onRequestExit)
            }
        }
    }
}

@Composable
private fun BrandAdaptiveClock(
    brandStyle: BrandStyleSpec,
    modifier: Modifier = Modifier,
) {
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(CLOCK_TICK_MS)
            now = System.currentTimeMillis()
        }
    }
    val date = remember(now) { Date(now) }
    val hour = remember(date) { SimpleDateFormat("HH", Locale.getDefault()).format(date) }
    val minute = remember(date) { SimpleDateFormat("mm", Locale.getDefault()).format(date) }
    val dateLabel = remember(date) { SimpleDateFormat("EEE, d MMM", Locale.getDefault()).format(date) }
    val heroBrush = remember(brandStyle.headerGradient) {
        Brush.linearGradient(colors = brandStyle.headerGradient)
    }

    when (brandStyle.clockWidgetStyle) {
        BrandClockWidgetStyle.ONE_UI_CENTERED -> Column(
            modifier = modifier,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "$hour:$minute",
                style = TechnicalTextStyles.ClockDigits,
                color = ExclusiveUnlockColors.TextPrimary,
            )
            Text(
                text = dateLabel,
                style = MaterialTheme.typography.labelMedium,
                color = brandStyle.accentColor,
            )
        }

        BrandClockWidgetStyle.HYPEROS_SPLIT -> Row(
            modifier = modifier.padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = "$hour:$minute",
                fontFamily = PlusJakartaSansFamily,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 48.sp,
                letterSpacing = (-2).sp,
                color = ExclusiveUnlockColors.TextPrimary,
            )
            Surface(
                shape = RoundedCornerShape(brandStyle.controlCorner),
                color = Color.White.copy(alpha = 0.08f),
                border = BorderStroke(1.dp, Color.White.copy(alpha = brandStyle.dockBorderAlpha)),
            ) {
                Text(
                    text = dateLabel.uppercase(),
                    style = TechnicalTextStyles.Eyebrow,
                    color = brandStyle.accentColor,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                )
            }
        }

        BrandClockWidgetStyle.MOTO_RING -> Box(
            modifier = modifier,
            contentAlignment = Alignment.Center,
        ) {
            Box(
                modifier = Modifier.size(132.dp),
                contentAlignment = Alignment.Center,
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    drawCircle(
                        brush = heroBrush,
                        style = Stroke(width = 3.dp.toPx()),
                    )
                    drawCircle(
                        color = Color.White.copy(alpha = 0.06f),
                        radius = size.minDimension * 0.44f,
                    )
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = "$hour:$minute",
                        style = TechnicalTextStyles.ClockDigits.copy(fontSize = 30.sp),
                        color = ExclusiveUnlockColors.TextPrimary,
                    )
                    Text(
                        text = dateLabel.uppercase(),
                        style = TechnicalTextStyles.Eyebrow.copy(fontSize = 9.sp),
                        color = brandStyle.accentColor,
                    )
                }
            }
        }

        BrandClockWidgetStyle.MAGIC_CARD -> Surface(
            modifier = modifier.border(
                1.dp,
                Color.White.copy(alpha = brandStyle.dockBorderAlpha),
                RoundedCornerShape(brandStyle.cardCorner),
            ),
            shape = RoundedCornerShape(brandStyle.cardCorner),
            color = Color.White.copy(alpha = brandStyle.dockGlassAlpha),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(
                    text = dateLabel.uppercase(),
                    style = TechnicalTextStyles.Eyebrow,
                    color = brandStyle.accentColor,
                )
                Text(
                    text = "$hour:$minute",
                    style = TextStyle(
                        brush = heroBrush,
                        fontFamily = PlusJakartaSansFamily,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 44.sp,
                        letterSpacing = (-1.5).sp,
                    ),
                )
            }
        }

        BrandClockWidgetStyle.COLOROS_DUAL -> Row(
            modifier = modifier.padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .width(4.dp)
                    .height(50.dp)
                    .clip(CircleShape)
                    .background(heroBrush),
            )
            Column {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(
                        text = hour,
                        style = TextStyle(
                            color = brandStyle.accentColor,
                            fontFamily = PlusJakartaSansFamily,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 44.sp,
                            letterSpacing = (-1.5).sp,
                        ),
                    )
                    Text(
                        text = ":$minute",
                        fontFamily = PlusJakartaSansFamily,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 44.sp,
                        letterSpacing = (-1.5).sp,
                        color = ExclusiveUnlockColors.TextPrimary,
                    )
                }
                Text(
                    text = dateLabel,
                    style = MaterialTheme.typography.labelMedium,
                    color = brandStyle.accentColor,
                )
            }
        }

        BrandClockWidgetStyle.ORIGIN_TILE -> Surface(
            modifier = modifier.border(
                1.dp,
                Color.White.copy(alpha = brandStyle.dockBorderAlpha),
                RoundedCornerShape(brandStyle.cardCorner),
            ),
            shape = RoundedCornerShape(brandStyle.cardCorner),
            color = Color.White.copy(alpha = brandStyle.dockGlassAlpha),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 14.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "$hour:$minute",
                    style = TechnicalTextStyles.ClockDigits.copy(fontSize = 42.sp),
                    color = ExclusiveUnlockColors.TextPrimary,
                )
                Surface(
                    shape = RoundedCornerShape(brandStyle.controlCorner),
                    color = brandStyle.accentSoftColor,
                ) {
                    Text(
                        text = dateLabel,
                        style = TechnicalTextStyles.Eyebrow,
                        color = brandStyle.accentColor,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    )
                }
            }
        }

        BrandClockWidgetStyle.PIXEL_AT_A_GLANCE -> Column(
            modifier = modifier.padding(horizontal = 4.dp),
            horizontalAlignment = Alignment.Start,
        ) {
            Text(
                text = dateLabel,
                style = MaterialTheme.typography.labelLarge,
                color = brandStyle.accentColor,
            )
            Text(
                text = "$hour:$minute",
                fontFamily = PlusJakartaSansFamily,
                fontWeight = FontWeight.Light,
                fontSize = 52.sp,
                letterSpacing = (-1.5).sp,
                color = ExclusiveUnlockColors.TextPrimary,
            )
        }
    }
}

@Composable
private fun KioskAppTile(
    app: KioskApp,
    iconDp: Dp,
    iconShape: Shape,
    accentSoftColor: Color,
    onClick: () -> Unit,
) {
    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 4.dp, horizontal = 2.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        AppIconImage(
            packageName = app.packageName,
            contentDescription = app.label,
            size = iconDp,
            shape = iconShape,
            backgroundColor = accentSoftColor,
        )
        Text(
            text = app.label,
            style = MaterialTheme.typography.bodySmall,
            color = ExclusiveUnlockColors.TextPrimary,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun NoticeSurface(text: String, cornerRadius: Dp) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(cornerRadius),
        color = ExclusiveUnlockColors.ObsidianSurface.copy(alpha = 0.88f),
        border = BorderStroke(1.dp, ExclusiveUnlockColors.BorderStrong),
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.bodyMedium,
            color = ExclusiveUnlockColors.TextSecondary,
            modifier = Modifier.padding(16.dp),
        )
    }
}

@Composable
private fun ExitKioskPill(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.clickable(onClick = onClick),
        shape = CircleShape,
        color = ExclusiveUnlockColors.ObsidianGlass.copy(alpha = 0.82f),
        border = BorderStroke(1.dp, ExclusiveUnlockColors.BorderStrong),
    ) {
        Text(
            text = stringResource(R.string.kiosk_exit_button),
            style = MaterialTheme.typography.labelLarge,
            color = ExclusiveUnlockColors.TextPrimary,
            modifier = Modifier.padding(horizontal = 22.dp, vertical = 10.dp),
        )
    }
}
