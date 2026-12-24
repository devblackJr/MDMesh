package com.mdm.agent

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.mdm.agent.ui.ManualEnrollCode
import com.mdm.agent.ui.StatusCopy
import com.mdm.agent.ui.StatusUiState
import com.mdm.agent.core.config.ConfigApplier
import com.mdm.agent.core.config.ServerConfigStore
import com.mdm.agent.core.store.ConfigStateStore
import com.mdm.agent.core.store.DeviceIdStore
import com.mdm.agent.core.store.EnrollTokenStore
import com.mdm.agent.core.store.KioskStateStore
import com.mdm.agent.core.store.configuredKiosk
import com.mdm.agent.core.sync.CheckInWorker
import com.mdm.agent.core.sync.EnrollmentManager
import com.mdm.agent.core.sync.SyncStatus
import com.mdm.agent.core.telemetry.EventLog
import com.mdm.agent.kiosk.KioskResult
import com.mdm.agent.kiosk.LockTask
import com.mdm.agent.policy.wifi.DpmHandle
import com.mdm.agent.proto.KioskApplyPayload
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.onStart
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject

/**
 * The status screen's state and its one action, Return to kiosk. Lives across rotation, so a return in progress
 * keeps the button disabled ("Returning…") and its failure stays shown, where the activity alone lost both.
 *
 * Device Owner and lock-task state are system facts with no change callback: they are read again whenever the
 * kiosk or its configuration changes (as before) and when the screen resumes ([refresh]).
 */
