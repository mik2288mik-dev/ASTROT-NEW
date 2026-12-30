import {
  DEFAULT_NATIVE_NOTIFICATION_SETTINGS, isNativeNotificationQuiet, localNotificationDayKey,
  makeNativeReadyNotification, normalizeNativeNotificationSettings, normalizeSkyEvents,
  planNativeNotifications, resolveNotificationSign,
} from '../lib/nativeNotificationPolicy';
import { EN_PUSH_LINES, EN_RETURN_PUSHES, ES_PUSH_LINES, ES_RETURN_PUSHES, RU_PUSH_LINES, RU_RETURN_PUSHES } from '../lib/nativePushLines';
import { forecastCopy, readyCopy } from '../lib/nativePushCopy';
import { RETENTION_NOTIFICATION_SCENARIO_SEEDS } from '../lib/retentionNotificationCatalog';
import { findForbiddenNotificationTerms } from '../lib/notificationEngineRules';

const account = {
  accountId: '1001',
  language: 'ru' as const,
  isSetup: true,
  settings: DEFAULT_NATIVE_NOTIFICATION_SETTINGS,
};
const now = new Date(2026, 10, 27, 8);
const forecast = (dayKey: string, title = 'День на твоей волне') => ({
  dayKey, title, text: 'Сегодня тебе проще взяться за новое. Оставь место для любимого занятия.',
});

