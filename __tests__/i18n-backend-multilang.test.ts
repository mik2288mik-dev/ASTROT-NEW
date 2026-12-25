jest.mock('../lib/openaiResponses', () => ({
  createLunaStructuredResponse: jest.fn(),
  createOpenAILunaStructuredResponse: jest.fn(),
  getOpenAIResponsesClient: jest.fn(() => null),
  OPENAI_LUNA_MODEL: 'mock-luna',
}));

import * as engine from 'astronomy-engine';
import type { SignHoroscopeReadingV2 } from '../types';
import {
  NEBO_LANG_HEADER,
  normalizeRequestLanguage,
  resolveRequestLanguage,
} from '../lib/requestLanguage';
import { applyClientLanguageHeaders } from '../services/apiClient';
import {
  buildPersonalForecastBirthProfileFingerprint,
  buildPersonalForecastCacheKey,
  buildPersonalForecastInputHash,
  createUnavailablePersonalForecast,
  formatPersonalForecastDateLabel,
} from '../lib/personalForecastContract';
import {
  getPersonalForecastSystemPrompt,
  getPersonalPeriodForecastSystemPrompt,
} from '../lib/voice/contracts/personalForecast';
import { buildPeriodCacheIdentity } from '../lib/periodPreparation';
import { buildMonthCopyRequest, validateMonthCopy } from '../lib/monthCalendarCopy';
import { buildCanvasMonthCalendar } from '../lib/canvasApp/monthCalendar';
import { buildWeekOverview, sphereLabel } from '../lib/canvasApp/weekOverview';
import { buildYearAheadCacheKey, calculateYearAheadTransits } from '../lib/yearAheadGeneration';
import {
  clearOnDemandSignInFlightForTests,
  ensureOnDemandSignHoroscope,
  isOnDemandSignLanguage,
} from '../lib/horoscope/signOnDemand';
import { isSignMonthComplete } from '../lib/horoscope/signMonthScheduler';
import { generateSignHoroscopeBatchWithRunner } from '../lib/horoscope/signGeneration';
import type { SignSkyBatchDigest } from '../lib/horoscope/signSkyDigest';
import { buildOraclePrompts } from '../pages/api/content/oracle/interpret';
import {
  buildAstrologerInstructions,
  buildFallbackReply,
} from '../pages/api/content/astrologer/chat';
import { natalUnifiedReadingCacheOptions } from '../lib/natalReading/unifiedApi';
import {
  buildNatalQuestionPrompt,
  moderateNatalQuestion,
} from '../lib/natalReading/natalQuestion';
import { buildSignCompatibilityCacheKey } from '../lib/synastry/signCompatibility';
import {
  makeNativeReadyNotification,
  planNativeNotifications,
} from '../lib/nativeNotificationPolicy';
import {
  birthdayCopy,
  dailyMorningCopy,
  holidayCopy,
  moodCopy,
  readyCopy,
  returnCopy,
  seasonCopy,
  skyEventCopy,
  storyCopy,
} from '../lib/nativePushCopy';
import samples from './fixtures/readingSamples.json';

const CYRILLIC = /[\u0400-\u04FF]/u;
const EM_DASH = /\u2014/u;

