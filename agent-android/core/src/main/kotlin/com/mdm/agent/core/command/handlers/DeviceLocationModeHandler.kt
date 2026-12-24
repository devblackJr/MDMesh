package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.core.location.LocationModeStore
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.DeviceAction
import com.mdm.agent.proto.ProtocolJson
import kotlinx.serialization.Serializable

/** `device.locationMode` — switch location capture between "passive" (battery-saving), "active" and "off". */
class DeviceLocationModeHandler(
    private val store: LocationModeStore,
) : CommandHandler {

    override val type: String = DeviceAction.LOCATION_MODE

    @Serializable
    private data class Payload(val mode: String)

    override suspend fun handle(command: CommandEnvelope): CommandResult = runCatching {
        val p = command.payload?.let { ProtocolJson.json.decodeFromJsonElement(Payload.serializer(), it) }
            ?: return CommandResults.failed(command, "device.locationMode requires { mode }")
        store.set(p.mode)
        CommandResults.done(command, "location mode = ${store.get()}")
    }.getOrElse { CommandResults.failed(command, it.message ?: "location mode failed") }
}
