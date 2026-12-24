package com.mdm.agent.core.config

import com.mdm.agent.core.install.PendingInstalls
import com.mdm.agent.core.kiosk.KioskApplier
import com.mdm.agent.core.kiosk.UserSetup
import com.mdm.agent.core.store.ConfigStateStore
import com.mdm.agent.policy.AppRuntimePermissions
import com.mdm.agent.policy.PermissionGrantLock
import com.mdm.agent.policy.ResolvedToggles
import com.mdm.agent.policy.UnsupportedAppRuntimePermissions

/** The tests' applier: [standardSections] over these device sides, so the tests run the app's list and order. */
@Suppress("LongParameterList") // One parameter per section's device side, as the tests were written.
fun ConfigApplier(
    toggles: () -> ResolvedToggles,
    kiosk: KioskApplier,
    setLocationMode: (String) -> Unit,
    store: ConfigStateStore,
    setPowerMode: (String) -> Unit = {},
    appPermissions: AppRuntimePermissions = UnsupportedAppRuntimePermissions,
    grantLock: PermissionGrantLock = PermissionGrantLock(),
    userSetup: UserSetup = UserSetup.Complete,
    installs: PendingInstalls = PendingInstalls(),
): ConfigApplier = ConfigApplier(
    toggles, kiosk, store,
    standardSections(setLocationMode, setPowerMode, store, appPermissions, grantLock, installs), userSetup,
)