describe('Stage 3A: Backend multi-language resolution & propagation', () => {
  test('resolveRequestLanguage honors explicit bodyLang -> query -> body -> X-NEBO-Lang -> profile -> default ru', () => {
    expect(resolveRequestLanguage(undefined)).toBe('ru');
    expect(resolveRequestLanguage({ headers: { [NEBO_LANG_HEADER]: 'es' } })).toBe('es');
    expect(resolveRequestLanguage({ headers: { 'X-NEBO-Lang': 'en-US' } })).toBe('en');
    expect(resolveRequestLanguage({ query: { lang: 'es-MX' }, headers: { 'x-nebo-lang': 'en' } })).toBe('es');
    expect(resolveRequestLanguage({ body: { language: 'en' }, headers: { 'x-nebo-lang': 'es' } })).toBe('en');
    expect(resolveRequestLanguage({ query: { lang: 'en' } }, 'es', 'ru')).toBe('es');
    expect(resolveRequestLanguage({ headers: {} }, undefined, 'es')).toBe('es');
    expect(resolveRequestLanguage({ headers: { 'x-nebo-lang': 'fr' } }, undefined, 'de')).toBe('ru');
  });

  test('normalizeRequestLanguage parses short and regional locale codes', () => {
    expect(normalizeRequestLanguage('ru-RU')).toBe('ru');
    expect(normalizeRequestLanguage('en-GB')).toBe('en');
    expect(normalizeRequestLanguage('es-419')).toBe('es');
    expect(normalizeRequestLanguage(['', 'es'])).toBe('es');
    expect(normalizeRequestLanguage('pt-BR')).toBeNull();
  });

  test('applyClientLanguageHeaders attaches X-NEBO-Lang and Accept-Language without overriding explicit caller headers', () => {
    const esHeaders = applyClientLanguageHeaders(new Headers(), 'es');
    expect(esHeaders.get('X-NEBO-Lang')).toBe('es');
    expect(esHeaders.get('Accept-Language')).toBe('es');

    const custom = new Headers({ 'X-NEBO-Lang': 'en' });
    applyClientLanguageHeaders(custom, 'es');
    expect(custom.get('X-NEBO-Lang')).toBe('en');
    expect(custom.get('Accept-Language')).toBe('es');
  });
});

