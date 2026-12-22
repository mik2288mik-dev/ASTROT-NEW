import { ensureNotificationScheduler } from './lib/notificationScheduler';
import { startRuntimeHealthLog } from './lib/runtimeHealthLog';
import { startRenderBridgeHealth } from './lib/renderBridgeHealth';

startRuntimeHealthLog();
startRenderBridgeHealth();

// Notifications and owner bots start first and on their own: a failure in any
// other background worker must never silence them.
try {
  ensureNotificationScheduler('instrumentation');
} catch (error) {
  console.warn(
    '[instrumentation] failed to start notification scheduler:',
    error instanceof Error ? error.message : error
  );
}

void import('./lib/natalReading/preparation')
  .then(({ ensureNatalReadingPreparationWorker }) => ensureNatalReadingPreparationWorker())
  .catch((error) => {
    console.warn(
      '[instrumentation] natal reading preparation worker failed to start:',
      error instanceof Error ? error.message : error
    );
  });

void import('./lib/sleepStoryPrewarm')
  .then(({ scheduleSleepStoryPrewarm }) => scheduleSleepStoryPrewarm())
  .catch((error) => {
    console.warn(
      '[instrumentation] sleep story prewarm failed to start:',
      error instanceof Error ? error.message : error
    );
  });

void import('./lib/sleepStoriesWeekly')
  .then(({ scheduleWeeklySleepStory }) => scheduleWeeklySleepStory())
  .catch((error) => {
    console.warn(
      '[instrumentation] weekly sleep story failed to start:',
      error instanceof Error ? error.message : error
    );
  });

void import('./lib/horoscope/signMonthScheduler')
  .then(({ scheduleSignMonthPrewarm }) => scheduleSignMonthPrewarm())
  .catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    (globalThis as { __neboSignMonthBootError?: string }).__neboSignMonthBootError = message.slice(0, 200);
    console.warn(
      '[instrumentation] sign month prewarm scheduler failed to start:',
      message
    );
  });

void import('./lib/neboFeedEditor')
  .then(({ scheduleNeboFeedEditor }) => scheduleNeboFeedEditor())
  .catch(() => console.warn('[instrumentation] NEBO feed editor scheduler failed to start'));
