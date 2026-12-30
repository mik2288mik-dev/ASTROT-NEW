package ru.tvoygoroskop.app.notifications;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.service.notification.StatusBarNotification;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.ParsePosition;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import ru.tvoygoroskop.app.MainActivity;
import ru.tvoygoroskop.app.R;

/** Rechecks the persisted account and all delivery gates when an inexact alarm actually fires. */
public class NeboNotificationReceiver extends BroadcastReceiver {
    static final String EXTRA_ROUTE = "nebo_notification_route";
    static final String EXTRA_ACCOUNT = "nebo_notification_account";
    private static final String ACTION_DELIVER = "ru.tvoygoroskop.app.NEBO_LOCAL_NOTIFICATION";
    private static final String ACTION_POLL = "ru.tvoygoroskop.app.NEBO_INBOX_POLL";
    private static final String CHANNEL_ID = "nebo_useful_v2";
    private static final String NEWS_CHANNEL_ID = "nebo_news_v2";
    private static final int POLL_REQUEST_CODE = 61999;
    private static final long POLL_INTERVAL_MS = 30L * 60 * 1000;
    private static final long EARLY_TOLERANCE_MS = 5L * 60 * 1000;
    private static final int MAX_ENTRIES = 32;
    private static final int MAX_PER_DAY = 2;
    private static final String NOTIFICATION_TAG = "nebo_local";
    private static final String EXTRA_KIND = "nebo_notification_kind";
    private static final String EXTRA_DAY_KEY = "nebo_notification_day_key";
    private static final String PENDING = "pending";
    private static final int PLAN_VERSION = 2;
    private static final Object LOCK = new Object();
    private static final long HORIZON_MS = 16L * 24 * 60 * 60 * 1000;
    private static final long MIN_INTERVAL_MS = 3L * 60 * 60 * 1000;
    private static volatile boolean foreground;

    public static void setForeground(Context context, boolean value) {
        boolean wasForeground = foreground;
        if (value || foreground) {
            preferences(context).edit().putString("lastForegroundDay", localDate(System.currentTimeMillis())).apply();
        }
        foreground = value;
        if (!value && wasForeground) {
            SharedPreferences prefs = preferences(context);
            if (prefs.getBoolean("enabled", false) && canDisplay(context)) {
                NeboPushWorker.enqueueAfterBackground(context);
                if (!prefs.getString("inboxToken", "").isEmpty()) {
                    schedulePollAlarm(context, 60_000L);
                }
            }
        }
    }

    static SharedPreferences preferences(Context context) {
        return context.getSharedPreferences("nebo_local_notifications_v1", Context.MODE_PRIVATE);
    }

    static boolean validAccount(String value) {
        return value != null && value.matches("^-?[0-9]{1,20}$");
    }

    static boolean validRoute(String value) {
        return "today".equals(value) || "natal".equals(value) || "horoscope".equals(value) || "compatibility".equals(value)
            || "mood".equals(value) || "stories".equals(value) || "answer".equals(value) || "day-card".equals(value)
            || (value != null && value.matches("friend:-?[0-9]{1,20}"));
    }

    private static boolean validKind(String value) {
        return "daily".equals(value) || "ready".equals(value)
            || "holiday".equals(value) || "birthday".equals(value) || "season".equals(value) || "sky".equals(value)
            || "mood".equals(value) || "story".equals(value) || "return".equals(value);
    }