describe('Stage 3A: Cache key isolation across RU / EN / ES', () => {
  test('personal forecast cache keys and input hashes never collide across ru, en, es', () => {
    const baseProfile = {
      id: 'user-42',
      name: 'Elena',
      birthDate: '1992-05-14',
      birthTime: '09:30',
      birthPlace: 'Madrid',
      birthTimezone: 'Europe/Madrid',
      gender: 'female' as const,
    };
    const keys = (['ru', 'en', 'es'] as const).map((language) => {
      const birthProfileFingerprint = buildPersonalForecastBirthProfileFingerprint({
        ...baseProfile,
        language,
      });
      const input = {
        userId: 'user-42',
        birthProfileFingerprint,
        generationTier: 'premium' as const,
        period: 'day' as const,
        periodKey: '2026-12-25',
        timezone: 'Europe/Madrid',
        language,
        modelId: 'gpt-5-mini',
      };
      return {
        language,
        cacheKey: buildPersonalForecastCacheKey(input),
        inputHash: buildPersonalForecastInputHash(input),
      };
    });

    expect(new Set(keys.map((item) => item.cacheKey)).size).toBe(3);
    expect(new Set(keys.map((item) => item.inputHash)).size).toBe(3);

    const esForecast = createUnavailablePersonalForecast('day', '2026-12-25', 'Europe/Madrid', 'es', 'generating', 'TEST');
    expect(esForecast.dateLabel).toBe(formatPersonalForecastDateLabel({
      period: 'day',
      periodStart: '2026-12-25',
      periodEnd: '2026-12-25',
    }, 'es'));
    expect(CYRILLIC.test(esForecast.dateLabel)).toBe(false);
  });

  test('period calendar (week & month), year ahead, natal unified, and sign compatibility cache keys isolate ru / en / es', () => {
    const natal = { sun: 120, moon: 45, venus: 140, mars: 210, mercury: 115, ascendant: 10 };
    const monthIds = (['ru', 'en', 'es'] as const).map((language) => buildPeriodCacheIdentity({
      chartInputHash: 'chart-hash-1',
      chartId: 7,
      natal,
      key: '2026-12',
      version: 'calendar-month-v8',
      language,
    }));
    expect(new Set(monthIds.map((item) => item.cacheKey)).size).toBe(3);
    expect(new Set(monthIds.map((item) => item.hash)).size).toBe(3);

    const yearKeys = (['ru', 'en', 'es'] as const).map((language) => buildYearAheadCacheKey(2027, language));
    expect(new Set(yearKeys).size).toBe(3);

    const signCompatKeys = (['ru', 'en', 'es'] as const).map((language) => buildSignCompatibilityCacheKey('aries', 'leo', language));
    expect(new Set(signCompatKeys).size).toBe(3);

    const chart = samples.people[0].chart;
    const natalKeys = (['ru', 'en', 'es'] as const).map((language) => natalUnifiedReadingCacheOptions({
      user: { id: 'u1' },
      profile: {
        id: 'u1',
        name: 'Ana',
        birthDate: '1990-04-12',
        birthTime: '12:00',
        birthPlace: 'Madrid',
        isSetup: true,
        language: 'ru',
        theme: 'light',
        isPremium: true,
      },
      language,
      chartId: 99,
      chartData: chart as any,
    }, 'premium').cacheKey);
    expect(new Set(natalKeys).size).toBe(3);
  });

  test('week overview, year ahead transits, and month calendar copy support EN & ES without Russian leaks or em-dashes', () => {
    const natal = { sun: 346.2, moon: 333.3, venus: 338.9, mars: 57.3, mercury: 324.1, ascendant: 217.0 };
    const weekEn = buildWeekOverview(engine, natal, '2026-12-21', 'en');
    const weekEs = buildWeekOverview(engine, natal, '2026-12-21', 'es');
    expect(sphereLabel('Любовь', 'en')).toBe('Love');
    expect(sphereLabel('Любовь', 'es')).toBe('Amor');
    expect(CYRILLIC.test(weekEn.title)).toBe(false);
    expect(CYRILLIC.test(weekEs.title)).toBe(false);
    expect(EM_DASH.test(weekEn.title)).toBe(false);
    expect(EM_DASH.test(weekEs.title)).toBe(false);
    expect(weekEs.series.every((s) => !CYRILLIC.test(s.label))).toBe(true);

    const yearEs = calculateYearAheadTransits({
      positions: { sun: { longitude: 346.2 }, moon: { longitude: 333.3 }, venus: { longitude: 338.9 }, mars: { longitude: 57.3 }, mercury: { longitude: 324.1 } },
      angles: { ascendant: { longitude: 217.0 } },
    }, 2027, 'Europe/Madrid', 'es');
    expect(yearEs[0].label).toBe('Enero 2027');
    expect(yearEs[11].label).toBe('Diciembre 2027');
    expect(yearEs.every((m) => !CYRILLIC.test(m.label))).toBe(true);

    const days = buildCanvasMonthCalendar(engine, natal, '2026-12');
    const esReq = buildMonthCopyRequest(days, 'es');
    expect(CYRILLIC.test(esReq.instructions)).toBe(false);
    expect(EM_DASH.test(esReq.instructions)).toBe(false);

    // Validate clean Spanish output passes month copy validation without false Russian rejections
    const fakeDays = days.map((day, idx) => ({
      date: day.key,
      text: `Jornada numero ${idx + 1} con ritmo claro y conversaciones directas que ayudan a ordenar planes sencillos sin apuro.`,
      aspectIds: day.rating === 'neutral'
        ? []
        : day.rating === 'mixed'
          ? [
              day.aspects.find((a) => a.tone === 'good')!.id,
              day.aspects.find((a) => a.tone === 'hard')!.id,
            ]
          : [day.aspects.find((a) => a.tone === day.rating)!.id],
    }));
    const validated = validateMonthCopy({ days: fakeDays }, days, 'es');
    expect(Object.keys(validated).length).toBe(days.length);
  });

  test('personal forecast EN & ES system prompts have no em-dashes and match target language', () => {
    for (const lang of ['en', 'es'] as const) {
      const dayPrompt = getPersonalForecastSystemPrompt(lang, 'today');
      const weekPrompt = getPersonalPeriodForecastSystemPrompt(lang, 'week');
      const monthPrompt = getPersonalPeriodForecastSystemPrompt(lang, 'month');
      expect(CYRILLIC.test(dayPrompt)).toBe(false);
      expect(CYRILLIC.test(weekPrompt)).toBe(false);
      expect(CYRILLIC.test(monthPrompt)).toBe(false);
      expect(EM_DASH.test(dayPrompt)).toBe(false);
      expect(EM_DASH.test(weekPrompt)).toBe(false);
      expect(EM_DASH.test(monthPrompt)).toBe(false);
    }
  });
});

