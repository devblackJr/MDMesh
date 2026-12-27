package com.mdm.agent.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mdm.agent.BuildConfig
import com.mdm.agent.R
import com.mdm.agent.ui.theme.ExclusiveUnlockColors
import com.mdm.agent.ui.theme.ExclusiveUnlockTheme
import com.mdm.agent.ui.theme.ExclusiveUnlockWordmark
import com.mdm.agent.ui.theme.PlusJakartaSansFamily
import com.mdm.agent.ui.theme.TechnicalTextStyles
import java.text.DateFormat
import java.util.Date

/**
 * Material Design 3 obsidian dark Status screen built in Jetpack Compose.
 * Reuses [StatusUiState] verbatim and keeps all feedback inline (no Toasts).
 */
@Composable
fun StatusComposeScreen(
    state: StatusUiState,
    brandStyle: BrandStyleSpec = remember { BrandVisualStyle.current() },
    onReturn: () -> Unit,
    onCopy: (StatusCopy.Target) -> Unit,
    onManualEnroll: (String) -> Unit,
    onManualInputChanged: () -> Unit,
) {
    ExclusiveUnlockTheme(cardCornerRadius = brandStyle.cardCorner) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Brush.verticalGradient(brandStyle.wallpaperGradient)),
        ) {
            AmbientObsidianGlow(modifier = Modifier.fillMaxSize())

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .statusBarsPadding()
                    .navigationBarsPadding()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 22.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .widthIn(max = 520.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    // Header: Exclusive Unlock brand mark + active OEM skin indicator
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        ExclusiveUnlockWordmark(
                            subtitle = stringResource(R.string.status_subtitle).uppercase(),
                            markSize = 40.dp,
                        )
                        StatusPill(
                            label = brandStyle.uiName,
                            active = false,
                            accentDot = brandStyle.accentColor,
                        )
                    }

                    // Device Status Card
                    ObsidianCard(cornerRadius = brandStyle.cardCorner) {
                        if (state.deviceOwner) {
                            InlineCallout(
                                tone = ComposeCalloutTone.OK,
                                title = stringResource(R.string.status_managed_by),
                                body = stringResource(R.string.status_device_owner_active),
                            )
                        } else {
                            InlineCallout(
                                tone = ComposeCalloutTone.ALERT,
                                title = stringResource(R.string.status_not_managed),
                                body = stringResource(R.string.status_not_managed_body),
                            )
                        }

                        CardDivider()

                        DeviceIdSection(
                            deviceId = state.deviceId,
                            copied = state.copied == StatusCopy.Target.DEVICE_ID,
                            onCopy = { onCopy(StatusCopy.Target.DEVICE_ID) },
                        )

                        CardDivider()

                        TechnicalFactRow(
                            label = stringResource(R.string.status_label_agent_version),
                            value = stringResource(
                                R.string.status_agent_version,
                                BuildConfig.VERSION_NAME,
                                BuildConfig.VERSION_CODE,
                            ),
                        )

                        CardDivider()

                        TechnicalFactRow(
                            label = stringResource(R.string.status_label_server),
                            value = state.serverUrl,
                            copied = state.copied == StatusCopy.Target.SERVER,
                            copyDescription = stringResource(R.string.status_copy_server),
                            onCopy = { onCopy(StatusCopy.Target.SERVER) },
                        )
                    }

                    // Manual 12-char alphanumeric enrollment card
                    if (state.manualEnroll.visible) {
                        ManualEnrollCard(
                            ui = state.manualEnroll,
                            cornerRadius = brandStyle.cardCorner,
                            onSubmit = onManualEnroll,
                            onInputChanged = onManualInputChanged,
                        )
                    }

                    // Kiosk Card
                    KioskStatusCard(
                        ui = state.kiosk,
                        returnFailure = state.returnFailure,
                        cornerRadius = brandStyle.cardCorner,
                        onReturn = onReturn,
                    )
                }
            }
        }
    }
}

