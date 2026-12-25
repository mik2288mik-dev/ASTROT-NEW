import type { SignHoroscopePeriod, SignHoroscopeReadingV2 } from '../../types';
import { normalizeRequestLanguage, type RequestLanguage } from '../requestLanguage';
import { createOpenAILunaStructuredResponse, type StrictJsonSchema } from '../openaiResponses';
import { withoutLongDash } from '../voice/punctuation';
import { normalizeZodiacKey, type ZodiacKey } from '../zodiacKeys';
import type { SignSkyBatchDigest } from './signSkyDigest';
import {
  SIGN_HOROSCOPE_READING_SCHEMA_VERSION,
  isReadableSignForecastText,
  parseSignHoroscopeJson,
} from './signContract';

export { SIGN_HOROSCOPE_MODEL } from './signContract';

export type SignHoroscopeGenerationErrorCode =
  | 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE'
  | 'SIGN_HOROSCOPE_GENERATION_FAILED'
  | 'SIGN_HOROSCOPE_VALIDATION_FAILED';

export class SignHoroscopeGenerationError extends Error {
  readonly code: SignHoroscopeGenerationErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: SignHoroscopeGenerationErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'SignHoroscopeGenerationError';
    this.code = code;
    this.status = code === 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE' ? 503 : 500;
    this.details = details;
  }
}

export type SignHoroscopeModelRunner = (request: {
  system: string;
  user: string;
  maxTokens: number;
}) => Promise<string>;

export type SignHoroscopeBatchFailure = {
  sign: ZodiacKey;
  issues: string[];
  kind?: 'invalid_response' | 'missing_sign' | 'duplicate_sign' | 'invalid_reading' | 'provider_error' | 'storage_error';
};

export type SignHoroscopeBatchGenerationResult = {
  readings: SignHoroscopeReadingV2[];
  failures: SignHoroscopeBatchFailure[];
};

const PERIOD_INSTRUCTIONS: Record<SignHoroscopePeriod, Record<RequestLanguage, string>> = {
  day: {
    ru: 'Напиши живой прогноз на этот день на «ты»: точный заголовок (3-5 слов, без общих клише) и 2 цельных абзаца через перенос строки (вместе 380-560 знаков). 1-й абзац: реальное настроение дня для этого знака и сфера, которая выходит на первый план (разговоры, близкие, работа, деньги или личный темп). 2-й абзац: один конкретный, сразу применимый шаг дня и момент, где лучше не спешить.',
    en: 'Write a vivid, grounded daily forecast: a sharp headline (3-5 words, no generic cliches) and 2 cohesive paragraphs (380-560 chars total). Paragraph 1: the real mood and main life focus of this day for the sign. Paragraph 2: one concrete, immediately usable move and where not to rush.',
    es: 'Escribe un pronóstico diario vivo y cercano en español tuteando al lector: un titular preciso (3-5 palabras, sin clichés genéricos) y 2 párrafos claros separados por salto de línea (380-560 caracteres en total). Párrafo 1: el ánimo real del día para este signo y el área que toma protagonismo (charlas, gente cercana, trabajo, dinero o ritmo personal). Párrafo 2: un paso concreto y útil para hoy y un punto donde conviene no correr.',
  },
  week: {
    ru: 'Напиши живой прогноз на эту неделю на «ты»: выразительный заголовок (3-5 слов) и 2-3 абзаца через перенос строки (вместе 580-820 знаков). Покажи реальный ритм недели (когда проще договариваться и действовать, а когда лучше сбавить темп), что главное в отношениях и делах/деньгах, и куда не стоит тратить нервы.',
    en: 'Write a vivid, grounded weekly forecast: a sharp headline (3-5 words) and 2-3 cohesive paragraphs (580-820 chars total). Show the real rhythm of the week (when momentum builds vs when to ease off), what matters most in relationships and work/money, and what not to waste energy on.',
    es: 'Escribe un pronóstico semanal vivo y claro en español tuteando al lector: un titular expresivo (3-5 palabras) y 2-3 párrafos separados por salto de línea (580-820 caracteres en total). Muestra el ritmo real de la semana (cuándo fluyen mejor los acuerdos y cuándo bajar revoluciones), lo esencial en relaciones y trabajo/dinero, y en qué no gastar energías.',
  },
  month: {
    ru: 'Напиши содержательный прогноз на этот месяц на «ты»: сильный заголовок (3-5 слов) и 3 абзаца через перенос строки (вместе 720-980 знаков). 1-й абзац: главный сюжет и поворот месяца для знака. 2-й абзац: любовь, близкие, работа и деньги - где открываются двери, а где лучше не давить. 3-й абзац: простой и ясный ориентир, чтобы пройти месяц спокойно и в удовольствие.',
    en: 'Write a rich, grounded monthly forecast: a strong headline (3-5 words) and 3 cohesive paragraphs (720-980 chars total). Paragraph 1: the main story and shift of the month for the sign. Paragraph 2: love, close people, work, and money. Paragraph 3: a clear grounded compass for the month.',
    es: 'Escribe un pronóstico mensual completo y cercano en español tuteando al lector: un titular sólido (3-5 palabras) y 3 párrafos separados por salto de línea (720-980 caracteres en total). Párrafo 1: el hilo principal y el giro del mes para el signo. Párrafo 2: amor, cercanía, trabajo y dinero - dónde se abren puertas y dónde no conviene presionar. Párrafo 3: una orientación clara para vivir el mes con calma y disfrute.',
  },
};

