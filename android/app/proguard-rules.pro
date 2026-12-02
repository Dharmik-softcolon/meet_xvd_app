# ===== Chrome Custom Tabs =====
-keep class android.support.customtabs.** { *; }
-keep interface android.support.customtabs.** { *; }
-keep class androidx.browser.** { *; }
-keep interface androidx.browser.** { *; }
-keep class androidx.browser.customtabs.** { *; }

# ===== InAppBrowser =====
-keep class com.proyecto26.inappbrowser.** { *; }
-keep interface com.proyecto26.inappbrowser.** { *; }
-dontwarn com.proyecto26.inappbrowser.**

# ===== React Native =====
-keep class com.facebook.react.** { *; }
-dontwarn com.facebook.react.**
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod *;
}

# ===== JavaScript Interface =====
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ===== General =====
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable
-keep public class * extends java.lang.Exception