@Composable
private fun AmbientObsidianGlow(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(ExclusiveUnlockColors.ElectricBlue.copy(alpha = 0.22f), Color.Transparent),
                center = Offset(size.width * 0.15f, size.height * 0.08f),
                radius = size.width * 0.72f,
            ),
            radius = size.width * 0.72f,
            center = Offset(size.width * 0.15f, size.height * 0.08f),
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(ExclusiveUnlockColors.Emerald.copy(alpha = 0.16f), Color.Transparent),
                center = Offset(size.width * 0.88f, size.height * 0.82f),
                radius = size.width * 0.68f,
            ),
            radius = size.width * 0.68f,
            center = Offset(size.width * 0.88f, size.height * 0.82f),
        )
    }
}

@Composable
private fun ObsidianCard(
    cornerRadius: androidx.compose.ui.unit.Dp,
    accentBorder: Boolean = false,
    content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit,
) {
    val shape = RoundedCornerShape(cornerRadius)
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .then(
                if (accentBorder) {
                    Modifier.border(1.dp, ExclusiveUnlockColors.BrandAccentBorder, shape)
                } else {
                    Modifier.border(1.dp, ExclusiveUnlockColors.BorderSubtle, shape)
                },
            ),
        shape = shape,
        color = ExclusiveUnlockColors.ObsidianSurface.copy(alpha = 0.94f),
        tonalElevation = 0.dp,
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            content = content,
        )
    }
}

@Composable
private fun CardDivider() {
    HorizontalDivider(color = ExclusiveUnlockColors.BorderSubtle, thickness = 1.dp)
}

@Composable
private fun DeviceIdSection(
    deviceId: StatusUiState.DeviceIdUi,
    copied: Boolean,
    onCopy: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val valueText = when (deviceId) {
            StatusUiState.DeviceIdUi.Loading -> stringResource(R.string.status_placeholder)
            is StatusUiState.DeviceIdUi.Known -> deviceId.id
            is StatusUiState.DeviceIdUi.Enrolling -> stringResource(R.string.status_enrolling)
        }
        TechnicalFactRow(
            label = stringResource(R.string.status_label_device_id),
            value = valueText,
            copied = copied,
            copyDescription = stringResource(R.string.status_copy_device_id),
            onCopy = if (deviceId is StatusUiState.DeviceIdUi.Known) onCopy else null,
        )

        if (deviceId is StatusUiState.DeviceIdUi.Known && deviceId.credentialsLost) {
            Text(
                text = stringResource(R.string.status_credentials_lost),
                style = MaterialTheme.typography.bodyMedium,
                color = ExclusiveUnlockColors.WarnInk,
            )
        }

        if (deviceId is StatusUiState.DeviceIdUi.Enrolling && deviceId.lastError != null) {
            val at = deviceId.lastErrorAtMs
                ?.let { DateFormat.getTimeInstance(DateFormat.SHORT).format(Date(it)) }
                .orEmpty()
            InlineCallout(
                tone = ComposeCalloutTone.WARN,
                title = stringResource(R.string.status_enrolling_error_title),
                body = stringResource(R.string.status_enrolling_error, deviceId.lastError, at),
            )
        }
    }
}

