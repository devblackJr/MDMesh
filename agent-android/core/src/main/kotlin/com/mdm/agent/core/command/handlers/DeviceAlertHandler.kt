package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.action.AlertSink
import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.DeviceAction
import com.mdm.agent.proto.ProtocolJson
import kotlinx.serialization.Serializable

/** `device.alert` — show a high-priority message to the device user. */
class DeviceAlertHandler(
    private val alerts: AlertSink,
) : CommandHandler {

    override val type: String = DeviceAction.ALERT

    @Serializable
    private data class Payload(val title: String? = null, val body: String)

    override suspend fun handle(command: CommandEnvelope): CommandResult = runCatching {
        val p = command.payload?.let { ProtocolJson.json.decodeFromJsonElement(Payload.serializer(), it) }
            ?: return CommandResults.failed(command, "device.alert requires a payload")
        if (!alerts.show(p.title ?: "Message from IT", p.body)) {
            return CommandResults.failed(command, "notifications are disabled on the device")
        }
        CommandResults.done(command)
    }.getOrElse { CommandResults.failed(command, it.message ?: "alert failed") }
}