function promptSystem(language: RequestLanguage): string {
  if (language === 'es') {
    return `Eres la voz editorial de NEBO, una aplicación de astrología cálida, clara y humana. Escribe un pronóstico vivo y preciso en español para cada signo del zodiaco solicitado y el período indicado usando el cálculo real de Swiss Ephemeris entregado.

CÓMO USAR EL CÁLCULO (capa interna):
- Para cada signo, observa sus regentes (rulers), solarHousePlacements (áreas activadas: 1 ritmo personal, 2 dinero y compras, 3 charlas y trámites, 4 hogar y familia, 5 amor y disfrute, 6 trabajo diario y cuerpo, 7 pareja y acuerdos, 8 dinero compartido y cambios, 9 viajes y planes grandes, 10 carrera y resultados, 11 amistades e ideas, 12 descanso y calma), los aspectos más exactos, planetas retrógrados y eventos.
- Traduce esos movimientos reales del cielo a situaciones humanas reconocibles. NUNCA nombres planetas, signos, casas, tránsitos, aspectos, orbes ni términos astrológicos en el texto visible.

REGLAS DE VOZ NEBO:
- Habla directo de "tú", como un amigo atento y agudo. Sin prosa rígida, sin palabras de coaching ("recurso interior", "potencial", "consciencia", "punto de crecimiento", "sostén interno") y sin clichés místicos ("Universo", "vibraciones", "energías cósmicas", "señales kármicas").
- Mantén una redacción neutra en género porque el horóscopo del signo lo leen personas de cualquier género.
- Nunca inventes biografía privada, diagnósticos, indicaciones médicas o financieras ni promesas garantizadas.
- Sin rayas largas (usa solo coma, dos puntos, punto o guion corto -), sin emojis y sin listas con viñetas. Separa párrafos con \\n\\n.
- Si se solicitan varios signos en una misma respuesta, cada signo debe tener titular, inicio, enfoque y consejo distintos.
Devuelve JSON estricto según el esquema con un arreglo readings que contenga sign, headline y text.`;
  }
  return language === 'en'
    ? `You are the editorial voice of NEBO, a warm, sharp, human astrology app. Write a distinct, vivid forecast for each requested zodiac sign and period using the supplied Swiss Ephemeris calculation.

HOW TO USE THE CALCULATION (hidden layer):
- For each sign, inspect its rulers, solarHousePlacements (life areas activated: 1 self/pace, 2 money/purchases, 3 conversations/errands, 4 home/family, 5 love/joy, 6 daily work/body, 7 partner/agreements, 8 shared money/change, 9 travel/big plans, 10 career/results, 11 friends/ideas, 12 rest/quiet), tightest aspects, retrograde states, and events (ingress/station).
- Translate those real sky shifts into ordinary, recognizable human moments - never name planets, signs, houses, transits, aspects, orbs, or astrology terms in the user-facing text.

NEBO VOICE RULES:
- Speak directly as "you", like a perceptive, warm friend. No stiff corporate prose, no coaching buzzwords (resource, potential, mindfulness, growth point, inner support), no mystical cliches (Universe, vibrations, cosmic energies, karmic signs).
- Keep wording gender-neutral because general sign readers are of any gender.
- Never invent private biography, diagnoses, financial/medical directives, or guaranteed promises.
- No em-dashes, no emojis, no bullet lists. Separate paragraphs with \\n\\n.
- ANTI-CLONE RULE: Across all requested signs in one response, every sign must have a genuinely different headline, opening hook, emotional angle, and practical tip. Never repeat the same template advice across signs.
Return strict JSON matching the schema with a readings array containing sign, headline, and text.`
    : `Ты редакционный голос астрологического приложения NEBO. Напиши для каждого запрошенного знака тёплый, точный и по-настоящему живой прогноз на указанный период по переданному расчёту Swiss Ephemeris.

КАК РАБОТАТЬ С АСТРОНОМИЧЕСКИМ РАСЧЁТОМ (скрытый слой):
- Для каждого знака смотри на его управителей (rulers), дома от знака (solarHousePlacements: 1 личный темп и самочувствие, 2 деньги и покупки, 3 разговоры и дела в дороге, 4 дом и семья, 5 любовь и радость, 6 рабочая рутина и тело, 7 партнёр и договорённости, 8 общие финансы и перемены, 9 планы и поездки, 10 работа и результат, 11 друзья и идеи, 12 отдых и тишина), самые точные аспекты (минимальный orb), ретроградность и смены знаков/развороты (events).
- Переводи эти реальные сдвиги в живые человеческие ситуации - так, чтобы читатель узнавал своё состояние и день, но в самом тексте НИКОГДА не упоминай планеты, аспекты, дома, транзиты, орбы, ретроградность и астрологический жаргон.

ПРАВИЛА СТИЛЯ NEBO:
- Обращайся строго на «ты» (никогда на «вы» или «ваш»).
- Пиши живым, ясным разговорным русским языком, как внимательный и умный друг: без канцелярита, сухих отчётов, пафоса, мистики («Вселенная», «вибрации», «энергии космоса») и коуч-жвачки («ресурс», «потенциал», «осознанность», «проработка», «вектор», «держать фокус», «замедлиться», «личные границы»).
- Общий знак читают и мужчины, и женщины: используй нейтральные формы без привязки к полу (вместо «ты устал/устала» пиши «может накопиться усталость», «легче получится», «захочется», «стоит»).
- Пиши полными ясными предложениями: что именно может сработать, в чём подвох и что конкретно поможет. Никаких шаблонных отписок вроде «хороший день для дел» или «удели время близким».
- Не выдумывай факты личной биографии, не ставь диагнозов, не давай инвестиционных указаний и не обещай гарантированных событий.
- Никогда не используй длинное тире (—), эмодзи и списки с буллитами; для пауз ставь запятые, двоеточие или короткий дефис (-). Абзацы разделяй через \\n\\n.
- ПРАВИЛО РАЗЛИЧИЯ 12 ЗНАКОВ: в одном ответе у всех знаков должны быть принципиально разные заголовки, разные первые фразы, разные сюжеты и разные советы. Не повторяй один и тот же вывод для двух знаков разными словами.
Верни строгий JSON с массивом readings; для каждого знака укажи sign, headline и text.`;
}