@Composable
private fun TechnicalFactRow(
    label: String,
    value: String,
    copied: Boolean = false,
    copyDescription: String? = null,
    onCopy: (() -> Unit)? = null,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = label.uppercase(),
                style = TechnicalTextStyles.Eyebrow,
                color = ExclusiveUnlockColors.TextMuted,
            )
            Text(
                text = value,
                style = TechnicalTextStyles.Value,
                color = ExclusiveUnlockColors.TextPrimary,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            if (copied) {
                Text(
                    text = stringResource(R.string.status_copied),
                    style = MaterialTheme.typography.bodySmall,
                    color = ExclusiveUnlockColors.EmeraldBright,
                )
            }
        }
        if (onCopy != null) {
            Spacer(Modifier.width(8.dp))
            IconButton(
                onClick = onCopy,
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(ExclusiveUnlockColors.ObsidianElevated),
            ) {
                Icon(
                    painter = painterResource(if (copied) R.drawable.ic_v2_check else R.drawable.ic_v2_copy),
                    contentDescription = if (copied) stringResource(R.string.status_copied) else copyDescription,
                    tint = if (copied) ExclusiveUnlockColors.EmeraldBright else ExclusiveUnlockColors.CyanBright,
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }
}

@Composable
private fun ManualEnrollCard(
    ui: StatusUiState.ManualEnrollUiState,
    cornerRadius: androidx.compose.ui.unit.Dp,
    onSubmit: (String) -> Unit,
    onInputChanged: () -> Unit,
) {
    var code by remember { mutableStateOf("") }
    var showCode by remember { mutableStateOf(false) }
    val linked = ui.successMessage != null
    val inputEnabled = !ui.enrolling && !linked

    ObsidianCard(cornerRadius = cornerRadius, accentBorder = true) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = stringResource(R.string.manual_enroll_title),
                style = MaterialTheme.typography.titleMedium,
                color = ExclusiveUnlockColors.TextPrimary,
            )
            StatusPill(
                label = stringResource(
                    if (linked) R.string.manual_enroll_pill_linked else R.string.manual_enroll_pill_pending,
                ),
                active = linked,
            )
        }

        Text(
            text = stringResource(R.string.manual_enroll_hint),
            style = MaterialTheme.typography.bodyMedium,
            color = ExclusiveUnlockColors.TextSecondary,
        )

        OutlinedTextField(
            value = code,
            onValueChange = { raw ->
                code = ManualEnrollCode.normalize(raw)
                onInputChanged()
            },
            modifier = Modifier.fillMaxWidth(),
            enabled = inputEnabled,
            singleLine = true,
            isError = ui.error != null,
            textStyle = TechnicalTextStyles.CodeInput.copy(color = ExclusiveUnlockColors.TextPrimary),
            placeholder = {
                Text(
                    text = stringResource(R.string.manual_enroll_field_hint),
                    style = TechnicalTextStyles.Value,
                    color = ExclusiveUnlockColors.TextMuted,
                )
            },
            visualTransformation = if (showCode) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(
                capitalization = KeyboardCapitalization.Characters,
                imeAction = ImeAction.Done,
            ),
            keyboardActions = KeyboardActions(
                onDone = { if (inputEnabled) onSubmit(code) },
            ),
            trailingIcon = {
                IconButton(onClick = { showCode = !showCode }, enabled = inputEnabled) {
                    Icon(
                        painter = painterResource(if (showCode) R.drawable.ic_v2_eye_off else R.drawable.ic_v2_eye),
                        contentDescription = stringResource(
                            if (showCode) R.string.manual_enroll_hide_code else R.string.manual_enroll_show_code,
                        ),
                        tint = ExclusiveUnlockColors.TextSecondary,
                        modifier = Modifier.size(18.dp),
                    )
                }
            },
            shape = RoundedCornerShape(14.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = ExclusiveUnlockColors.ObsidianElevated,
                unfocusedContainerColor = ExclusiveUnlockColors.ObsidianElevated,
                disabledContainerColor = ExclusiveUnlockColors.ObsidianElevated.copy(alpha = 0.6f),
                focusedBorderColor = ExclusiveUnlockColors.CyanBright,
                unfocusedBorderColor = ExclusiveUnlockColors.BorderStrong,
                errorBorderColor = ExclusiveUnlockColors.AlertInk,
                cursorColor = ExclusiveUnlockColors.CyanBright,
            ),
        )

        Text(
            text = stringResource(R.string.manual_enroll_counter, code.length, ManualEnrollCode.TOKEN_LENGTH),
            style = TechnicalTextStyles.Eyebrow,
            color = if (code.length == ManualEnrollCode.TOKEN_LENGTH) {
                ExclusiveUnlockColors.EmeraldBright
            } else {
                ExclusiveUnlockColors.TextMuted
            },
        )

        GradientActionButton(
            text = stringResource(if (ui.enrolling) R.string.manual_enroll_busy else R.string.manual_enroll_submit),
            enabled = inputEnabled,
            loading = ui.enrolling,
            onClick = { onSubmit(code) },
        )

        when {
            ui.successMessage != null -> InlineCallout(
                tone = ComposeCalloutTone.OK,
                title = stringResource(R.string.manual_enroll_success_title),
                body = ui.successMessage,
            )
            ui.error != null -> InlineCallout(
                tone = ComposeCalloutTone.WARN,
                title = stringResource(R.string.manual_enroll_error_title),
                body = ui.error,
            )
        }
    }
}

