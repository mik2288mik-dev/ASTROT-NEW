package ru.tvoygoroskop.app;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.View;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import android.view.WindowManager;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;

import ru.tvoygoroskop.app.auth.NativeIdentityAuthPlugin;
import ru.tvoygoroskop.app.diagnostics.NativeDiagnosticsPlugin;
import ru.tvoygoroskop.app.analytics.MyTrackerPlugin;
import ru.tvoygoroskop.app.notifications.NativeNotificationsPlugin;
import ru.tvoygoroskop.app.speech.NativeSpeechPlugin;
import ru.tvoygoroskop.app.speech.NativeTtsPlugin;
import ru.tvoygoroskop.app.media.NativeMediaSessionPlugin;

/** Android entry point for the public RuStore application identity. */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        NativeDiagnosticsPlugin.installCrashHandler(this);
        NativeDiagnosticsPlugin.mark(this, "activity_onCreate_before_capacitor savedState=" + (savedInstanceState != null));
        registerPlugin(NativeDiagnosticsPlugin.class);
        registerPlugin(NativeIdentityAuthPlugin.class);
        registerPlugin(MyTrackerPlugin.class);
        registerPlugin(NativeNotificationsPlugin.class);
        registerPlugin(NativeSpeechPlugin.class);
        registerPlugin(NativeTtsPlugin.class);
        if (!"google_play".equals(BuildConfig.DISTRIBUTION_CHANNEL)) {
            registerPlugin(NativeMediaSessionPlugin.class);
        }
        if (isRuStoreBuild()) registerRuStoreUpdatePlugin();
        if (isRuStorePaymentsEnabled()) {
            registerRuStorePlugin();
        }
        if (isRuStoreBuild()) {
            registerFlavorPlugin("ru.tvoygoroskop.app.rustore.RuStoreReviewPlugin");
        }
        if ("google_play".equals(BuildConfig.DISTRIBUTION_CHANNEL)) {
            registerFlavorPlugin("ru.tvoygoroskop.app.googleplay.GooglePlayBillingPlugin");
        }
        super.onCreate(savedInstanceState);
        requestHighRefreshRate();
        NativeDiagnosticsPlugin.mark(this, "activity_onCreate_after_capacitor");
        if (isRuStorePaymentsEnabled() && savedInstanceState == null) proceedRuStoreIntent(getIntent());
    }

    @Override
    public void onStart() {
        NativeNotificationsPlugin.setForeground(this, true);
        super.onStart();
        NativeDiagnosticsPlugin.mark(this, "activity_onStart");
    }

    @Override
    public void onResume() {
        super.onResume();
        NativeDiagnosticsPlugin.mark(this, "activity_onResume");
        enterFullScreen();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enterFullScreen();
    }

    /** The app fills the whole screen: clock row and Android buttons appear only on a swipe from the edge. */
    @SuppressWarnings("deprecation")
    private void enterFullScreen() {
        WindowManager.LayoutParams params = getWindow().getAttributes();
        boolean changed = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            int desiredCutoutMode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            if (params.layoutInDisplayCutoutMode != desiredCutoutMode) {
                params.layoutInDisplayCutoutMode = desiredCutoutMode;
                changed = true;
            }
        }
        if (applyHighRefreshRate(params)) {
            changed = true;
        }
        if (changed) {
            getWindow().setAttributes(params);
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }

    /** Requests the highest physical refresh rate (90/120/144Hz) matching the active display resolution. */
    private void requestHighRefreshRate() {
        try {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            if (applyHighRefreshRate(params)) {
                getWindow().setAttributes(params);
            }
        } catch (Throwable ignored) {
            // Best-effort refresh rate hint; never block Activity lifecycle on OEM devices.
        }
    }

    @SuppressWarnings("deprecation")
    private boolean applyHighRefreshRate(WindowManager.LayoutParams params) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M || params == null) return false;
        try {
            Display display = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? getDisplay() : null;
            if (display == null) {
                display = getWindowManager().getDefaultDisplay();
            }
            if (display == null) return false;
            Display.Mode current = display.getMode();
            Display.Mode[] modes = display.getSupportedModes();
            if (current == null || modes == null || modes.length == 0) return false;

            Display.Mode best = current;
            int width = current.getPhysicalWidth();
            int height = current.getPhysicalHeight();
            for (Display.Mode mode : modes) {
                if (mode == null) continue;
                if (mode.getPhysicalWidth() == width
                        && mode.getPhysicalHeight() == height
                        && mode.getRefreshRate() > best.getRefreshRate()) {
                    best = mode;
                }
            }
            if (best.getRefreshRate() <= 60f) return false;
            boolean changed = false;
            if (params.preferredDisplayModeId != best.getModeId()) {
                params.preferredDisplayModeId = best.getModeId();
                changed = true;
            }
            if (Float.compare(params.preferredRefreshRate, best.getRefreshRate()) != 0) {
                params.preferredRefreshRate = best.getRefreshRate();
                changed = true;
            }
            return changed;
        } catch (Throwable ignored) {
            return false;
        }
    }

    @Override
    public void onPause() {
        NativeDiagnosticsPlugin.mark(this, "activity_onPause");
        super.onPause();
    }

    @Override
    public void onStop() {
        NativeNotificationsPlugin.setForeground(this, false);
        NativeDiagnosticsPlugin.mark(this, "activity_onStop");
        super.onStop();
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        NativeDiagnosticsPlugin.mark(this, "activity_onNewIntent");
        if (isRuStorePaymentsEnabled()) proceedRuStoreIntent(intent);
    }

    private boolean isRuStoreBuild() {
        return "rustore".equals(BuildConfig.DISTRIBUTION_CHANNEL);
    }

    private boolean isRuStorePaymentsEnabled() {
        return isRuStoreBuild() && BuildConfig.RUSTORE_PAYMENTS_ENABLED;
    }

    @SuppressWarnings("unchecked")
    private void registerFlavorPlugin(String className) {
        try {
            registerPlugin((Class<? extends Plugin>) Class.forName(className));
        } catch (ClassNotFoundException ignored) {
            // The class exists only in the flavor that ships it.
        }
    }

    @SuppressWarnings("unchecked")
    private void registerRuStorePlugin() {
        try {
            Class<?> pluginClass = Class.forName("ru.tvoygoroskop.app.rustore.RuStorePayPlugin");
            registerPlugin((Class<? extends Plugin>) pluginClass);
        } catch (ClassNotFoundException ignored) {
            // The class exists only in the RuStore flavor.
        }
    }

    private void proceedRuStoreIntent(Intent intent) {
        try {
            Class<?> bridge = Class.forName("ru.tvoygoroskop.app.rustore.RuStorePayBridge");
            bridge.getMethod("proceedIntent", Intent.class).invoke(null, intent);
        } catch (ReflectiveOperationException ignored) {
            // The SDK bridge is unavailable outside the enabled RuStore flavor.
        }
    }

    @SuppressWarnings("unchecked")
    private void registerRuStoreUpdatePlugin() {
        try {
            Class<?> bridgeClass = Class.forName("ru.tvoygoroskop.app.rustore.RuStoreUpdateBridge");
            registerPlugin((Class<? extends Plugin>) bridgeClass);
        } catch (ReflectiveOperationException | RuntimeException | LinkageError ignored) {
            // The update plugin exists only in the RuStore flavor.
        }
    }
}