function uniqueSigns(signs: readonly ZodiacKey[]): ZodiacKey[] {
  return signs.filter((sign, index) => signs.indexOf(sign) === index);
}

function digestForSigns(digest: SignSkyBatchDigest, signs: readonly ZodiacKey[]): SignSkyBatchDigest {
  const requested = new Set(signs);
  return {
    ...digest,
    signs: digest.signs.filter((item) => requested.has(item.sign)),
  };
}

function buildSignBatchJsonSchema(signs: readonly ZodiacKey[]): StrictJsonSchema {
  return {
    type: 'object',
    additionalProperties: false,
    required: ['readings'],
    properties: {
      readings: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['sign', 'headline', 'text'],
          properties: {
            sign: { type: 'string', enum: [...signs] },
            headline: { type: 'string' },
            text: { type: 'string' },
          },
        },
      },
    },
  };
}

function promptUser(
  digest: SignSkyBatchDigest,
  signs: readonly ZodiacKey[],
  language: RequestLanguage,
  repairIssues?: Record<string, string[]>,
): string {
  const lang = normalizeRequestLanguage(language) ?? 'ru';
  return JSON.stringify({
    signs,
    period: digest.period,
    periodKey: digest.periodKey,
    language: lang,
    instruction: PERIOD_INSTRUCTIONS[digest.period][lang],
    repairIssues: repairIssues || null,
    outputContract: {
      type: 'object',
      additionalProperties: false,
      required: ['readings'],
      properties: {
        readings: {
          type: 'array',
          requiredSigns: signs,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['sign', 'headline', 'text'],
            properties: {
              sign: { enum: signs },
              headline: { type: 'string' },
              text: { type: 'string' },
            },
          },
        },
      },
    },
    calculatedContext: digestForSigns(digest, signs),
  });
}

