package com.mdm.agent.core.testing

import com.mdm.agent.policy.ResolvedToggles
import com.mdm.agent.policy.TogglePolicy

/** A toggle source that always resolves to [policies] (no Device-Owner flip, no probe errors). */
fun fixedToggles(vararg policies: Pair<String, TogglePolicy>): () -> ResolvedToggles =
    { ResolvedToggles(mapOf(*policies)) }
