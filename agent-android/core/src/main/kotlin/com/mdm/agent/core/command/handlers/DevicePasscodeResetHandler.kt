package com.mdm.agent.core.command.handlers

import android.os.Build
import com.mdm.agent.core.action.ResetPasswordTokenStore
import com.mdm.agent.core.command.CommandHandler
import com.mdm.agent.core.command.CommandResults
import com.mdm.agent.policy.wifi.DpmHandle
import com.mdm.agent.proto.CommandEnvelope
import com.mdm.agent.proto.CommandResult
import com.mdm.agent.proto.DeviceAction
import com.mdm.agent.proto.ProtocolJson
import kotlinx.serialization.Serializable

/** `device.passcodeReset` — set or clear the device passcode via the DO reset token (API 26+). */
class DevicePasscodeResetHandler(
    private val handle: DpmHandle,
    private val tokenStore: ResetPasswordTokenStore,
) : CommandHandler {

    override val type: String = DeviceAction.PASSCODE_RESET

    @Serializable
    private data class Payload(val newPassword: String? = null)

    override suspend fun handle(command: CommandEnvelope): CommandResult = runCatching {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return CommandResults.unsupported(command, "passcode reset needs API 26+")
        }
        val token = tokenStore.token()
            ?: return CommandResults.failed(command, "no reset-password token provisioned")
        val pwd = command.payload
            ?.let { ProtocolJson.json.decodeFromJsonElement(Payload.serializer(), it) }
            ?.newPassword ?: ""
        val ok = handle.dpm.resetPasswordWithToken(handle.admin, pwd, token, 0)
        if (ok) CommandResults.done(command) else CommandResults.failed(command, "resetPasswordWithToken rejected")
    }.getOrElse { CommandResults.failed(command, it.message ?: "passcode reset failed") }
}
