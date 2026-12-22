# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# GoogleIdentityAuthHandler is present only in development/googlePlay and is
# deliberately loaded by name so RuStore does not package Google auth classes.
-keep class ru.tvoygoroskop.app.auth.GoogleIdentityAuthHandler {
    public <init>(...);
    public *;
}

# MainActivity loads this flavor-only bridge and its entry point by name.
-keep class ru.tvoygoroskop.app.rustore.RuStorePayBridge {
    public static void proceedIntent(android.content.Intent);
}

# MainActivity registers the flavor-only Capacitor update plugin by name.
-keep class ru.tvoygoroskop.app.rustore.RuStoreUpdateBridge {
    public *;
}

# WorkManager instantiates background notification workers by reflection.
-keep class ru.tvoygoroskop.app.notifications.NeboPushWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