describe('Android notification policy', () => {
  it('keeps explicit opt-outs and discards old controls', () => {
    expect(normalizeNativeNotificationSettings(undefined)).toEqual({ enabled: true });
    expect(normalizeNativeNotificationSettings({
      enabled: false, morningTime: '07:00', mode: 'important', quietStart: '00:00',
    })).toEqual({ enabled: false });
  });

  it('uses local weekday and weekend times and the actual forecast text', () => {
    const plans = planNativeNotifications({
      ...account, now, forecasts: [forecast('2026-11-27'), forecast('2026-11-28', 'День без больших планов')],
    });
    expect(plans.filter((plan) => plan.kind === 'daily').slice(0, 2).map(({ title, body, at, kind }) => [title, body, new Date(at).getHours(), new Date(at).getMinutes(), kind])).toEqual([
      ['День на твоей волне', 'Сегодня тебе проще взяться за новое.', 8, 30, 'daily'],
      ['День без больших планов', 'Сегодня тебе проще взяться за новое.', 10, 0, 'daily'],
    ]);
  });

  it('schedules lively daily morning pushes even without cached AI forecast, while skipping already-read day', () => {
    expect(planNativeNotifications({ ...account, now }).some((plan) => plan.kind === 'daily')).toBe(true);
    expect(planNativeNotifications({
      ...account, now, readDate: '2026-11-27', forecasts: [forecast('2026-11-27')],
    }).some((plan) => plan.kind === 'daily' && plan.dayKey === '2026-11-27')).toBe(false);
  });

  it('requires a ready profile, valid clock and enabled settings', () => {
    const options = { ...account, now, forecasts: [forecast('2026-11-27')] };
    expect(planNativeNotifications({ ...options, accountId: '' })).toEqual([]);
    expect(planNativeNotifications({ ...options, isSetup: false })).toEqual([]);
    expect(planNativeNotifications({ ...options, settings: { enabled: false } })).toEqual([]);
    expect(planNativeNotifications({ ...options, now: new Date(NaN) })).toEqual([]);
  });

  it('chooses an earlier time for a full moon and allows the evening event window', () => {
    const plans = planNativeNotifications({
      ...account, now, skyEvents: [
        { dayKey: '2026-11-27', kind: 'full_moon' },
        { dayKey: '2026-11-28', kind: 'new_moon' },
      ],
    });
    expect(plans.filter((plan) => plan.kind === 'sky').map(({ kind, at }) => [kind, new Date(at).getHours()])).toEqual([['sky', 17], ['sky', 21]]);
    expect(isNativeNotificationQuiet(new Date(2026, 10, 27, 8, 29))).toBe(true);
    expect(isNativeNotificationQuiet(new Date(2026, 10, 27, 8, 30))).toBe(false);
    expect(isNativeNotificationQuiet(new Date(2026, 10, 27, 22))).toBe(true);
  });

  it('uses birthday and calendar details only for the relevant date', () => {
    const plans = planNativeNotifications({ ...account, now, profile: { birthDate: '1990-11-28', name: 'Михаил' } });
    expect(plans).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'birthday', dayKey: '2026-11-28', title: 'С днём рождения, Михаил!' }),
      expect.objectContaining({ kind: 'holiday', dayKey: '2026-12-01', title: 'С первым днём зимы!' }),
    ]));
  });

  it('passes a stable event and day to the per-account copy rotation', () => {
    const skyEvents = [{ dayKey: '2026-11-29', kind: 'full_moon' as const }];
    const variant = jest.fn().mockReturnValue(3);
    const plans = planNativeNotifications({ ...account, now, skyEvents, variant });
    expect(variant).toHaveBeenCalledWith('full_moon', '2026-11-29');
    expect(plans.find((item) => item.kind === 'sky')?.body).toBe(RU_PUSH_LINES.full_moon[3]);
  });

  it('chooses one extra event when there is a forecast and several other reasons to send', () => {
    const dayKey = '2026-11-27';
    const plans = planNativeNotifications({
      ...account, now, forecasts: [forecast(dayKey)],
      profile: { birthDate: '1990-11-27' },
      skyEvents: [{ dayKey, kind: 'full_moon' }],
      storyRelease: { dayKey, seriesTitle: 'Сказка', episodeTitle: 'Глава вторая' },
    });
    expect(plans.filter((plan) => plan.dayKey === dayKey).map((plan) => plan.kind)).toEqual(['daily', 'birthday']);
  });

  it('rotates story headlines while keeping the actual released chapter in the push', () => {
    const dayKey = '2026-11-27';
    const variant = jest.fn().mockReturnValue(3);
    const plans = planNativeNotifications({
      ...account, now, variant,
      storyRelease: { dayKey, seriesTitle: 'Сказка', episodeTitle: 'Глава вторая' },
    });
    expect(variant).toHaveBeenCalledWith('story-chapter', dayKey);
    expect(plans.find((item) => item.kind === 'story')).toMatchObject({
      title: RU_PUSH_LINES.story_chapter[3],
      body: '«Сказка». Глава вторая',
      route: 'stories',
    });
  });

  it('schedules daily tomorrow and fun return nudges on days 2, 3, 5, 7, 14 when absent', () => {
    const lastVisitDay = '2026-11-29';
    const now = new Date(2026, 10, 29, 20);
    const forecasts = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-06', '2026-12-07'].map((day) => forecast(day));
    const plans = planNativeNotifications({ ...account, now, lastVisitDay, forecasts, variant: () => 1 });
    expect(plans.filter((plan) => plan.kind === 'daily' || plan.kind === 'return')).toEqual([
      expect.objectContaining({ dayKey: '2026-11-30', kind: 'daily', route: 'today' }),
      expect.objectContaining({ dayKey: '2026-12-01', kind: 'return', route: 'today', lastVisitDay, ...RU_RETURN_PUSHES[2][1] }),
      expect.objectContaining({ dayKey: '2026-12-02', kind: 'return', route: 'today', lastVisitDay, ...RU_RETURN_PUSHES[3][1] }),
      expect.objectContaining({ dayKey: '2026-12-04', kind: 'return', route: 'day-card', lastVisitDay, ...RU_RETURN_PUSHES[5][1] }),
      expect.objectContaining({ dayKey: '2026-12-06', kind: 'return', route: 'day-card', lastVisitDay, ...RU_RETURN_PUSHES[7][1] }),
      expect.objectContaining({ dayKey: '2026-12-13', kind: 'return', route: 'today', lastVisitDay, ...RU_RETURN_PUSHES[14][1] }),
    ]);
  });

  it('keeps sky event alongside return nudge on a full moon return day', () => {
    const dayKey = '2026-12-04';
    const plans = planNativeNotifications({
      ...account, now: new Date(2026, 11, 1, 18), lastVisitDay: '2026-12-01',
      skyEvents: [{ dayKey, kind: 'full_moon' }],
    });
    expect(plans.filter((plan) => plan.dayKey === dayKey).map((p) => p.kind)).toContain('sky');
  });

  it('keeps Russian, English, and Spanish push copy clean, distinct, free of banned cliches and NEBO spam', () => {
    const returnPushes = Object.values(RU_RETURN_PUSHES).flat();
    const allRu = [
      ...Object.values(RU_PUSH_LINES).flat(),
      ...returnPushes.flatMap((push) => [push.title, push.body]),
      readyCopy('ru', 'natal')?.title || '',
      readyCopy('ru', 'natal')?.body || '',
      readyCopy('ru', 'answer')?.title || '',
      readyCopy('ru', 'answer')?.body || '',
    ].filter(Boolean);
    const uniqueRuBodies = [...Object.values(RU_PUSH_LINES).flat(), ...returnPushes.map((push) => push.body)];
    expect(new Set(uniqueRuBodies).size).toBe(uniqueRuBodies.length);

    const bannedRu = /день\s+(?:уже\s+)?готов|карта\s+готова|бывш(?:ий|ему|ую|ей)|потеряшк|^эй(?![а-яё])|в\s+кайф|на\s+лайте|залетай|(?<![а-яё])глян(?:ь|уть)|громче\s+обычного|слышны\s+особенно\s+ясно|\bNEBO\b/iu;
    for (const text of allRu) {
      expect(text).not.toMatch(bannedRu);
      expect(text).not.toContain('\u2014');
    }

    for (const seed of RETENTION_NOTIFICATION_SCENARIO_SEEDS) {
      for (const tpl of seed.templates) {
        const combined = `${tpl.title}\n${tpl.body}\n${tpl.buttonText}`;
        expect(combined).not.toMatch(bannedRu);
        expect(combined).not.toContain('\u2014');
        expect(findForbiddenNotificationTerms(`${tpl.title}\n${tpl.body}`)).toEqual([]);
      }
    }

    for (const [group, lines] of Object.entries(RU_PUSH_LINES)) {
      expect(lines.length).toBeGreaterThanOrEqual(2);
      for (const line of lines) {
        expect(line.length).toBeLessThanOrEqual(group === 'story_chapter' || group === 'daily_morning_titles' ? 70 : 180);
      }
    }
    for (const pushes of Object.values(RU_RETURN_PUSHES)) {
      expect(pushes.length).toBeGreaterThanOrEqual(2);
      for (const { title, body } of pushes) {
        expect(title.length).toBeLessThanOrEqual(70);
        expect(body.length).toBeLessThanOrEqual(160);
      }
    }

    const allIntl = [
      ...Object.values(EN_PUSH_LINES).flat(),
      ...Object.values(EN_RETURN_PUSHES).flat().flatMap((p) => [p.title, p.body]),
      ...Object.values(ES_PUSH_LINES).flat(),
      ...Object.values(ES_RETURN_PUSHES).flat().flatMap((p) => [p.title, p.body]),
    ];
    for (const text of allIntl) {
      expect(text).not.toContain('\u2014');
      expect(text).not.toMatch(/\bNEBO\b|day is ready|birth chart is ready/i);
    }
  });

  it('retains existing sign selection and validates the sky event payload', () => {
    expect(resolveNotificationSign('leo', '2000-03-01')).toBe('Leo');
    expect(resolveNotificationSign(null, '2000-03-01')).toBe('Pisces');
    expect(normalizeSkyEvents([{ dayKey: '2026-11-28', kind: 'fake' }])).toEqual([]);
  });

  it('opens a completed answer, and requires actual content for a ready forecast', () => {
    const eligible = { ...account, now: new Date(2026, 10, 28, 14) };
    expect(makeNativeReadyNotification({ ...eligible, route: 'answer' })).toMatchObject({ kind: 'ready', route: 'answer' });
    expect(makeNativeReadyNotification({ ...eligible, route: 'today' })).toBeNull();
    const copy = forecastCopy('День на твоей волне', 'Сегодня тебе проще взяться за новое.');
    expect(makeNativeReadyNotification({ ...eligible, route: 'today', copy: copy! })).toMatchObject({ route: 'today', title: copy!.title });
    expect(localNotificationDayKey(new Date(NaN))).toBe('');
  });

  it('strips ISO control characters from forecast copy and gives return nudges a 4-hour Doze-safe window', () => {
    const cleaned = forecastCopy('День\u0007 на\n волне\u0085 ', 'Сегодня\u0007 спокойно.\u009b Идём дальше.');
    expect(cleaned).toEqual({ title: 'День на волне', body: 'Сегодня спокойно.', route: 'today' });
    const plans = planNativeNotifications({
      ...account,
      now: new Date(2026, 10, 29, 20),
      lastVisitDay: '2026-11-29',
    });
    const returnPush = plans.find((plan) => plan.kind === 'return');
    expect(returnPush).toBeDefined();
    expect(returnPush!.expiresAt - returnPush!.at).toBe(4 * 3_600_000);
  });
});
