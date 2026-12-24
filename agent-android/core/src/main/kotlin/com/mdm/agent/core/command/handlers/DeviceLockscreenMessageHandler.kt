package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.policy.wifi.DpmHandle
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.DeviceAction
import com.mdm.agent.proto.ProtocolJson
import kotlinx.serialization.Serializable

/** `device.lockscreenMessage` — set/clear the Device-Owner lock-screen info string. */
class DeviceLockscreenMessageHandler(
    private val handle: DpmHandle,
) : CommandHandler {

    override val type: String = DeviceAction.LOCKSCREEN_MESSAGE

    @Serializable
    private data class Payload(val message: String? = null)

    override suspend fun handle(command: CommandEnvelope): CommandResult = runCatching {
        val msg = command.payload
            ?.let { ProtocolJson.json.decodeFromJsonElement(Payload.serializer(), it) }
            ?.message
        handle.dpm.setDeviceOwnerLockScreenInfo(handle.admin, msg?.ifBlank { null })
        CommandResults.done(command)
    }.getOrElse { CommandResults.failed(command, it.message ?: "lockscreen message failed") }
}