    static boolean hasRuntimePermission(Context context) {
        return Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(context,
            Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }

    private static boolean canDisplay(Context context) {
        return hasRuntimePermission(context) && NotificationManagerCompat.from(context).areNotificationsEnabled();
    }

    static String permissionState(Context context) {
        if (canDisplay(context)) return "granted";
        if (Build.VERSION.SDK_INT >= 33 && !hasRuntimePermission(context)
            && !preferences(context).getBoolean("permissionAsked", false)) return "prompt";
        return "denied";
    }

    private static int minuteOfDay(String value) {
        if (value == null || !value.matches("^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")) return -1;
        return Integer.parseInt(value.substring(0, 2)) * 60 + Integer.parseInt(value.substring(3, 5));
    }

    private static boolean validDate(String value) {
        if (value == null || !value.matches("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")) return false;
        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        format.setLenient(false);
        ParsePosition position = new ParsePosition(0);
        return format.parse(value, position) != null && position.getIndex() == value.length();
    }

    private static String localDate(long now) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(now));
    }

    private static JSONArray pending(SharedPreferences preferences) {
        try {
            JSONArray entries = new JSONArray(preferences.getString(PENDING, "[]"));
            return entries.length() <= MAX_ENTRIES ? entries : new JSONArray();
        } catch (JSONException ignored) {
            return new JSONArray();
        }
    }

    static String configure(Context context, String accountId, boolean enabled, String quietStart,
                            String quietEnd, String readDate) {
        if ((enabled && !validAccount(accountId)) || (!accountId.isEmpty() && !validAccount(accountId))
            || minuteOfDay(quietStart) < 0 || minuteOfDay(quietEnd) < 0
            || (!readDate.isEmpty() && !validDate(readDate))) return "invalid";
        synchronized (LOCK) {
            SharedPreferences prefs = preferences(context);
            boolean readDateChanged = !readDate.equals(prefs.getString("readDate", ""));
            boolean accountChanged = !accountId.equals(prefs.getString("accountId", ""));
            if (accountChanged || !enabled || prefs.getInt("planVersion", 0) != PLAN_VERSION) {
                cancelOwned(context, prefs);
            }
            if (accountChanged || !enabled) cancelPoll(context);
            // Рассылки прошлого аккаунта не должны прийти новому: токен выдаётся заново из JS.
            if (accountChanged) prefs.edit().remove("inboxToken").remove("inboxBase").remove("inboxCursor").remove("inboxShown").commit();
            boolean stored = prefs.edit().putString("accountId", accountId).putBoolean("enabled", enabled)
                .putString("quietStart", quietStart).putString("quietEnd", quietEnd).putString("readDate", readDate)
                .putInt("planVersion", PLAN_VERSION).commit();
            if (stored && readDateChanged && !readDate.isEmpty()) dismissReadDaily(context, accountId, readDate);
            return stored ? "configured" : "unavailable";
        }
    }

    static void disableAndCancel(Context context) {
        synchronized (LOCK) {
            SharedPreferences prefs = preferences(context);
            prefs.edit().putBoolean("enabled", false).putString("accountId", "").putString("readDate", "")
                .remove("inboxToken").remove("inboxBase").remove("inboxCursor").remove("inboxShown").commit();
            cancelOwned(context, prefs);
            cancelPoll(context);
        }
    }

    /** Scheduling is replacement, not append, so periodic reconciliation cannot accumulate alarms. */
    static String schedule(Context context, JSONArray requested) {
        if (requested == null || requested.length() > MAX_ENTRIES) return "invalid";
        synchronized (LOCK) {
            SharedPreferences prefs = preferences(context);
            if (!prefs.getBoolean("enabled", false)) return "disabled";
            if (!canDisplay(context)) {
                cancelOwned(context, prefs);
                return "permission_required";
            }
            long now = System.currentTimeMillis();
            String account = prefs.getString("accountId", "");
            JSONArray entries = new JSONArray();
            Set<Integer> ids = new HashSet<>();
            try {
                for (int i = 0; i < requested.length(); i++) {
                    JSONObject item = requested.optJSONObject(i);
                    if (item == null) return "invalid";
                    long id = integer(item, "id");
                    long at = integer(item, "at");
                    long expiresAt = integer(item, "expiresAt");
                    String title = string(item, "title");
                    String body = string(item, "body");
                    String kind = string(item, "kind");
                    String route = string(item, "route");
                    String dayKey = string(item, "dayKey");
                    if (id <= 0 || id > Integer.MAX_VALUE || !ids.add((int) id)
                        || !account.equals(string(item, "accountId")) || !validAccount(account)
                        || !plainText(title, 70) || !plainText(body, 180) || !validDate(dayKey)
                        || !validKind(kind) || !validRoute(route)) return "invalid";
                    if (expiresAt <= now || expiresAt <= at || at > now + HORIZON_MS || expiresAt > now + HORIZON_MS) continue;
                    long fireAt = Math.max(at, now + 2000L);
                    if (fireAt >= expiresAt) continue;
                    // Rebuild from the allowlist; arbitrary JS fields never enter persistent storage.
                    JSONObject entry = new JSONObject().put("id", id).put("title", title).put("body", body)
                        .put("at", fireAt).put("expiresAt", expiresAt).put("accountId", account)
                        .put("kind", kind).put("dayKey", dayKey).put("route", route)
                        .put("generation", UUID.randomUUID().toString());
                    if ("return".equals(kind)) {
                        String lastVisitDay = string(item, "lastVisitDay");
                        if (!validDate(lastVisitDay) || lastVisitDay.compareTo(dayKey) >= 0) return "invalid";
                        entry.put("lastVisitDay", lastVisitDay);
                    }
                    entries.put(entry);
                }
                cancelPending(context, prefs);
                if (!prefs.edit().putString(PENDING, entries.toString()).commit()) return "unavailable";
                for (int i = 0; i < entries.length(); i++) setAlarm(context, entries.getJSONObject(i));
                NeboPushWorker.ensurePeriodic(context);
                return "scheduled";
            } catch (JSONException | RuntimeException ignored) {
                cancelPending(context, prefs);
                return "unavailable";
            }
        }
    }

    private static String string(JSONObject item, String key) {
        Object value = item.opt(key);
        return value instanceof String ? (String) value : "";
    }

    private static long integer(JSONObject item, String key) {
        Object value = item.opt(key);
        if (!(value instanceof Number)) return -1;
        double number = ((Number) value).doubleValue();
        if (Double.isNaN(number) || Double.isInfinite(number) || number != Math.rint(number)
            || number < 0 || number > Long.MAX_VALUE) return -1;
        return ((Number) value).longValue();
    }

    private static boolean plainText(String value, int maxLength) {
        if (value.isEmpty() || value.length() > maxLength || !value.equals(value.trim())) return false;
        for (int i = 0; i < value.length(); i++) {
            if (Character.isISOControl(value.charAt(i))) return false;
        }
        return true;
    }

    private static PendingIntent alarmIntent(Context context, int id, int flags) {
        Intent intent = new Intent(context, NeboNotificationReceiver.class).setAction(ACTION_DELIVER).putExtra("id", id);
        return PendingIntent.getBroadcast(context, id, intent, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void setAlarm(Context context, JSONObject entry) throws JSONException {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) throw new IllegalStateException("NOTIFICATION_ALARM_UNAVAILABLE");
        int id = entry.getInt("id");
        Intent intent = new Intent(context, NeboNotificationReceiver.class).setAction(ACTION_DELIVER)
            .putExtra("id", id).putExtra("generation", entry.getString("generation"));
        PendingIntent alarm = PendingIntent.getBroadcast(context, id, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, entry.getLong("at"), alarm);
    }

    private static void cancelPending(Context context, SharedPreferences prefs) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        JSONArray entries = pending(prefs);
        prefs.edit().putString(PENDING, "[]").commit();
        for (int i = 0; i < entries.length(); i++) {
            JSONObject item = entries.optJSONObject(i);
            if (item == null) continue;
            PendingIntent intent = alarmIntent(context, item.optInt("id"), PendingIntent.FLAG_NO_CREATE);
            if (intent != null) {
                if (alarms != null) alarms.cancel(intent);
                intent.cancel();
            }
        }
    }

    private static void cancelOwned(Context context, SharedPreferences prefs) {
        cancelPending(context, prefs);
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        for (StatusBarNotification item : manager.getActiveNotifications()) {
            if (NOTIFICATION_TAG.equals(item.getTag())) manager.cancel(NOTIFICATION_TAG, item.getId());
        }
    }

    private static void dismissReadDaily(Context context, String accountId, String readDate) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        for (StatusBarNotification item : manager.getActiveNotifications()) {
            if (!NOTIFICATION_TAG.equals(item.getTag())) continue;
            Bundle metadata = item.getNotification().extras;
            if (metadata != null && "daily".equals(metadata.getString(EXTRA_KIND))
                && accountId.equals(metadata.getString(EXTRA_ACCOUNT))
                && readDate.equals(metadata.getString(EXTRA_DAY_KEY))) {
                manager.cancel(NOTIFICATION_TAG, item.getId());
            }
        }
    }

    private static boolean quiet(SharedPreferences prefs, Calendar now) {
        int start = minuteOfDay(prefs.getString("quietStart", "22:00"));
        int end = minuteOfDay(prefs.getString("quietEnd", "09:00"));
        if (start < 0 || end < 0 || start == end) return true;
        int minute = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
        return start < end ? minute >= start && minute < end : minute >= start || minute < end;
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        if (ACTION_POLL.equals(intent.getAction())) {
            pollAsync(context);
            return;
        }
        synchronized (LOCK) {
            try {
                String action = intent.getAction();
                if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                    || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                    || Intent.ACTION_TIME_CHANGED.equals(action)
                    || Intent.ACTION_TIMEZONE_CHANGED.equals(action)) {
                    restoreFuture(context);
                    SharedPreferences prefs = preferences(context);
                    if (prefs.getBoolean("enabled", false) && canDisplay(context)) {
                        NeboPushWorker.ensurePeriodic(context);
                        if (!prefs.getString("inboxToken", "").isEmpty()) schedulePoll(context);
                    }
                }
                else if (ACTION_DELIVER.equals(action)) {
                    deliver(context, intent.getIntExtra("id", -1), intent.getStringExtra("generation"));
                }
            } catch (JSONException | RuntimeException ignored) {
                // Optional reminders must never crash the host or log user-supplied content.
            }
        }
    }

    private static void restoreFuture(Context context) throws JSONException {
        SharedPreferences prefs = preferences(context);
        if (!prefs.getBoolean("enabled", false) || !canDisplay(context)
            || prefs.getInt("planVersion", 0) != PLAN_VERSION) {
            cancelOwned(context, prefs);
            return;
        }
        long now = System.currentTimeMillis();
        JSONArray retained = new JSONArray();
        JSONArray entries = pending(prefs);
        String account = prefs.getString("accountId", "");
        for (int i = 0; i < entries.length(); i++) {
            JSONObject item = entries.getJSONObject(i);
            long at = item.optLong("at");
            long expiresAt = item.optLong("expiresAt");
            if (account.equals(item.optString("accountId")) && at > now && at <= now + HORIZON_MS
                && expiresAt > at && expiresAt <= now + HORIZON_MS) retained.put(item);
        }
        if (!prefs.edit().putString(PENDING, retained.toString()).commit()) return;
        for (int i = 0; i < retained.length(); i++) setAlarm(context, retained.getJSONObject(i));
    }

    private static long nextQuietEndMillis(SharedPreferences prefs, long now) {
        int end = minuteOfDay(prefs.getString("quietEnd", "08:30"));
        if (end < 0) return -1;
        Calendar target = Calendar.getInstance();
        target.setTimeInMillis(now);
        target.set(Calendar.HOUR_OF_DAY, end / 60);
        target.set(Calendar.MINUTE, end % 60);
        target.set(Calendar.SECOND, 30);
        target.set(Calendar.MILLISECOND, 0);
        if (target.getTimeInMillis() <= now) target.add(Calendar.DAY_OF_MONTH, 1);
        return target.getTimeInMillis();
    }

    /** Called by WorkManager to recover any local alarm suppressed by OEM battery management. */
    static void deliverDueLocal(Context context) {
        synchronized (LOCK) {
            try {
                SharedPreferences prefs = preferences(context);
                if (!prefs.getBoolean("enabled", false) || foreground || !canDisplay(context)
                    || prefs.getInt("planVersion", 0) != PLAN_VERSION) return;
                long now = System.currentTimeMillis();
                JSONArray entries = pending(prefs);
                for (int i = 0; i < entries.length(); i++) {
                    JSONObject item = entries.optJSONObject(i);
                    if (item == null) continue;
                    long at = item.optLong("at");
                    long expiresAt = item.optLong("expiresAt");
                    if (at <= now + EARLY_TOLERANCE_MS && now < expiresAt) {
                        deliver(context, item.optInt("id", -1), item.optString("generation", ""));
                        return;
                    }
                }
            } catch (JSONException | RuntimeException ignored) {
                // Keep WorkManager healthy.
            }
        }
    }

    private static void deliver(Context context, int id, String generation) throws JSONException {
        SharedPreferences prefs = preferences(context);
        if (prefs.getInt("planVersion", 0) != PLAN_VERSION) {
            cancelOwned(context, prefs);
            return;
        }
        JSONArray entries = pending(prefs);
        JSONArray retained = new JSONArray();
        JSONObject entry = null;
        for (int i = 0; i < entries.length(); i++) {
            JSONObject item = entries.getJSONObject(i);
            if (id == item.optInt("id") && generation != null && generation.equals(item.optString("generation"))) entry = item;
            else retained.put(item);
        }
        if (entry == null) return;
        long now = System.currentTimeMillis();
        long at = entry.getLong("at");
        long expiresAt = entry.getLong("expiresAt");
        // If Android fired this alarm genuinely early, keep it and re-arm instead of dropping it.
        if (now + EARLY_TOLERANCE_MS < at && now < expiresAt) {
            setAlarm(context, entry);
            return;
        }
        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(now);
        // If the alarm fired slightly before quiet hours ended (e.g. 08:29:55 for 08:30), re-arm right after quietEnd.
        if (quiet(prefs, calendar) && now < expiresAt) {
            long resumeAt = nextQuietEndMillis(prefs, now);
            if (resumeAt > now && resumeAt < expiresAt) {
                entry.put("at", resumeAt);
                retained.put(entry);
                if (prefs.edit().putString(PENDING, retained.toString()).commit()) {
                    setAlarm(context, entry);
                }
                return;
            }
        }
        if (!prefs.edit().putString(PENDING, retained.toString()).commit()) return;
        String today = localDate(now);
        String kind = entry.getString("kind");
        String dayKey = entry.getString("dayKey");
        long lastSentAt = prefs.getLong("lastSentAt", 0);
        int sentToday = today.equals(prefs.getString("lastSentDate", "")) ? prefs.getInt("sentCount", 0) : 0;
        if (!prefs.getBoolean("enabled", false) || foreground || !canDisplay(context)
            || !prefs.getString("accountId", "").equals(entry.getString("accountId"))
            || now >= expiresAt || quiet(prefs, calendar)
            || sentToday >= MAX_PER_DAY
            || (lastSentAt > 0 && now - lastSentAt < MIN_INTERVAL_MS)
            || ("daily".equals(kind) && (!today.equals(dayKey) || dayKey.equals(prefs.getString("readDate", ""))))
            || ("return".equals(kind) && (!today.equals(dayKey)
                || prefs.getString("lastForegroundDay", "").compareTo(entry.getString("lastVisitDay")) > 0))) return;

        Bundle metadata = new Bundle();
        metadata.putString(EXTRA_KIND, kind);
        metadata.putString(EXTRA_DAY_KEY, dayKey);
        metadata.putString(EXTRA_ACCOUNT, entry.getString("accountId"));
        if (!show(context, CHANNEL_ID, id, entry.getString("title"), entry.getString("body"), entry.getString("route"),
            entry.getString("accountId"), metadata, expiresAt - now)) return;
        // Preserve these device-level gates across logout or account changes.
        prefs.edit().putString("lastSentDate", today).putInt("sentCount", sentToday + 1).putLong("lastSentAt", now).commit();
    }

    static boolean showTest(Context context) {
        if (!canDisplay(context)) return false;
        String lang = Locale.getDefault().getLanguage();
        String title;
        String body;
        if ("es".equalsIgnoreCase(lang)) {
            title = "Notificaciones activas";
            body = "Si ves este aviso, todo funciona bien. Por la mañana llegará tu horóscopo del día.";
        } else if ("en".equalsIgnoreCase(lang)) {
            title = "Notifications are working";
            body = "If you see this, alerts are all set. Your morning horoscope will arrive here.";
        } else {
            title = "Уведомления работают";
            body = "Если ты это видишь, пуши доходят. Утром пришлём твой свежий гороскоп.";
        }
        return show(context, CHANNEL_ID, 62999, title, body, "today",
            preferences(context).getString("accountId", ""), new Bundle(), 10L * 60 * 1000);
    }
    private static boolean show(Context context, String channelId, int id, String title, String body, String route,
                                String accountId, Bundle metadata, long timeoutMs) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            boolean news = NEWS_CHANNEL_ID.equals(channelId);
            NotificationChannel channel = new NotificationChannel(channelId, news ? "NEBO · Новости" : "NEBO · Гороскоп и напоминания",
                NotificationManager.IMPORTANCE_HIGH);
            channel.enableVibration(true);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            manager.createNotificationChannel(channel);
            NotificationChannel actual = manager.getNotificationChannel(channelId);
            if (actual != null && actual.getImportance() == NotificationManager.IMPORTANCE_NONE) return false;
        }
        Intent launch = new Intent(context, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra(EXTRA_ROUTE, route).putExtra(EXTRA_ACCOUNT, accountId);
        PendingIntent tap = PendingIntent.getActivity(context, id, launch,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification notification = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_nebo_notification).setContentTitle(title)
            .setContentText(body).setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(tap).setAutoCancel(true).setOnlyAlertOnce(true).addExtras(metadata)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL).setTimeoutAfter(Math.max(timeoutMs, 60_000L)).build();
        manager.notify(NOTIFICATION_TAG, id, notification);
        return true;
    }

    // ───────────── Рассылки из админки: периодический опрос сервера ─────────────

    /** Сохраняет адрес и токен устройства; курсор не откатывается назад для того же токена. */
    static String configureInbox(Context context, String baseUrl, String token, long cursor) {
        if (baseUrl == null || !baseUrl.matches("^https://[A-Za-z0-9.-]+(?::[0-9]{1,5})?$")
            || token == null || !token.matches("^[a-f0-9]{48}$") || cursor < 0) return "invalid";
        synchronized (LOCK) {
            SharedPreferences prefs = preferences(context);
            boolean sameDevice = token.equals(prefs.getString("inboxToken", ""));
            long stored = sameDevice ? prefs.getLong("inboxCursor", 0) : 0;
            SharedPreferences.Editor editor = prefs.edit().putString("inboxBase", baseUrl).putString("inboxToken", token)
                .putLong("inboxCursor", Math.max(stored, cursor));
            if (!sameDevice) editor.remove("inboxShown");
            boolean saved = editor.commit();
            if (!saved) return "unavailable";
            schedulePoll(context);
            return "configured";
        }
    }

    private static PendingIntent pollIntent(Context context, int flags) {
        Intent intent = new Intent(context, NeboNotificationReceiver.class).setAction(ACTION_POLL);
        return PendingIntent.getBroadcast(context, POLL_REQUEST_CODE, intent, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void schedulePoll(Context context) {
        NeboPushWorker.ensurePeriodic(context);
        schedulePollAlarm(context, POLL_INTERVAL_MS);
    }

    private static void schedulePollAlarm(Context context, long delayMs) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        PendingIntent poll = pollIntent(context, PendingIntent.FLAG_UPDATE_CURRENT);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + Math.max(30_000L, delayMs), poll);
    }

    private static void cancelPoll(Context context) {
        NeboPushWorker.cancelAll(context);
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PendingIntent poll = pollIntent(context, PendingIntent.FLAG_NO_CREATE);
        if (poll == null) return;
        if (alarms != null) alarms.cancel(poll);
        poll.cancel();
    }

    private void pollAsync(Context context) {
        final PendingResult result = goAsync();
        final Context app = context.getApplicationContext();
        new Thread(() -> {
            try {
                deliverDueLocal(app);
                pollInbox(app);
            } catch (Exception ignored) {
                // Сеть недоступна или ответ битый — попробуем в следующий раз.
            } finally {
                SharedPreferences prefs = preferences(app);
                if (prefs.getBoolean("enabled", false) && !prefs.getString("inboxToken", "").isEmpty()) {
                    schedulePollAlarm(app, POLL_INTERVAL_MS);
                }
                result.finish();
            }
        }, "nebo-inbox-poll").start();
    }

    static void pollInboxNow(Context context) throws Exception {
        pollInbox(context);
    }

    private static void pollInbox(Context context) throws Exception {
        String base;
        String token;
        long cursor;
        String shown;
        synchronized (LOCK) {
            SharedPreferences prefs = preferences(context);
            base = prefs.getString("inboxBase", "");
            token = prefs.getString("inboxToken", "");
            cursor = prefs.getLong("inboxCursor", 0);
            shown = prefs.getString("inboxShown", "");
            // Ручная отправка может прийти в любое время. При открытом приложении очередь ждёт.
            if (base.isEmpty() || token.isEmpty() || !prefs.getBoolean("enabled", false) || foreground
                || !canDisplay(context)) return;
        }
        URL url = new URL(base + "/api/app/push/inbox?token=" + URLEncoder.encode(token, "UTF-8") + "&after=" + cursor
            + "&version=2&shown=" + URLEncoder.encode(shown, "UTF-8"));
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setConnectTimeout(8000);
        connection.setReadTimeout(8000);
        connection.setRequestProperty("Accept", "application/json");
        String body;
        try {
            if (connection.getResponseCode() != 200) return;
            try (InputStream input = connection.getInputStream(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[4096];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    output.write(buffer, 0, read);
                    if (output.size() > 64 * 1024) return;
                }
                body = new String(output.toByteArray(), StandardCharsets.UTF_8);
            }
        } finally {
            connection.disconnect();
        }
        JSONObject payload = new JSONObject(body);
        boolean currentProtocol = payload.optInt("version") == 2;
        JSONArray messages = payload.optJSONArray("messages");
        if (messages == null) return;
        synchronized (LOCK) {
            SharedPreferences prefs = preferences(context);
            if (!token.equals(prefs.getString("inboxToken", "")) || !prefs.getBoolean("enabled", false)) return;
            String account = prefs.getString("accountId", "");
            long next = prefs.getLong("inboxCursor", 0);
            StringBuilder receipts = new StringBuilder();
            for (int i = 0; i < messages.length() && i < 3; i++) {
                JSONObject item = messages.optJSONObject(i);
                if (item == null) continue;
                long id = item.optLong("id", -1);
                String title = item.optString("title", "");
                String text = item.optString("body", "");
                String route = item.optString("route", "today");
                if (id <= 0 || (!currentProtocol && id <= next)) continue;
                if (!plainText(title, 70) || !plainText(text, 240) || !validRoute(route) || !validAccount(account)) continue;
                Bundle metadata = new Bundle();
                metadata.putString(EXTRA_KIND, "admin");
                metadata.putString(EXTRA_ACCOUNT, account);
                if (show(context, NEWS_CHANNEL_ID, 900000 + (int) (id % 90000), title, text, route, account, metadata,
                    24L * 60 * 60 * 1000)) {
                    if (receipts.length() > 0) receipts.append(',');
                    receipts.append(id);
                    next = Math.max(next, id);
                }
            }
            SharedPreferences.Editor editor = prefs.edit().putLong("inboxCursor", next);
            if (currentProtocol) editor.putString("inboxShown", receipts.toString());
            editor.commit();
        }
    }
}