describe('Stage 3A: On-demand EN/ES sign horoscopes & RU-only cron', () => {
  beforeEach(() => {
    clearOnDemandSignInFlightForTests();
  });

  test('generates EN and ES on demand once, caches in DB by language, deduplicates concurrent calls, and never generates RU on demand', async () => {
    const dbStore = new Map<string, SignHoroscopeReadingV2>();
    let generateCalls = 0;

    const runtime = {
      readCached: async (period: any, sign: any, periodKey: string, language: any) => {
        return dbStore.get(`${period}:${periodKey}:${sign}:${language}`) || null;
      },
      buildDigest: (period: any, periodKey: string): SignSkyBatchDigest => ({
        period,
        periodKey,
        rangeStart: periodKey,
        rangeEnd: periodKey,
        timezone: 'Europe/Moscow',
        signs: [{ sign: 'Aries', rulers: [], solarHousePlacements: [], aspects: [], events: [] } as any],
      } as any),
      generate: async (digest: any, signs: readonly any[], language: any) => {
        generateCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 25));
        return generateSignHoroscopeBatchWithRunner(digest, signs, language, async (req) => {
          expect(EM_DASH.test(req.system)).toBe(false);
          if (language === 'es') expect(CYRILLIC.test(req.system)).toBe(false);
          return JSON.stringify({
            readings: signs.map((sign) => ({
              sign,
              headline: language === 'es' ? 'Un paso claro hoy' : 'A clear move today',
              text: language === 'es'
                ? 'Hoy las conversaciones fluyen con calma y conviene cerrar un acuerdo sencillo antes de la tarde.\n\nNo corras con decisiones grandes: una pausa breve aclara todo.'
                : 'Conversations move easily today and a direct check-in helps settle an open plan before evening.\n\nSkip rushing a big choice: a brief pause keeps everything clear.',
            })),
          });
        });
      },
      store: async (period: any, periodKey: string, language: any, reading: SignHoroscopeReadingV2) => {
        dbStore.set(`${period}:${periodKey}:${reading.sign}:${language}`, reading);
      },
    };

    expect(isOnDemandSignLanguage('ru')).toBe(false);
    expect(isOnDemandSignLanguage('en')).toBe(true);
    expect(isOnDemandSignLanguage('es')).toBe(true);

    // RU cache miss never triggers on-demand generation
    const ruMiss = await ensureOnDemandSignHoroscope('day', 'Aries', '2026-12-25', 'ru', runtime);
    expect(ruMiss).toBeNull();
    expect(generateCalls).toBe(0);

    // Concurrent ES requests deduplicate to ONE generation call
    const [esFirst, esConcurrent] = await Promise.all([
      ensureOnDemandSignHoroscope('day', 'Aries', '2026-12-25', 'es', runtime),
      ensureOnDemandSignHoroscope('day', 'Aries', '2026-12-25', 'es', runtime),
    ]);
    expect(generateCalls).toBe(1);
    expect(esFirst?.source).toBe('generated');
    expect(esConcurrent?.reading.headline).toBe('Un paso claro hoy');

    // Subsequent ES request hits cache with zero extra OpenAI calls
    const esCached = await ensureOnDemandSignHoroscope('day', 'Aries', '2026-12-25', 'es', runtime);
    expect(esCached?.source).toBe('cache');
    expect(generateCalls).toBe(1);

    // EN request for same sign & date is isolated from ES cache and generates once for EN
    const enFirst = await ensureOnDemandSignHoroscope('day', 'Aries', '2026-12-25', 'en', runtime);
    expect(enFirst?.source).toBe('generated');
    expect(enFirst?.reading.headline).toBe('A clear move today');
    expect(generateCalls).toBe(2);
  });

  test('signMonthScheduler completeness check inspects ONLY ru (never prewarms en/es)', async () => {
    const queriedLanguages = new Set<string>();
    const complete = await isSignMonthComplete(
      '2026-12',
      new Date('2026-12-25T10:00:00Z'),
      async (_period, _periodKey, language) => {
        queriedLanguages.add(language);
        return {};
      },
    );
    expect(complete).toBe(false);
    expect([...queriedLanguages]).toEqual(['ru']);
  });
});

