package com.mdm.agent.core.command.handlers

import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.core.device.AppInventoryCollector
import com.mdm.agent.proto.AppIconsRequest
import com.mdm.agent.proto.AppIconsResult
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.ProtocolJson

/**
 * `apps.icons` — render a batch of packages' launcher icons as base64 PNGs. Payload is an
 * [AppIconsRequest] (`{ packages: [...] }`); the result ([AppIconsResult]) is returned as JSON in
 * the command-result `detail`. The console requests icons in small chunks and caches them locally,
 * so this stays well within a reasonable result size.
 */
class AppIconsHandler(
    private val inventory: AppInventoryCollector,
) : CommandHandler {

    override val type: String = "apps.icons"

    override suspend fun handle(command: CommandEnvelope): CommandResult {
        val req = command.payload?.let {
            runCatching { ProtocolJson.json.decodeFromJsonElement(AppIconsRequest.serializer(), it) }
                .getOrElse { e -> return CommandResults.failed(command, "bad payload: ${e.message}") }
        } ?: AppIconsRequest()

        if (req.packages.isEmpty()) {
            return CommandResults.done(command, ProtocolJson.json.encodeToString(AppIconsResult.serializer(), AppIconsResult()))
        }
        val result = runCatching { AppIconsResult(inventory.icons(req.packages)) }
            .getOrElse { return CommandResults.failed(command, "icons failed: ${it.message}") }
        val json = ProtocolJson.json.encodeToString(AppIconsResult.serializer(), result)
        return CommandResults.done(command, json)
    }
}
