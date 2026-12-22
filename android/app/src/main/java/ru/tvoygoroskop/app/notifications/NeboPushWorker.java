package ru.tvoygoroskop.app.notifications;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.BackoffPolicy;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.util.concurrent.TimeUnit;

/**
 * Reliable background delivery via AndroidX WorkManager (JobScheduler).
 * Survives Doze mode, reboots, and APK updates, and only polls the server when
 * Android grants real network access inside a maintenance window.
 */
public final class NeboPushWorker extends Worker {
    private static final String PERIODIC_WORK_NAME = "nebo_push_poll_v1";
    private static final String BG_WORK_NAME = "nebo_push_bg_v1";

    public NeboPushWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context app = getApplicationContext();
        try {
            NeboNotificationReceiver.deliverDueLocal(app);
        } catch (RuntimeException ignored) {
            // Local sweep failure must not block server inbox delivery.
        }
        try {
            NeboNotificationReceiver.pollInboxNow(app);
            return Result.success();
        } catch (Exception ignored) {
            return getRunAttemptCount() < 3 ? Result.retry() : Result.success();
        }
    }

    static void ensurePeriodic(Context context) {
        try {
            Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();
            PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(
                NeboPushWorker.class, 15, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 5, TimeUnit.MINUTES)
                .build();
            WorkManager.getInstance(context.getApplicationContext()).enqueueUniquePeriodicWork(
                PERIODIC_WORK_NAME, ExistingPeriodicWorkPolicy.UPDATE, request);
        } catch (RuntimeException ignored) {
            // WorkManager unavailable in stripped test environments; AlarmManager fallback still runs.
        }
    }

    static void enqueueAfterBackground(Context context) {
        try {
            Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();
            OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(NeboPushWorker.class)
                .setInitialDelay(45, TimeUnit.SECONDS)
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 2, TimeUnit.MINUTES)
                .build();
            WorkManager.getInstance(context.getApplicationContext()).enqueueUniqueWork(
                BG_WORK_NAME, ExistingWorkPolicy.REPLACE, request);
        } catch (RuntimeException ignored) {
            // Safe fallback.
        }
    }

    static void cancelAll(Context context) {
        try {
            WorkManager wm = WorkManager.getInstance(context.getApplicationContext());
            wm.cancelUniqueWork(PERIODIC_WORK_NAME);
            wm.cancelUniqueWork(BG_WORK_NAME);
        } catch (RuntimeException ignored) {
            // Safe fallback.
        }
    }
}
