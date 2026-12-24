package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult

/**
 * `config.sync` — triggers a full reconcile. No payload. Since the sync loop *is*
 * the reconcile, simply acknowledging is correct; the next check-in carries the
 * fresh matrix.
 */
class ConfigSyncHandler : CommandHandler {

    override val type: String = "config.sync"

    override suspend fun handle(command: CommandEnvelope): CommandResult =
        CommandResults.done(command, "reconcile acknowledged")
}
