package com.mdm.agent.ui

import android.content.Context
import android.graphics.Bitmap
import android.view.ViewGroup
import androidx.activity.ComponentActivity
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.ComposeView
import androidx.core.view.ViewCompat
import com.mdm.agent.R

/**
 * Draws [KioskScreen]s into the kiosk launcher using Jetpack Compose and Material Design 3.
 * Keeps a single [ComposeView] set once via `setContentView`, preserving `KioskLauncherActivity`
 * lifecycle and source guards (`ScreenSourceTest`).
 */
class KioskRenderer(private val activity: ComponentActivity, private val actions: Actions) {

    /** What the launcher's views can ask for; KioskLauncherActivity decides. */
    interface Actions {
        fun openApp(packageName: String)
        fun openAgain()
        fun requestExit()
    }

    private var screenState by mutableStateOf<KioskScreen>(KioskScreen.Idle)
    private var backdropState by mutableStateOf<Bitmap?>(null)
    private var brandStyleState by mutableStateOf(BrandVisualStyle.current())

    /** Preserved for compatibility with KioskLauncherActivity. */
    var placement: Placement = Placement.DEFAULT

    private val composeView = ComposeView(activity).apply {
        layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT,
        )
        setContent {
            KioskComposeScreen(
                screen = screenState,
                backdropBitmap = backdropState,
                brandStyle = brandStyleState,
                onOpenApp = actions::openApp,
                onOpenAgain = actions::openAgain,
                onRequestExit = actions::requestExit,
            )
        }
    }

    init {
        activity.setContentView(composeView)
        activity.updateSystemBarIcons(0xFF05070B.toInt(), 0xFF05070B.toInt())
    }

    fun render(next: KioskScreen) {
        screenState = next
        ViewCompat.setAccessibilityPaneTitle(composeView, next.paneTitle(activity))
    }

    /** Re-evaluates brand style and forces recomposition after configuration changes. */
    fun rebuild() {
        brandStyleState = BrandVisualStyle.current()
    }

    /** Updates the backdrop bitmap painted behind Grid/Splash/Hold screens. */
    fun setBackdrop(bitmap: Bitmap?, info: BackdropInfo?) {
        backdropState = bitmap
    }
}

private fun KioskScreen.paneTitle(context: Context): String = when (this) {
    KioskScreen.Idle -> context.getString(R.string.kiosk_idle_subtitle)
    is KioskScreen.Splash -> appName?.let { context.getString(R.string.kiosk_opening, it) }
        ?: context.getString(R.string.kiosk_loading)
    is KioskScreen.Grid -> context.getString(R.string.kiosk_header)
    is KioskScreen.Hold -> context.getString(R.string.kiosk_hold_title)
}
