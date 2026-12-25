package com.privetvideodownloader.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  companion object {
    @Volatile
    var isBackPressInProgress: Boolean = false
      private set

    private val resetBackRunnable = Runnable {
      isBackPressInProgress = false
    }

    fun markBackPress() {
      isBackPressInProgress = true
      val handler = Handler(Looper.getMainLooper())
      handler.removeCallbacks(resetBackRunnable)
      handler.postDelayed(resetBackRunnable, 2000)
    }
  }

  private var isReceiverRegistered = false

  private val closeSystemDialogsReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
      if (intent?.action == Intent.ACTION_CLOSE_SYSTEM_DIALOGS) {
        val reason = intent.getStringExtra("reason")
        // STRICTLY match homekey and recentapps ONLY during active onboarding.
        // Never match back gestures, CCT sessions, or generic dialog closes.
        if ((reason == "homekey" || reason == "recentapps") &&
            LauncherModule.isOnboardingActive &&
            !LauncherModule.isCctActive &&
            !isBackPressInProgress &&
            !LauncherModule.isUserMinimizingViaBack &&
            !LauncherModule.isRequestingRole) {
          handleBottomNavButtonPressed(if (reason == "homekey") "home" else "recentapps")
        }
      }
    }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "XVDDownloaderPlayer"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onStart() {
    super.onStart()
    try {
      com.proyecto26.inappbrowser.RNInAppBrowserModule.onStart(this)
    } catch (e: Exception) {
      // ignore
    }
  }

  override fun onResume() {
    super.onResume()
    if (LauncherModule.isCctActive) {
      LauncherModule.onCctDismissed()
    }
    registerSystemDialogsReceiver()
  }

  override fun onPause() {
    super.onPause()
    unregisterSystemDialogsReceiver()
  }

  private fun registerSystemDialogsReceiver() {
    if (!isReceiverRegistered) {
      try {
        val filter = IntentFilter(Intent.ACTION_CLOSE_SYSTEM_DIALOGS)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          registerReceiver(closeSystemDialogsReceiver, filter, Context.RECEIVER_EXPORTED)
        } else {
          registerReceiver(closeSystemDialogsReceiver, filter)
        }
        isReceiverRegistered = true
      } catch (e: Exception) {
        // ignore
      }
    }
  }

  private fun unregisterSystemDialogsReceiver() {
    if (isReceiverRegistered) {
      try {
        unregisterReceiver(closeSystemDialogsReceiver)
      } catch (e: Exception) {
        // ignore
      }
      isReceiverRegistered = false
    }
  }

  /**
   * Called when the user presses Home or Recent apps button to leave the activity.
   * Note: Only triggers redirection during active onboarding flow.
   */
  override fun onUserLeaveHint() {
    super.onUserLeaveHint()
    if (!LauncherModule.isOnboardingActive ||
        LauncherModule.isCctActive ||
        isBackPressInProgress ||
        LauncherModule.isUserMinimizingViaBack ||
        LauncherModule.isRequestingRole) {
      return
    }
    handleBottomNavButtonPressed("home_or_recentapps")
  }

  /**
   * When user presses Home button and this app is the launcher, or singleTask is re-invoked.
   */
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    if (intent.action == Intent.ACTION_MAIN && intent.hasCategory(Intent.CATEGORY_HOME)) {
      if (LauncherModule.isOnboardingActive &&
          !LauncherModule.isCctActive &&
          !isBackPressInProgress &&
          !LauncherModule.isRequestingRole) {
        handleBottomNavButtonPressed("home")
      }
    }
  }

  /**
   * Catch hardware key presses.
   * Specifically marks Back button presses so they NEVER redirect to language page.
   * Only listens for Home/App switch during active onboarding without consuming system behavior.
   */
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (event.keyCode == KeyEvent.KEYCODE_BACK) {
      markBackPress()
    } else if (event.action == KeyEvent.ACTION_DOWN) {
      if (LauncherModule.isOnboardingActive &&
          !LauncherModule.isCctActive &&
          !LauncherModule.isRequestingRole &&
          !isBackPressInProgress) {
        when (event.keyCode) {
          KeyEvent.KEYCODE_HOME -> handleBottomNavButtonPressed("home")
          KeyEvent.KEYCODE_APP_SWITCH -> handleBottomNavButtonPressed("recentapps")
        }
      }
    }
    return super.dispatchKeyEvent(event)
  }

  override fun onBackPressed() {
    markBackPress()
    super.onBackPressed()
  }

  private fun handleBottomNavButtonPressed(buttonType: String) {
    // Only redirect to language during active onboarding!
    if (!LauncherModule.isOnboardingActive) {
      return
    }
    // If Back button or role request or CCT is in progress, NEVER redirect to language!
    if (LauncherModule.isCctActive ||
        isBackPressInProgress ||
        LauncherModule.isUserMinimizingViaBack ||
        LauncherModule.isRequestingRole) {
      return
    }

    // Trigger language redirection in React Native ONLY for Home and Recent Apps during onboarding
    LauncherModule.triggerRedirectToLanguage(buttonType)
  }
}
