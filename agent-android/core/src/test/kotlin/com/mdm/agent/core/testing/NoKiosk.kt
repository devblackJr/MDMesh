package com.mdm.agent.core.testing

import android.content.ComponentName
import com.mdm.agent.core.kiosk.FakeController
import com.mdm.agent.core.kiosk.FakeHome
import com.mdm.agent.core.kiosk.KioskApplier
import com.mdm.agent.core.store.InMemoryKioskStateStore
import com.mdm.agent.kiosk.KioskResult

/** A kiosk that enters and exits without a device, for tests of the other configuration sections. */
fun noKiosk(): KioskApplier = KioskApplier(
    FakeController(KioskResult.Ok), InMemoryKioskStateStore(), FakeHome(), ComponentName("a", "b"),
) { false }
