package com.mdm.agent.core.command

import android.content.ComponentName
import com.mdm.agent.core.command.handlers.AppInstallHandler
import com.mdm.agent.core.kiosk.FakeController
import com.mdm.agent.core.kiosk.FakeGuardDevice
import com.mdm.agent.core.kiosk.FakeHome
import com.mdm.agent.core.kiosk.KioskApplier
import com.mdm.agent.core.kiosk.KioskGuard
import com.mdm.agent.core.kiosk.LoggedRecords
import com.mdm.agent.core.store.InMemoryConfigStateStore
import com.mdm.agent.core.store.InMemoryKioskStateStore
import com.mdm.agent.kiosk.KioskResult
import com.mdm.agent.kiosk.OverlayReads
import com.mdm.agent.proto.KioskApplyPayload
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** A kiosk app installed while the device is in kiosk is protected by the install itself, not by a later apply. */
class AppInstallKioskTest {
    @Test fun `the after-install steps protect a kiosk app installed in kiosk`() = runTest {
        val d = FakeGuardDevice(apps = mutableMapOf("com.a" to emptyList()))
        val store = InMemoryKioskStateStore()
        val kiosk = KioskApplier(
            FakeController(KioskResult.Ok), store, FakeHome(), ComponentName("com.mdm.agent", "b"),
            guard = KioskGuard(d, LoggedRecords(d), "com.mdm.agent", overlays = OverlayReads.None) { true },
        ) { true }
        kiosk.enter(KioskApplyPayload(mode = "launcher", allowedPackages = listOf("com.a", "com.new")))
        assertEquals("not installed yet", setOf("com.a"), d.uninstallBlocked)
        d.apps["com.new"] = emptyList()
        val rules = mutableListOf<String>()
        val config = InMemoryConfigStateStore()
        AppInstallHandler.afterInstall(config, { rules += it }, kiosk)("com.new")
        assertEquals(listOf("com.new"), rules)
        assertTrue("com.new" in d.uninstallBlocked)
        assertEquals("noted as MDMesh's", setOf("com.new"), config.installedByAgent)
    }
}
