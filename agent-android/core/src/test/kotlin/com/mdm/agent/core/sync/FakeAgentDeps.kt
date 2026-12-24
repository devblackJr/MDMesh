package com.mdm.agent.core.sync

import com.mdm.agent.core.capability.CapabilitySource
import com.mdm.agent.core.net.MdmApi
import com.mdm.agent.core.net.ResponseEnvelope
import com.mdm.agent.core.store.DeviceIdentity
import com.mdm.agent.core.store.EnrollTokenProvider
import com.mdm.agent.proto.AgentCheckInRequest
import com.mdm.agent.proto.AgentCheckInResponse
import com.mdm.agent.proto.AgentEnrollRequest
import com.mdm.agent.proto.AgentEnrollResponse
import com.mdm.agent.proto.AgentInfo
import com.mdm.agent.proto.Capabilities
import com.mdm.agent.proto.CapabilityMatrix
import com.mdm.agent.proto.DeviceAgentUpdateResponse
import com.mdm.agent.proto.DeviceApiAckResponse
import com.mdm.agent.proto.DeviceCommandStatusRequest
import com.mdm.agent.proto.DeviceHeartbeatRequest
import com.mdm.agent.proto.DeviceInfo
import com.mdm.agent.proto.DeviceLocationRequest
import com.mdm.agent.proto.DevicePolicyResponse
import com.mdm.agent.proto.DevicePolicyStatusRequest
import com.mdm.agent.proto.DeviceResetStatusRequest
import kotlinx.coroutines.CompletableDeferred

/** Shared fakes for the sync/enroll unit tests. Pure JVM — no Android. */

/** No-op event sink for tests that don't assert on events. */
object NoopEventSink : com.mdm.agent.core.telemetry.EventSink {
    override fun record(type: String, detail: String?) {}
    override fun drain(max: Int): List<com.mdm.agent.proto.TelemetryEventDto> = emptyList()
    override fun restore(events: List<com.mdm.agent.proto.TelemetryEventDto>) {}
}

class FakeIdentity(
    initialId: String? = null,
    initialSecret: String? = null,
) : DeviceIdentity {
    private var idValue: String? = initialId
    private var secretValue: String? = initialSecret
    var saveCount = 0
        private set

    override suspend fun current(): String? = idValue
    override suspend fun secret(): String? = secretValue
    override suspend fun saveCredentials(id: String, secret: String?) {
        idValue = id
        secretValue = secret
        saveCount++
    }
}

class FakeTokenProvider(private val token: String?, private val attempt: String? = null) : EnrollTokenProvider {
    val attemptRequests = mutableListOf<String>()
    var attemptCleared = 0
        private set
    override suspend fun token(): String? = token
    override suspend fun enrollAttempt(token: String): String? {
        attemptRequests += token
        return attempt
    }
    override suspend fun clearEnrollAttempt() {
        attemptCleared++
    }
    var resumable = false
    /** The stored lost-credentials mark, or null. */
    var credentialsLostMark: Long? = null
    val credentialsLost: Boolean get() = credentialsLostMark != null
    var lostWrites = 0
        private set
    override suspend fun setAttemptResumable(resumable: Boolean) {
        this.resumable = resumable
    }
    override suspend fun setCredentialsLost(mark: Long?) {
        lostWrites++
        credentialsLostMark = mark
    }
    override suspend fun credentialsLostMark(): Long? = credentialsLostMark
    override suspend fun resumableAttempt(token: String): String? =
        if (attemptCleared == 0 && resumable) attempt else null
}

class FakeCapabilitySource(
    private val capabilities: Capabilities = Capabilities(policy = listOf("wifi")),
) : CapabilitySource {
    override fun matrix(deviceId: String): CapabilityMatrix = CapabilityMatrix(
        agent = AgentInfo(version = "0.1.0", packageName = "com.mdm.agent"),
        device = DeviceInfo(id = deviceId, androidSdkInt = 34, isDeviceOwner = true),
        capabilities = capabilities,
    )
}

