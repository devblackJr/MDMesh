package com.mdm.agent.core.telemetry

import com.mdm.agent.proto.TelemetrySnapshot

/** Builds the device census snapshot from the available collectors. Null only if even the
 *  always-available dynamic state can't be built (it always can). */
fun interface TelemetrySource {
    suspend fun snapshot(): TelemetrySnapshot?
}
