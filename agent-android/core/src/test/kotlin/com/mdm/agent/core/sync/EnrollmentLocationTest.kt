package com.mdm.agent.core.sync

import com.mdm.agent.core.command.CommandDispatcher
import com.mdm.agent.core.install.InstallIntegrityPolicy
import com.mdm.agent.core.telemetry.EventSink
import com.mdm.agent.core.telemetry.TelemetryAssembler
import com.mdm.agent.core.telemetry.TelemetrySource
import com.mdm.agent.proto.DynamicState
import com.mdm.agent.proto.TelemetryEventDto
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

class EnrollmentLocationTest {
    private fun coordinator(
        api: FakeMdmApi,
        telemetry: TelemetrySource,
    ): CheckInCoordinator {
        val identity = FakeIdentity(initialId = "dev-1", initialSecret = "sek-1")
        val events = object : EventSink {
            override fun record(type: String, detail: String?) = Unit
            override fun drain(max: Int) = emptyList<TelemetryEventDto>()
            override fun restore(events: List<TelemetryEventDto>) = Unit
        }
        return CheckInCoordinator(
            api, EnrollmentManager(api, identity, FakeTokenProvider("t"), FakeCapabilitySource(), events),
            identity, FakeCapabilitySource(), CommandDispatcher(emptyList()), PendingResults(), { null }, telemetry,
            events, InstallIntegrityPolicy(),
        )
    }

    @Test
    fun `enrolment telemetry frees the caller thread to deliver location callbacks`() {
        val executor = Executors.newSingleThreadExecutor()
        executor.asCoroutineDispatcher().use { main ->
            val callback = CountDownLatch(1)
            var completed = false
            runBlocking(main) {
                val source = TelemetryAssembler(
                    hardware = { error("no hardware") }, identity = { error("no identity") },
                    security = { error("no security") }, dynamic = {
                        executor.execute { callback.countDown() }
                        completed = callback.await(2, TimeUnit.SECONDS)
                        DynamicState(
                            batteryPct = 50, batteryHealth = "good", batteryTempC = 25.0, batteryVoltageMv = 4000,
                            chargingSource = "none", freeStorageBytes = 1, freeRamBytes = 1, networkType = "wifi",
                            screenOn = true, locked = false, kioskActive = false, uptimeMs = 1, lastBootAt = 1,
                        )
                    },
                )
                coordinator(FakeMdmApi(), source).runOnce()
            }
            assertTrue("location callback must run while telemetry awaits it", completed)
        }
    }
}