describe('Stage 3A: Oracle, Astrologer Chat & Natal Question EN/ES prompts', () => {
  test('Oracle prompts select native EN and ES instructions for Tarot and Runes without em-dashes', () => {
    const enTarot = buildOraclePrompts({
      kind: 'tarot',
      spreadTitle: 'Three Cards',
      question: 'Should I take the new role?',
      items: [{ slot: 'Now', name: 'The Sun', keyword: 'clarity' }],
      hasChart: true,
      userName: 'Alex',
      sunSign: 'Leo',
      moonSign: 'Libra',
      ascSign: 'Taurus',
      memoryItems: [],
      lang: 'en',
    });
    expect(CYRILLIC.test(enTarot.instructions)).toBe(false);
    expect(CYRILLIC.test(enTarot.userPrompt)).toBe(false);
    expect(EM_DASH.test(enTarot.instructions)).toBe(false);
    expect(enTarot.instructions).toContain('Rider-Waite-Smith Tarot');

    const esRunes = buildOraclePrompts({
      kind: 'runes',
      spreadTitle: 'Tres Runas',
      question: '¿Cómo irá mi semana?',
      items: [{ slot: 'Base', name: 'Fehu', keyword: 'impulso' }],
      hasChart: false,
      userName: '',
      sunSign: '',
      moonSign: '',
      ascSign: '',
      memoryItems: [],
      lang: 'es',
    });
    expect(CYRILLIC.test(esRunes.instructions)).toBe(false);
    expect(CYRILLIC.test(esRunes.userPrompt)).toBe(false);
    expect(EM_DASH.test(esRunes.instructions)).toBe(false);
    expect(esRunes.instructions).toContain('Futhark Antiguo');
  });

  test('Astrologer Chat selects native EN and ES instructions and localized fallbacks without em-dashes', () => {
    for (const lang of ['en', 'es'] as const) {
      const chatInstr = buildAstrologerInstructions(false, lang);
      const proactiveInstr = buildAstrologerInstructions(true, lang);
      const fbChat = buildFallbackReply({ message: 'How is my week?', userContext: { name: 'Lucia' } }, lang);
      const fbYesNo = buildFallbackReply({
        inChatSpread: { kind: 'yesno', title: 'Yes / No', cards: [{ slot: 'Card', name: 'The Star', keyword: 'hope' }] },
      }, lang);

      for (const value of [chatInstr, proactiveInstr, fbChat.verdictTag, fbChat.reply, ...fbChat.followUpChips, fbYesNo.verdictTag, fbYesNo.reply, ...fbYesNo.followUpChips]) {
        expect(CYRILLIC.test(value)).toBe(false);
        expect(EM_DASH.test(value)).toBe(false);
      }
    }
  });

  test('Natal questions moderate and build Spanish prompts cleanly', () => {
    const mod = moderateNatalQuestion({
      question: '¿Por qué me cuesta tomar decisiones en el trabajo según mi carta natal?',
      language: 'es',
    });
    expect(mod.status).toBe('approved');

    const prompt = buildNatalQuestionPrompt('es', {
      chartId: 1,
      interpretationVersion: 'v1',
      approvedMeanings: [],
      recentMessages: [],
      question: '¿Cómo manejo mis relaciones?',
    });
    expect(prompt).toContain('Responde en español');
    expect(CYRILLIC.test(prompt)).toBe(false);
    expect(EM_DASH.test(prompt)).toBe(false);
  });
});