/** Recover only complete JSON entries if the provider truncated the outer array. */
function readCompleteTruncatedEntries(content: unknown): unknown[] | null {
  if (typeof content !== 'string') return null;
  const start = /^\s*(?:```(?:json)?\s*)?\{\s*"readings"\s*:\s*\[/iu.exec(content);
  if (!start) return null;
  const entries: unknown[] = [];
  let position = start[0].length;
  while (position < content.length) {
    while (/[\s,]/u.test(content[position] || '') && position < content.length) position += 1;
    if (content[position] !== '{') break;
    const begin = position;
    let depth = 0;
    let insideString = false;
    let escaped = false;
    for (; position < content.length; position += 1) {
      const char = content[position];
      if (insideString) {
        if (escaped) escaped = false;
        else if (char === '\\') escaped = true;
        else if (char === '"') insideString = false;
      } else if (char === '"') insideString = true;
      else if (char === '{') depth += 1;
      else if (char === '}' && --depth === 0) {
        try { entries.push(JSON.parse(content.slice(begin, position + 1))); } catch { /* Not a complete JSON entry. */ }
        position += 1;
        break;
      }
    }
    if (depth !== 0) break;
  }
  return entries.length ? entries : null;
}

async function runAttempt(
  digest: SignSkyBatchDigest,
  signs: readonly ZodiacKey[],
  language: RequestLanguage,
  runner: SignHoroscopeModelRunner,
  repairIssues?: Record<string, string[]>,
): Promise<SignHoroscopeBatchGenerationResult> {
  const content = await runner({
    system: promptSystem(language),
    user: promptUser(digest, signs, language, repairIssues),
    maxTokens: Math.min(7_500, Math.max(1_400, signs.length * 560)),
  });
  const parsed = parseSignHoroscopeJson(content);
  const items = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>).readings
    : readCompleteTruncatedEntries(content);
  if (!Array.isArray(items)) return {
    readings: [],
    failures: signs.map((sign) => ({ sign, kind: 'invalid_response', issues: ['readings must be an array'] })),
  };
  const requested = new Set(signs);
  const readings: SignHoroscopeReadingV2[] = [];
  const identified = new Set<ZodiacKey>();
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const raw = item as Record<string, unknown>;
    const sign = normalizeZodiacKey(typeof raw.sign === 'string' ? raw.sign : '');
    if (!sign || !requested.has(sign)) continue;
    identified.add(sign);
    const text = raw.text;
    if (readings.some((reading) => reading.sign === sign) || !isReadableSignForecastText(text)
      || (raw.period !== undefined && raw.period !== digest.period)
      || (raw.periodKey !== undefined && raw.periodKey !== digest.periodKey)) continue;
    readings.push({
      schemaVersion: SIGN_HOROSCOPE_READING_SCHEMA_VERSION,
      sign,
      period: digest.period,
      periodKey: digest.periodKey,
      headline: isReadableSignForecastText(raw.headline)
        ? withoutLongDash(raw.headline)
        : (language === 'en' ? 'Forecast' : language === 'es' ? 'Pronóstico' : 'Прогноз'),
      text: withoutLongDash(text),
    });
  }
  const failures: SignHoroscopeBatchFailure[] = signs.filter((sign) => !readings.some((item) => item.sign === sign))
    .map((sign) => identified.has(sign)
      ? { sign, kind: 'invalid_reading', issues: ['reading has no readable text for this period'] }
      : { sign, kind: 'missing_sign', issues: ['reading is missing'] });
  return { readings, failures };
}

export async function generateSignHoroscopeBatchWithRunner(
  digest: SignSkyBatchDigest,
  requestedSigns: readonly ZodiacKey[],
  language: RequestLanguage,
  runner: SignHoroscopeModelRunner,
): Promise<SignHoroscopeBatchGenerationResult> {
  const signs = uniqueSigns(requestedSigns);
  if (signs.length === 0) return { readings: [], failures: [] };

  const first = await runAttempt(digest, signs, language, runner);
  const completed = new Map(first.readings.map((reading) => [reading.sign as ZodiacKey, reading]));
  const failures: SignHoroscopeBatchFailure[] = [];

  for (const failed of first.failures) {
    try {
      const repaired = await runAttempt(
        digest,
        [failed.sign],
        language,
        runner,
        { [failed.sign]: failed.issues },
      );
      const reading = repaired.readings.find((item) => item.sign === failed.sign);
      if (reading) completed.set(failed.sign, reading);
      else failures.push(repaired.failures[0] || failed);
    } catch (error) {
      failures.push({
        sign: failed.sign,
        kind: 'provider_error',
        issues: [error instanceof Error ? error.message : 'repair request failed'],
      });
    }
  }

  return {
    readings: signs.flatMap((sign) => {
      const reading = completed.get(sign);
      return reading ? [reading] : [];
    }),
    failures,
  };
}

export async function generateSignHoroscopeBatch(
  digest: SignSkyBatchDigest,
  signs: readonly ZodiacKey[],
  language: RequestLanguage,
): Promise<SignHoroscopeBatchGenerationResult> {
  if (!String(process.env.OPENAI_API_KEY || '').trim()) {
    throw new SignHoroscopeGenerationError(
      'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE',
      'OpenAI Luna content generation is not configured',
    );
  }

  try {
    return await generateSignHoroscopeBatchWithRunner(digest, signs, language, async (request) => {
      const parsedUser = JSON.parse(request.user) as { signs?: ZodiacKey[] };
      const attemptSigns = Array.isArray(parsedUser.signs) && parsedUser.signs.length
        ? parsedUser.signs
        : uniqueSigns(signs);
      const result = await createOpenAILunaStructuredResponse({
        instructions: request.system,
        input: request.user,
        maxOutputTokens: request.maxTokens,
        reasoningEffort: 'low',
        schemaName: 'sign_horoscope_batch',
        schema: buildSignBatchJsonSchema(attemptSigns),
        allowIncompleteOutput: true,
      });
      return result.content;
    });
  } catch (error) {
    if (error instanceof SignHoroscopeGenerationError) throw error;
    throw new SignHoroscopeGenerationError(
      'SIGN_HOROSCOPE_GENERATION_FAILED',
      error instanceof Error ? error.message : 'Sign horoscope generation failed',
      error,
    );
  }
}
