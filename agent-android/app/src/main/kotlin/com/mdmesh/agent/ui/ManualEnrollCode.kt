package com.mdmesh.agent.ui

/**
 * Rules for manual alphanumeric token enrollment when the APK is installed without QR provisioning.
 * Pure Kotlin so it can be unit-tested on the JVM.
 */
object ManualEnrollCode {
    const val TOKEN_LENGTH = 12
    private val NON_ALNUM = Regex("[^A-Za-z0-9]")
    private val VALID_CODE = Regex("^[A-Z0-9]{$TOKEN_LENGTH}$")

    /** Uppercases and strips non-alphanumeric characters, capped at [TOKEN_LENGTH]. */
    fun normalize(raw: String): String =
        raw.replace(NON_ALNUM, "").uppercase().take(TOKEN_LENGTH)

    /** True only when [code] is exactly 12 uppercase ASCII alphanumeric characters. */
    fun isValid(code: String): Boolean = VALID_CODE.matches(normalize(code))

    /**
     * Shows manual token entry only when the device is not yet enrolled and was not provisioned via QR
     * (neither Device Owner nor a QR-provided token is present).
     */
    fun shouldShow(
        deviceOwner: Boolean,
        isEnrolled: Boolean,
        hasQrToken: Boolean,
    ): Boolean = !isEnrolled && !deviceOwner && !hasQrToken
}
