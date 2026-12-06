import type { NextApiRequest, NextApiResponse } from 'next';
import { createLunaStructuredResponse, type StrictJsonSchema } from '../../../../lib/openaiResponses';
import { withoutLongDash } from '../../../../lib/voice/punctuation';

type OracleItemInput = {
  slot: string;
  name: string;
  keyword?: string;
};

type OracleInterpretBody = {
  kind?: 'tarot' | 'runes';
  spreadId?: string;
  spreadTitle?: string;
  question?: string;
  items?: OracleItemInput[];
  lang?: string;
};

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_MIN = 20;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkIpLimit(req: NextApiRequest): boolean {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = fwd || req.socket?.remoteAddress || 'local';
  const now = Date.now();
  const cur = ipHits.get(ip);
  if (!cur || cur.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (ipHits.size > 5000) ipHits.clear();
    return true;
  }
  if (cur.count >= RATE_MAX_PER_MIN) return false;
  cur.count += 1;
  return true;
}

const cleanDash = (s: string): string => withoutLongDash(s).replace(/\s+/g, ' ').trim();

const ORACLE_SCHEMA: StrictJsonSchema = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: { type: 'string' },
    },
    meaning: { type: 'string' },
    advice: { type: 'string' },
  },
  required: ['items', 'meaning', 'advice'],
  additionalProperties: false,
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!checkIpLimit(req)) {
    return res.status(429).json({ error: 'Too many requests', fallback: true });
  }

  const body = (req.body || {}) as OracleInterpretBody;
  const kind = body.kind === 'runes' ? 'runes' : 'tarot';
  const spreadTitle = String(body.spreadTitle || (kind === 'runes' ? 'Три руны' : 'Расклад Таро')).trim().slice(0, 80);
  const question = String(body.question || '').trim().slice(0, 280) || 'Что мне сейчас важно понять?';
  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items = rawItems
    .filter((it) => it && typeof it.slot === 'string' && typeof it.name === 'string')
    .slice(0, 14)
    .map((it) => ({
      slot: it.slot.trim().slice(0, 50),
      name: it.name.trim().slice(0, 60),
      keyword: typeof it.keyword === 'string' ? it.keyword.trim().slice(0, 80) : '',
    }));

  if (items.length === 0) {
    return res.status(400).json({ error: 'items required' });
  }

  const isRunes = kind === 'runes';
  const instructions = [
    'Ты - Астролог-Таролог NEBO. Говоришь на «ты» простым, тёплым, живым русским языком, как внимательный человек в обычном разговоре.',
    'Представь, что человек впервые открыл Таро или руны и ничего в них не понимает. Сразу объясняй по-человечески, что это значит в его реальной жизни - без заумных терминов, эзотерического тумана, жаргона и пафоса.',
    'СТРОГО ЗАПРЕЩЕНЫ канцелярит и нейросетевые штампы: «дай себе немного тишины», «внутренний компас», «управление ресурсами», «щедрый достаток», «удержать ситуацию под контролем», «стечение обстоятельств», «поймать волну», «поток», «вселенная», «вибрации», «гармония», «приоритетное направление», «задать вектор», «береги ресурс».',
    'НЕ используй эмодзи и категорически НЕ используй длинное тире - вместо него ставь только обычный короткий дефис (-).',
    isRunes
      ? 'Тебе даны реальные руны Старшего Футарка, честно вытянутые пользователем из мешочка (с проверкой SHA-256). Растолкуй каждую руну строго под вопрос пользователя и её позицию.'
      : 'Тебе даны реальные карты классической колоды Таро Уэйта - Смит, честно вытянутые пользователем (с проверкой SHA-256). Растолкуй каждую карту строго под вопрос пользователя и её позицию.',
    'Привязывай КАЖДУЮ позицию, общий вывод и совет только к реальному вопросу пользователя. Не выдумывай посторонние темы вроде покупок, трат, работы или ссор, если пользователь о них не спрашивал.',
    `Массив "items" в ответе ДОЛЖЕН содержать ровно ${items.length} строк - по одной на каждую позицию в том же порядке (по 2 коротких, ясных предложения на позицию, без пересказа названия карты).`,
    'Поле "meaning" - понятный общий вывод по всему раскладу целиком (2-3 предложения): свяжи выпавшие позиции в одну живую картину и прямо ответь на вопрос пользователя. НЕ повторяй фразы из массива "items".',
    'Поле "advice" - один простой, жизненный совет прямо по вопросу пользователя: что реально стоит сделать или на что обратить внимание в ближайшие дни (1-2 предложения).',
  ].join('\n');

  const lines = items.map((it, idx) => `${idx + 1}. Позиция «${it.slot}»: ${it.name}${it.keyword ? ` (${it.keyword})` : ''}`).join('\n');
  const userPrompt = [
    `Вид гадания: ${isRunes ? 'Руны Старшего Футарка' : 'Таро Уэйта - Смит'}`,
    `Расклад: ${spreadTitle}`,
    `Вопрос пользователя: «${question}»`,
    'Выпавшие позиции:',
    lines,
  ].join('\n');

  try {
    const response = await createLunaStructuredResponse({
      instructions,
      input: userPrompt,
      maxOutputTokens: Math.min(2800, 460 + items.length * 190),
      schemaName: isRunes ? 'nebo_runes_reading' : 'nebo_tarot_reading',
      schema: ORACLE_SCHEMA,
      reasoningEffort: 'low',
    });
    const parsed = JSON.parse(response.content) as {
      items?: unknown[];
      meaning?: unknown;
      advice?: unknown;
    };
    const outItems = Array.isArray(parsed.items)
      ? parsed.items.map((x) => cleanDash(String(x || '')))
      : [];
    const meaning = cleanDash(String(parsed.meaning || ''));
    const advice = cleanDash(String(parsed.advice || ''));

    if (outItems.length !== items.length || outItems.some((x) => !x) || !meaning || !advice) {
      return res.status(502).json({ error: 'Incomplete interpretation', fallback: true });
    }

    return res.status(200).json({
      items: outItems,
      meaning,
      advice,
      source: 'ai',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'AI unavailable');
    return res.status(503).json({ error: msg.slice(0, 180), fallback: true });
  }
}
