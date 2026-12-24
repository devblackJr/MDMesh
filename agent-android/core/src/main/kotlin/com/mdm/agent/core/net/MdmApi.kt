package com.mdm.agent.core.net

import com.mdm.agent.proto.AgentCheckInRequest
import com.mdm.agent.proto.AgentCheckInResponse
import com.mdm.agent.proto.AgentEnrollRequest
import com.mdm.agent.proto.AgentEnrollResponse
import com.mdm.agent.proto.DeviceAgentUpdateResponse
import com.mdm.agent.proto.DeviceApiAckResponse
import com.mdm.agent.proto.DeviceCommandStatusRequest
import com.mdm.agent.proto.DeviceHeartbeatRequest
import com.mdm.agent.proto.DeviceLocationRequest
import com.mdm.agent.proto.DevicePolicyResponse
import com.mdm.agent.proto.DevicePolicyStatusRequest
import com.mdm.agent.proto.DeviceResetStatusRequest
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Query

/**
 * Retrofit contract for the device <-> server API (`Api\DeviceApiController`).
 *
 * Calls wrap responses in the `{status, message, data}` [ResponseEnvelope].
 * Authenticated endpoints expect `Authorization: Bearer <deviceSecret>` from enrollment.
 */
interface MdmApi {

    /** `GET|HEAD api/device/agent/update` — check for a newer agent APK release. */
    @GET("api/device/agent/update")
    suspend fun agentUpdate(
        @Header("Authorization") authorization: String,
        @Query("currentVersion") currentVersion: String? = null,
        @Query("versionCode") versionCode: Int? = null,
    ): ResponseEnvelope<DeviceAgentUpdateResponse>

    /** `POST api/device/checkin` — advertise capabilities, ack prior commands, pull next batch. */
    @POST("api/device/checkin")
    suspend fun checkIn(
        @Header("Authorization") authorization: String,
        @Body request: AgentCheckInRequest,
    ): ResponseEnvelope<AgentCheckInResponse>

    /** `POST api/device/command/status` — report execution status for a command. */
    @POST("api/device/command/status")
    suspend fun commandStatus(
        @Header("Authorization") authorization: String,
        @Body request: DeviceCommandStatusRequest,
    ): ResponseEnvelope<DeviceApiAckResponse>

    /** `POST api/device/enroll` — token-gated enrollment (original payload + `enrollment_token` and `imei`). */
    @POST("api/device/enroll")
    suspend fun enroll(@Body request: AgentEnrollRequest): ResponseEnvelope<AgentEnrollResponse>

    /** `POST api/device/heartbeat` — lightweight liveness ping. */
    @POST("api/device/heartbeat")
    suspend fun heartbeat(
        @Header("Authorization") authorization: String,
        @Body request: DeviceHeartbeatRequest,
    ): ResponseEnvelope<DeviceApiAckResponse>

    /** `POST api/device/location` — report device location. */
    @POST("api/device/location")
    suspend fun location(
        @Header("Authorization") authorization: String,
        @Body request: DeviceLocationRequest,
    ): ResponseEnvelope<DeviceApiAckResponse>

    /** `GET|HEAD api/device/policy` — fetch the current desired policy for this device. */
    @GET("api/device/policy")
    suspend fun policy(
        @Header("Authorization") authorization: String,
    ): ResponseEnvelope<DevicePolicyResponse>

    /** `POST api/device/policy/status` — report result of applying a policy revision. */
    @POST("api/device/policy/status")
    suspend fun policyStatus(
        @Header("Authorization") authorization: String,
        @Body request: DevicePolicyStatusRequest,
    ): ResponseEnvelope<DeviceApiAckResponse>

    /** `POST api/device/reset/status` — report status of a device reset/wipe operation. */
    @POST("api/device/reset/status")
    suspend fun resetStatus(
        @Header("Authorization") authorization: String,
        @Body request: DeviceResetStatusRequest,
    ): ResponseEnvelope<DeviceApiAckResponse>
}
