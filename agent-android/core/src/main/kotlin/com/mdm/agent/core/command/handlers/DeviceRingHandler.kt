package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.action.RingController
import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.DeviceAction
import com.mdm.agent.proto.ProtocolJson
import kotlinx.serialization.Serializable

/** `device.ring` — play a loud locate tone for `durationMs` (default 30s). */
class DeviceRingHandler(
    private val ring: RingController,
) : CommandHandler {

    override val type: String = DeviceAction.RING

    @Serializable
    private data class Payload(val durationMs: Long? = null)

    override suspend fun handle(command: CommandEnvelope): CommandResult = runCatching {
        val dur = command.payload
            ?.let { ProtocolJson.json.decodeFromJsonElement(Payload.serializer(), it) }
            ?.durationMs ?: 30_000L
        ring.start(dur)
        CommandResults.done(command)
    }.getOrElse { CommandResults.failed(command, it.message ?: "ring failed") }
}
