package com.privetvideodownloader.app

import android.app.Activity
import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.modules.core.DeviceEventManagerModule

class LauncherModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "LauncherModule"
        private const val REQUEST_CODE_ROLE_HOME = 3847

        @Volatile
        var instance: LauncherModule? = null

        @Volatile
        var isUserMinimizingViaBack: Boolean = false

        @Volatile
        var isRequestingRole: Boolean = false

        @Volatile
        var isOnboardingActive: Boolean = false

        @Volatile
        var pendingRedirectToLanguage: Boolean = false

        @Volatile
        var isCctActive: Boolean = false

        @Volatile
        var pendingCctPromise: Promise? = null

        fun onCctDismissed() {
            if (isCctActive) {
                pendingRedirectToLanguage = false
                val p = pendingCctPromise
                pendingCctPromise = null
                p?.resolve(true)
                // Keep isCctActive true briefly for 500ms so any trailing lifecycle/broadcast events are safely ignored
                Handler(Looper.getMainLooper()).postDelayed({
                    isCctActive = false
                    pendingRedirectToLanguage = false
                }, 500)
            }
        }

        fun sendEvent(eventName: String, params: Any?) {
            instance?.let { module ->
                if (module.reactApplicationContext.hasActiveReactInstance()) {
                    try {
                        module.reactApplicationContext
                            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                            ?.emit(eventName, params)
                    } catch (e: Exception) {
                        // ignore if React context is not ready
                    }
                }
            }
        }

        fun triggerRedirectToLanguage(buttonType: String) {
            pendingRedirectToLanguage = true
            sendEvent("onRedirectToLanguage", buttonType)
        }
    }

    private var pendingPromise: Promise? = null
    private var requestedViaRoleManager: Boolean = false

    private val activityEventListener: ActivityEventListener = object : BaseActivityEventListener() {
        override fun onActivityResult(
            activity: Activity,
            requestCode: Int,
            resultCode: Int,
            data: Intent?
        ) {
            if (requestCode == REQUEST_CODE_ROLE_HOME) {
                isRequestingRole = false
                val isDefault = checkIsDefaultLauncher()
                val success = if (requestedViaRoleManager) {
                    // With RoleManager bottom sheet:
                    // RESULT_OK (-1) = user clicked "Set as default"
                    // RESULT_CANCELED (0) = user clicked "Cancel" or dismissed
                    resultCode == Activity.RESULT_OK
                } else {
                    // With system Settings page:
                    isDefault
                }
                pendingPromise?.resolve(success)
                pendingPromise = null
            }
        }
    }

    init {
        instance = this
        reactContext.addActivityEventListener(activityEventListener)
    }

    override fun getName(): String = NAME

    private fun checkIsDefaultLauncher(): Boolean {
        val context = reactApplicationContext
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val roleManager = context.getSystemService(Context.ROLE_SERVICE) as? RoleManager
                if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
                    return roleManager.isRoleHeld(RoleManager.ROLE_HOME)
                }
            }

            val intent = Intent(Intent.ACTION_MAIN).apply {
                addCategory(Intent.CATEGORY_HOME)
            }
            val resolveInfo: ResolveInfo? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                context.packageManager.resolveActivity(
                    intent,
                    PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong())
                )
            } else {
                @Suppress("DEPRECATION")
                context.packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY)
            }
            return resolveInfo?.activityInfo?.packageName == context.packageName
        } catch (e: Exception) {
            return false
        }
    }

    @ReactMethod
    fun isDefaultLauncher(promise: Promise) {
        try {
            promise.resolve(checkIsDefaultLauncher())
        } catch (e: Exception) {
            promise.resolve(false)
        }
    }

    @ReactMethod
    fun requestDefaultLauncher(promise: Promise) {
        val act = reactApplicationContext.currentActivity
        if (act == null) {
            promise.reject("NO_ACTIVITY", "Current activity is null")
            return
        }

        pendingPromise = promise
        isRequestingRole = true

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val roleManager = act.getSystemService(Context.ROLE_SERVICE) as? RoleManager
                if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
                    if (!roleManager.isRoleHeld(RoleManager.ROLE_HOME)) {
                        // Launches the native system bottom sheet dialog:
                        // "Set [App] as your default home app?" with [Cancel] and [Set as default]
                        requestedViaRoleManager = true
                        val intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME)
                        act.startActivityForResult(intent, REQUEST_CODE_ROLE_HOME)
                        return
                    }
                }
            }

            // Fallback (or if role is already held/on OEM): open system Home Settings page
            // so user explicitly sees the launcher selection with radio buttons and Cancel
            requestedViaRoleManager = false
            val intent = Intent(Settings.ACTION_HOME_SETTINGS)
            act.startActivityForResult(intent, REQUEST_CODE_ROLE_HOME)
        } catch (e: Exception) {
            isRequestingRole = false
            pendingPromise = null
            promise.reject("LAUNCH_FAILED", e.message, e)
        }
    }

    @ReactMethod
    fun openHomeSettings(promise: Promise) {
        try {
            isRequestingRole = true
            val intent = Intent(Settings.ACTION_HOME_SETTINGS).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            reactApplicationContext.startActivity(intent)
            promise.resolve(true)
            Handler(Looper.getMainLooper()).postDelayed({
                isRequestingRole = false
            }, 3000)
        } catch (e: Exception) {
            isRequestingRole = false
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun moveTaskToBack(promise: Promise) {
        try {
            isUserMinimizingViaBack = true
            val act = reactApplicationContext.currentActivity
            if (act != null) {
                val moved = act.moveTaskToBack(true)
                promise.resolve(moved)
            } else {
                promise.resolve(false)
            }
        } catch (e: Exception) {
            promise.resolve(false)
        } finally {
            Handler(Looper.getMainLooper()).postDelayed({
                isUserMinimizingViaBack = false
            }, 1000)
        }
    }

    @ReactMethod
    fun openStackedCustomTabs(urlsArray: ReadableArray, promise: Promise) {
        val act = reactApplicationContext.currentActivity
        if (act == null) {
            promise.resolve(false)
            return
        }

        val urlList = ArrayList<String>()
        for (i in 0 until urlsArray.size()) {
            val u = urlsArray.getString(i)
            if (!u.isNullOrBlank()) {
                val trimmed = u.trim()
                val fullUrl = if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
                    if (trimmed.startsWith("//")) "https:$trimmed" else "https://$trimmed"
                } else {
                    trimmed
                }
                urlList.add(fullUrl)
            }
        }

        if (urlList.isEmpty()) {
            promise.resolve(false)
            return
        }

        // Cleanly resolve any pre-existing promise so callers never hang
        if (pendingCctPromise != null) {
            val oldP = pendingCctPromise
            pendingCctPromise = null
            try {
                oldP?.resolve(true)
            } catch (_: Exception) {}
        }

        isCctActive = true
        pendingRedirectToLanguage = false
        pendingCctPromise = promise

        // Safety watchdog: if CCT remains open over 15s or onResume is not hit, resolve to avoid hanging
        Handler(Looper.getMainLooper()).postDelayed({
            if (pendingCctPromise != null) {
                val p = pendingCctPromise
                pendingCctPromise = null
                isCctActive = false
                try {
                    p?.resolve(true)
                } catch (_: Exception) {}
            }
        }, 15000)

        act.runOnUiThread {
            try {
                // Strictly resolve to Chrome package (Stable, Beta, Dev) to prevent opening in Google Search app
                val chromePackages = listOf(
                    "com.android.chrome",
                    "com.chrome.beta",
                    "com.chrome.dev",
                    "com.google.android.apps.chrome"
                )
                val targetPackage = androidx.browser.customtabs.CustomTabsClient.getPackageName(act, chromePackages)
                    ?: androidx.browser.customtabs.CustomTabsClient.getPackageName(act, null)

                val builder = androidx.browser.customtabs.CustomTabsIntent.Builder()
                builder.setShowTitle(true)
                builder.setUrlBarHidingEnabled(true)

                try {
                    val color = android.graphics.Color.parseColor("#0284C7")
                    val secondaryColor = android.graphics.Color.parseColor("#0F172A")
                    @Suppress("DEPRECATION")
                    builder.setToolbarColor(color)
                    @Suppress("DEPRECATION")
                    builder.setSecondaryToolbarColor(secondaryColor)
                    val colorScheme = androidx.browser.customtabs.CustomTabColorSchemeParams.Builder()
                        .setToolbarColor(color)
                        .setSecondaryToolbarColor(secondaryColor)
                        .build()
                    builder.setDefaultColorSchemeParams(colorScheme)
                } catch (_: Exception) {}

                if (urlList.size == 1) {
                    val intent = builder.build().intent.apply {
                        data = android.net.Uri.parse(urlList[0])
                        targetPackage?.let { setPackage(it) }
                    }
                    act.startActivity(intent)
                } else {
                    // Stacks Custom Chrome Tabs into the Android Task Stack in reverse order!
                    // Tab 2 is launched first, then Tab 1 is launched on top.
                    // When user closes Tab 1, Tab 2 is ALREADY underneath it with ZERO delay and NO app flash!
                    val reversed = urlList.reversed()
                    for (i in reversed.indices) {
                        val url = reversed[i]
                        val delay = (i * 90).toLong()
                        Handler(Looper.getMainLooper()).postDelayed({
                            try {
                                val intent = builder.build().intent.apply {
                                    data = android.net.Uri.parse(url)
                                    targetPackage?.let { setPackage(it) }
                                }
                                act.startActivity(intent)
                            } catch (e: Exception) {
                                try {
                                    act.startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(url)))
                                } catch (_: Exception) {}
                            }
                        }, delay)
                    }
                }
            } catch (e: Exception) {
                isCctActive = false
                val p = pendingCctPromise
                pendingCctPromise = null
                p?.reject("STACKED_CCT_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun setCctActive(active: Boolean) {
        isCctActive = active
        if (active) {
            pendingRedirectToLanguage = false
        }
    }

    @ReactMethod
    fun checkAndClearRedirectToLanguage(promise: Promise) {
        val shouldRedirect = pendingRedirectToLanguage
        pendingRedirectToLanguage = false
        promise.resolve(shouldRedirect)
    }

    @ReactMethod
    fun notifyBackPressed() {
        MainActivity.markBackPress()
    }

    @ReactMethod
    fun setOnboardingActive(active: Boolean) {
        isOnboardingActive = active
    }

    @ReactMethod
    fun addListener(eventName: String) {
        // Keep React Native NativeEventEmitter happy
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Keep React Native NativeEventEmitter happy
    }
}
