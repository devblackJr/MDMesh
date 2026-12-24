package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.action.RingController
import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.DeviceAction

/** `device.ringStop` — silence an active locate tone. */
class DeviceRingStopHandler(
    private val ring: RingController,
) : CommandHandler {

    override val type: String = DeviceAction.RING_STOP

    override suspend fun handle(command: CommandEnvelope): CommandResult = runCatching {
        ring.stop()
        CommandResults.done(command)
    }.getOrElse { CommandResults.failed(command, it.message ?: "ring stop failed") }
}
