package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.core.kiosk.KioskApplier
import com.mdm.agent.kiosk.KioskResult
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult

/**
 * `kiosk.exit` — release COSU lock-task (clear allowlist + persistent-HOME claim). On success the
 * persisted kiosk payload is cleared (see KioskApplier) so the agent does not re-enter kiosk on next boot,
 * and the launcher is brought forward so it unpins and drops to its idle screen immediately.
 */
class KioskExitHandler(private val applier: KioskApplier) : CommandHandler {
    override val type: String = "kiosk.exit"
    override suspend fun handle(command: CommandEnvelope): CommandResult = when (val r = applier.exit()) {
        KioskResult.Ok -> CommandResults.done(command)
        KioskResult.Unsupported -> CommandResults.unsupported(command, "kiosk unsupported on this device")
        is KioskResult.Failed -> CommandResults.failed(command, r.reason)
    }
}