/** Records calls and returns scripted responses (or throws). */
class FakeMdmApi : MdmApi {
    var enrollResponse: ResponseEnvelope<AgentEnrollResponse> =
        ResponseEnvelope(status = "OK", data = AgentEnrollResponse(deviceId = "srv-1", deviceSecret = "sek-1"))
    var checkInResponse: ResponseEnvelope<AgentCheckInResponse> =
        ResponseEnvelope(status = "OK", data = AgentCheckInResponse())
    var checkInThrows: Throwable? = null

    /** When set, calls suspend until the gate completes — lets tests hold a request in flight. */
    var enrollGate: CompletableDeferred<Unit>? = null
    var checkInGate: CompletableDeferred<Unit>? = null

    val enrollRequests = mutableListOf<AgentEnrollRequest>()
    /** When set, enroll throws it (after recording the request): a request the server may have handled. */
    var enrollThrows: Throwable? = null
    val checkInRequests = mutableListOf<AgentCheckInRequest>()
    val checkInAuth = mutableListOf<String>()

    var agentUpdateResponse: ResponseEnvelope<DeviceAgentUpdateResponse> =
        ResponseEnvelope(status = "OK", data = DeviceAgentUpdateResponse())
    var policyResponse: ResponseEnvelope<DevicePolicyResponse> =
        ResponseEnvelope(status = "OK", data = DevicePolicyResponse())
    var ackResponse: ResponseEnvelope<DeviceApiAckResponse> =
        ResponseEnvelope(status = "OK", data = DeviceApiAckResponse())

    val commandStatusRequests = mutableListOf<DeviceCommandStatusRequest>()
    val heartbeatRequests = mutableListOf<DeviceHeartbeatRequest>()
    val locationRequests = mutableListOf<DeviceLocationRequest>()
    val policyStatusRequests = mutableListOf<DevicePolicyStatusRequest>()
    val resetStatusRequests = mutableListOf<DeviceResetStatusRequest>()

    override suspend fun agentUpdate(
        authorization: String,
        currentVersion: String?,
        versionCode: Int?,
    ): ResponseEnvelope<DeviceAgentUpdateResponse> = agentUpdateResponse

    override suspend fun enroll(request: AgentEnrollRequest): ResponseEnvelope<AgentEnrollResponse> {
        enrollRequests += request
        enrollGate?.await()
        enrollThrows?.let { throw it }
        return enrollResponse
    }

    override suspend fun checkIn(
        authorization: String,
        request: AgentCheckInRequest,
    ): ResponseEnvelope<AgentCheckInResponse> {
        checkInAuth += authorization
        checkInRequests += request
        checkInGate?.await()
        checkInThrows?.let { throw it }
        return checkInResponse
    }

    override suspend fun commandStatus(
        authorization: String,
        request: DeviceCommandStatusRequest,
    ): ResponseEnvelope<DeviceApiAckResponse> {
        commandStatusRequests += request
        return ackResponse
    }

    override suspend fun heartbeat(
        authorization: String,
        request: DeviceHeartbeatRequest,
    ): ResponseEnvelope<DeviceApiAckResponse> {
        heartbeatRequests += request
        return ackResponse
    }

    override suspend fun location(
        authorization: String,
        request: DeviceLocationRequest,
    ): ResponseEnvelope<DeviceApiAckResponse> {
        locationRequests += request
        return ackResponse
    }

    override suspend fun policy(
        authorization: String,
    ): ResponseEnvelope<DevicePolicyResponse> = policyResponse

    override suspend fun policyStatus(
        authorization: String,
        request: DevicePolicyStatusRequest,
    ): ResponseEnvelope<DeviceApiAckResponse> {
        policyStatusRequests += request
        return ackResponse
    }

    override suspend fun resetStatus(
        authorization: String,
        request: DeviceResetStatusRequest,
    ): ResponseEnvelope<DeviceApiAckResponse> {
        resetStatusRequests += request
        return ackResponse
    }
}