@HiltViewModel
class StatusViewModel @Inject constructor(
    @ApplicationContext private val app: Context,
    sources: StatusSources,
    private val dpmHandle: DpmHandle,
    private val configApplier: ConfigApplier,
    private val events: EventLog,
) : ViewModel() {

    private val serverConfig = sources.serverConfig
    private val configStore = sources.configStore
    private val enrollTokens = sources.enrollTokens
    private val enrollmentManager = sources.enrollmentManager

    private data class Facts(
        val deviceOwner: Boolean,
        val locked: Boolean,
        val configured: Boolean,
        val hasStoredToken: Boolean = false,
    )

    /** Bumped by [refresh]: the system facts are read again. */
    private val refreshes = MutableStateFlow(0)
    private val returning = MutableStateFlow(ReturnProgress())
    private val manualState = MutableStateFlow(StatusUiState.ManualEnrollUiState())
    @Volatile private var manualTokenSubmitted = false

    /** What was just copied, shown as "Copied" for a moment. */
    private val copied = MutableStateFlow<StatusCopy.Target?>(null)
    private var copiedReset: Job? = null

    /**
     * Device Owner, lock task and the configured kiosk, read again whenever the kiosk or its configuration changes
     * (entering or leaving a kiosk changes the lock-task state) and on [refresh]. Off the main thread.
     *
     * Each source stands alone (#220): the kiosk store is only a trigger and starts with one, so a store that can't be
     * read (its flow retries without emitting) never holds back the facts or the rest of the screen.
     */
    private val kioskChanges = sources.kioskStore.flow().map { }.onStart { emit(Unit) }
    private val facts = combine(configStore.configuredKioskFlow(), kioskChanges, refreshes) { _, _, _ ->
        readFacts()
    }.flowOn(Dispatchers.Default)
        .distinctUntilChanged()
        .onEach(::noteFacts)

    private var lastFacts: Facts? = null

    /** The device's state changed: an old return failure no longer applies. */
    private fun noteFacts(f: Facts) {
        val changed = lastFacts != null && lastFacts != f
        lastFacts = f
        returning.update { it.refreshed(changed) }
    }

    /** Collected only while the screen is started (WhileSubscribed), kept through a rotation. */
    val state: StateFlow<StatusUiState> = combine(
        facts,
        deviceIds(
            sources.deviceIdStore.deviceId,
            sources.enrollTokens.credentialsLostMarks,
            sources.syncStatus.lastSuccessAtMsChanges,
            sources.syncStatus.lastError,
        ).onStart { emit(StatusUiState.DeviceIdUi.Loading) }, // the id may wait for storage; the screen doesn't
        returning,
        copied,
        manualState,
    ) { f, id, r, c, m ->
        val isEnrolled = id is StatusUiState.DeviceIdUi.Known
        val showManual = ManualEnrollCode.shouldShow(
            deviceOwner = f.deviceOwner,
            isEnrolled = isEnrolled,
            hasQrToken = f.hasStoredToken && !manualTokenSubmitted,
        ) || m.enrolling || m.successMessage != null
        stateOf(f, id, r).copy(
            copied = c,
            manualEnroll = m.copy(visible = showManual),
        )
    }
        // The first frame is drawn from the facts read now, as before; the device id follows from storage.
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS), stateOf(readFacts()))

    private fun stateOf(
        f: Facts,
        id: StatusUiState.DeviceIdUi = StatusUiState.DeviceIdUi.Loading,
        r: ReturnProgress = returning.value,
    ) = StatusUiState.of(
        deviceOwner = f.deviceOwner,
        locked = f.locked,
        configured = f.configured,
        deviceId = null,
        deviceIdLoaded = false,
        lastError = null,
        lastErrorAtMs = null,
        serverUrl = serverConfig.baseUrl(),
        returning = r.running,
        returnFailure = r.failure,
    ).copy(deviceId = id)

    /** Reads the system facts again (the screen resumed, or a kiosk change may have locked or unlocked it). */
    fun refresh() {
        refreshes.value++
    }

    /** The person left the status screen (not a rotation): an old return failure is dropped. */
    fun screenLeft() {
        returning.update { it.left() }
    }

    /** Copies [target]'s value to the clipboard and shows "Copied" for a moment. */
    fun copy(target: StatusCopy.Target) {
        val clipboard = app.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        val done = StatusCopy.copy(state.value, target) { label, text ->
            clipboard.setPrimaryClip(ClipData.newPlainText(label, text))
        }
        if (!done) return
        copied.value = target
        copiedReset?.cancel()
        copiedReset = viewModelScope.launch {
            delay(COPIED_MS)
            copied.value = null
        }
    }

    /** Validates and submits a 12-character alphanumeric manual enrollment code. */
    fun submitManualToken(rawCode: String) {
        if (manualState.value.enrolling) return
        val code = ManualEnrollCode.normalize(rawCode)
        if (!ManualEnrollCode.isValid(code)) {
            manualState.update {
                it.copy(
                    error = app.getString(R.string.manual_enroll_invalid),
                    successMessage = null,
                )
            }
            return
        }
        manualTokenSubmitted = true
        manualState.value = StatusUiState.ManualEnrollUiState(visible = true, enrolling = true)
        viewModelScope.launch {
            try {
                withContext(Dispatchers.IO) {
                    enrollTokens.save(code)
                    enrollmentManager.ensureEnrolled()
                }
                CheckInWorker.scheduleAfterCurrent(app)
                manualState.value = StatusUiState.ManualEnrollUiState(
                    visible = true,
                    enrolling = false,
                    successMessage = app.getString(R.string.manual_enroll_success_body),
                )
                refresh()
            } catch (e: CancellationException) {
                throw e
            } catch (t: Throwable) {
                manualState.value = StatusUiState.ManualEnrollUiState(
                    visible = true,
                    enrolling = false,
                    error = t.message?.takeIf { it.isNotBlank() }
                        ?: app.getString(R.string.manual_enroll_error_title),
                )
            }
        }
    }

    /** Clears inline manual enrollment error as the user edits the code. */
    fun clearManualEnrollError() {
        if (manualState.value.error != null) {
            manualState.update { it.copy(error = null) }
        }
    }

    /** The kiosk Return to kiosk would enter now; null when there is none. */
    fun configuredKiosk(): KioskApplyPayload? = configStore.configuredKiosk()

    /** Enters [confirmed] (the kiosk the person confirmed); ignored while a return is already running. */
    fun returnToKiosk(confirmed: KioskApplyPayload) {
        if (returning.value.running) return
        returning.value = returning.value.started()
        viewModelScope.launch {
            try {
                // Not cancelled with the screen: stopping mid-entry could leave a partial kiosk, HOME claimed and the
                // allowlist set with nothing saved. The entry, its event and the check-in finish.
                val failure = withContext(NonCancellable) { enterConfiguredKiosk(confirmed) }
                returning.value = returning.value.finished(failure)
            } finally {
                if (returning.value.running) returning.value = returning.value.finished(null)
                refresh()
            }
        }
    }

    /** Enters the confirmed kiosk; null when it worked, else what to tell the person. */
    private suspend fun enterConfiguredKiosk(confirmed: KioskApplyPayload): String? {
        val result = runCatching { configApplier.returnToConfiguredKiosk(expected = confirmed) }.getOrElse {
            if (it is CancellationException) throw it
            KioskResult.Failed(app.getString(R.string.kiosk_return_failed))
        }
        return when (result) {
            KioskResult.Ok -> {
                events.record("kioskReturn", "returned on-device")
                // Tell the server now, so the console shows the device in kiosk without waiting for the next
                // heartbeat. After any check-in already running: that one may carry the state from before.
                CheckInWorker.scheduleAfterCurrent(app)
                null
            }
            KioskResult.Unsupported -> app.getString(R.string.kiosk_return_unsupported)
            is KioskResult.Failed -> result.reason
        }
    }

    private fun readFacts(): Facts {
        return Facts(
            deviceOwner = dpmHandle.dpm.isDeviceOwnerApp(app.packageName),
            locked = LockTask.locked(app),
            configured = configStore.configuredKiosk() != null,
            hasStoredToken = false,
        )
    }

    /** Where the status screen reads from. */
    class StatusSources @Inject constructor(
        val deviceIdStore: DeviceIdStore,
        val serverConfig: ServerConfigStore,
        val syncStatus: SyncStatus,
        val configStore: ConfigStateStore,
        val kioskStore: KioskStateStore,
        val enrollTokens: EnrollTokenStore,
        val enrollmentManager: EnrollmentManager,
    )

    companion object {
        /**
         * The Device ID as the screen shows it, kept current (#188's [DeviceIdLabel.watch]): a new value whenever the
         * stored id, the lost-credentials mark, the last success or the last error changes what is shown.
         */
        fun deviceIds(
            ids: Flow<String?>,
            marks: Flow<Long?>,
            lastSuccess: Flow<Long?>,
            lastError: Flow<SyncStatus.Failure?>,
        ): Flow<StatusUiState.DeviceIdUi> = DeviceIdLabel.watch(ids, marks, lastSuccess, lastError).map { label ->
            when (label) {
                is DeviceIdLabel.Status.Enrolled ->
                    StatusUiState.DeviceIdUi.Known(label.deviceId, label.credentialsLost)
                is DeviceIdLabel.Status.Enrolling ->
                    StatusUiState.DeviceIdUi.Enrolling(label.lastError?.message, label.lastError?.atMillis)
            }
        }.distinctUntilChanged()

        /** Keep collecting through a rotation, stop soon after the screen leaves. */
        private const val STOP_TIMEOUT_MS = 5_000L

        /** How long "Copied" shows. */
        private const val COPIED_MS = 2_000L
    }
}