describe('Stage 3A: Android native push notifications in Spanish (ES)', () => {
  test('all Spanish push notification copy builders emit warm natural Spanish with zero Cyrillic and zero em-dashes', () => {
    const samples = [
      dailyMorningCopy('es', 'Sofía', 0),
      dailyMorningCopy('es', 'Sofía', 1),
      dailyMorningCopy('es', undefined, 2),
      moodCopy('es', 0),
      moodCopy('es', 1),
      skyEventCopy('es', 'full_moon', 0),
      skyEventCopy('es', 'new_moon', 1),
      skyEventCopy('es', 'mercury_rx_start', 0),
      skyEventCopy('es', 'mercury_rx_end', 2),
      birthdayCopy('es', 'Mateo', 0),
      holidayCopy('es', 1, 1, 4, () => 0)!,
      holidayCopy('es', 2, 14, 6, () => 1)!,
      holidayCopy('es', 12, 25, 5, () => 2)!,
      seasonCopy('es', 'Capricorn'),
      seasonCopy('es', 'Gemini'),
      storyCopy('es', 'Noche en Lisboa', 'Capítulo 3', 0)!,
      returnCopy('es', 2, 0),
      returnCopy('es', 3, 1),
      returnCopy('es', 5, 0),
      returnCopy('es', 7, 1),
      returnCopy('es', 14, 0),
      readyCopy('es', 'natal')!,
      readyCopy('es', 'answer')!,
    ];

    expect(samples.every(Boolean)).toBe(true);
    for (const copy of samples) {
      expect(copy.title.trim().length).toBeGreaterThan(2);
      expect(copy.body.trim().length).toBeGreaterThan(10);
      expect(CYRILLIC.test(copy.title)).toBe(false);
      expect(CYRILLIC.test(copy.body)).toBe(false);
      expect(EM_DASH.test(copy.title)).toBe(false);
      expect(EM_DASH.test(copy.body)).toBe(false);
    }
  });

  test('planNativeNotifications & makeNativeReadyNotification produce Spanish notifications with zero Russian fallback', () => {
    const now = new Date(2026, 11, 25, 7, 30, 0); // Dec 25, 2026 07:30 local
    const planned = planNativeNotifications({
      accountId: 'acc-es-1',
      language: 'es',
      isSetup: true,
      settings: { enabled: true },
      now,
      lastVisitDay: '2026-12-25',
      profile: { name: 'Camila', birthDate: '1994-12-27', sign: 'Capricorn' },
      skyEvents: [{ dayKey: '2026-12-28', kind: 'full_moon' }],
      moodWeek: { startDayKey: '2026-12-25', reminderTimes: ['12:30', '19:30'] },
      storyRelease: { dayKey: '2026-12-26', seriesTitle: 'Cartas del Sur', episodeTitle: 'Episodio 2' },
    });

    expect(planned.length).toBeGreaterThan(5);
    expect(planned.some((item) => item.kind === 'daily')).toBe(true);
    expect(planned.some((item) => item.kind === 'holiday')).toBe(true);
    expect(planned.some((item) => item.kind === 'birthday')).toBe(true);
    expect(planned.some((item) => item.kind === 'sky')).toBe(true);
    expect(planned.some((item) => item.kind === 'mood')).toBe(true);
    expect(planned.some((item) => item.kind === 'story')).toBe(true);
    expect(planned.some((item) => item.kind === 'return')).toBe(true);

    for (const item of planned) {
      expect(CYRILLIC.test(item.title)).toBe(false);
      expect(CYRILLIC.test(item.body)).toBe(false);
      expect(EM_DASH.test(item.title)).toBe(false);
      expect(EM_DASH.test(item.body)).toBe(false);
    }

    const ready = makeNativeReadyNotification({
      accountId: 'acc-es-1',
      language: 'es',
      route: 'natal',
      settings: { enabled: true },
      now: new Date(2026, 11, 25, 11, 0, 0),
    });
    expect(ready).not.toBeNull();
    expect(CYRILLIC.test(ready!.title)).toBe(false);
    expect(CYRILLIC.test(ready!.body)).toBe(false);
    expect(ready!.title).toContain('carta natal');
  });
});