@Composable
private fun KioskStatusCard(
    ui: KioskCardUi,
    returnFailure: String?,
    cornerRadius: androidx.compose.ui.unit.Dp,
    onReturn: () -> Unit,
) {
    ObsidianCard(cornerRadius = cornerRadius) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = stringResource(R.string.status_label_kiosk),
                style = MaterialTheme.typography.titleMedium,
                color = ExclusiveUnlockColors.TextPrimary,
            )
            StatusPill(
                label = stringResource(ui.pill),
                active = ui.active,
            )
        }

        Text(
            text = stringResource(ui.body),
            style = MaterialTheme.typography.bodyMedium,
            color = ExclusiveUnlockColors.TextSecondary,
        )

        if (ui.returnVisible) {
            GradientActionButton(
                text = stringResource(ui.returnLabel),
                enabled = ui.returnEnabled,
                loading = ui.returning,
                onClick = onReturn,
            )
        }

        if (returnFailure != null) {
            InlineCallout(
                tone = ComposeCalloutTone.ALERT,
                title = stringResource(R.string.kiosk_return_failed_title),
                body = returnFailure,
            )
        }
    }
}

@Composable
private fun StatusPill(
    label: String,
    active: Boolean,
    accentDot: Color? = null,
) {
    val bg = if (active) ExclusiveUnlockColors.OkBg else ExclusiveUnlockColors.ObsidianElevated
    val border = if (active) ExclusiveUnlockColors.OkBorder else ExclusiveUnlockColors.BorderStrong
    val textColor = if (active) ExclusiveUnlockColors.EmeraldBright else ExclusiveUnlockColors.TextSecondary
    val dotColor = accentDot ?: if (active) ExclusiveUnlockColors.EmeraldBright else ExclusiveUnlockColors.TextMuted

    Surface(
        shape = CircleShape,
        color = bg,
        border = BorderStroke(1.dp, border),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(7.dp)
                    .clip(CircleShape)
                    .background(dotColor),
            )
            Text(
                text = label,
                fontFamily = PlusJakartaSansFamily,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = textColor,
            )
        }
    }
}

@Composable
internal fun GradientActionButton(
    text: String,
    enabled: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    loading: Boolean = false,
) {
    val shape = RoundedCornerShape(14.dp)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(48.dp)
            .clip(shape)
            .background(
                if (enabled) {
                    ExclusiveUnlockColors.BrandButtonGradient
                } else {
                    Brush.horizontalGradient(
                        listOf(
                            ExclusiveUnlockColors.ObsidianElevated,
                            ExclusiveUnlockColors.ObsidianElevated,
                        ),
                    )
                },
            )
            .clickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (loading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(16.dp),
                    strokeWidth = 2.dp,
                    color = ExclusiveUnlockColors.CyanBright,
                )
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelLarge,
                color = if (enabled) ExclusiveUnlockColors.Obsidian else ExclusiveUnlockColors.TextSecondary,
            )
        }
    }
}

private enum class ComposeCalloutTone(
    val bg: Color,
    val border: Color,
    val ink: Color,
    val iconRes: Int,
) {
    OK(ExclusiveUnlockColors.OkBg, ExclusiveUnlockColors.OkBorder, ExclusiveUnlockColors.OkInk, R.drawable.ic_v2_check),
    WARN(ExclusiveUnlockColors.WarnBg, ExclusiveUnlockColors.WarnBorder, ExclusiveUnlockColors.WarnInk, R.drawable.ic_v2_warning),
    ALERT(ExclusiveUnlockColors.AlertBg, ExclusiveUnlockColors.AlertBorder, ExclusiveUnlockColors.AlertInk, R.drawable.ic_v2_alert),
}

@Composable
private fun InlineCallout(
    tone: ComposeCalloutTone,
    title: String,
    body: String,
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        color = tone.bg,
        border = BorderStroke(1.dp, tone.border),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.Top,
        ) {
            Icon(
                painter = painterResource(tone.iconRes),
                contentDescription = null,
                tint = tone.ink,
                modifier = Modifier
                    .padding(top = 2.dp)
                    .size(16.dp),
            )
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.labelLarge,
                    color = tone.ink,
                )
                Text(
                    text = body,
                    style = MaterialTheme.typography.bodySmall,
                    color = tone.ink.copy(alpha = 0.92f),
                )
            }
        }
    }
}
