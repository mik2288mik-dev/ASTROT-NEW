import type { NextApiRequest, NextApiResponse } from 'next';
import { createLunaStructuredResponse, type StrictJsonSchema } from '../../../../lib/openaiResponses';
import { withoutLongDash } from '../../../../lib/voice/punctuation';

type OracleItemInput = {
  slot: string;
  name: string;
  keyword?: string;
};

type OracleMemoryInput = {
  question?: string;
  followUp?: string;
  answer?: string;
};

type OracleUserContext = {
  hasChart?: boolean;
  name?: string;
  sunSign?: string;
  moonSign?: string;
  ascSign?: string;
  memory?: OracleMemoryInput[];
};

type OracleInterpretBody = {
  kind?: 'tarot' | 'runes';
  spreadId?: string;
  spreadTitle?: string;
  question?: string;
  items?: OracleItemInput[];
  lang?: string;
  userContext?: OracleUserContext;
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
    followUpQuestion: { type: 'string' },
  },
  required: ['items', 'meaning', 'advice', 'followUpQuestion'],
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

  const rawCtx = body.userContext && typeof body.userContext === 'object' ? body.userContext : null;
  const hasChart = Boolean(rawCtx?.hasChart);
  const userName = typeof rawCtx?.name === 'string' ? rawCtx.name.trim().slice(0, 40) : '';
  const sunSign = typeof rawCtx?.sunSign === 'string' ? rawCtx.sunSign.trim().slice(0, 30) : '';
  const moonSign = typeof rawCtx?.moonSign === 'string' ? rawCtx.moonSign.trim().slice(0, 30) : '';
  const ascSign = typeof rawCtx?.ascSign === 'string' ? rawCtx.ascSign.trim().slice(0, 30) : '';
  const memoryItems = Array.isArray(rawCtx?.memory)
    ? rawCtx.memory
      .filter((m) => m && typeof m.question === 'string' && m.question.trim())
      .slice(0, 5)
      .map((m) => ({
        question: String(m.question || '').trim().slice(0, 120),
        followUp: typeof m.followUp === 'string' ? m.followUp.trim().slice(0, 120) : '',
        answer: typeof m.answer === 'string' ? m.answer.trim().slice(0, 40) : '',
      }))
    : [];

  const isRunes = kind === 'runes';
  const instructions = [
    'Ты - живой, тёплый и проницательный Астролог-Таролог NEBO. Говоришь на «ты», простым разговорным русским языком, как настоящий опытный таролог в личной беседе - душевно, точно и по-человечески.',
    'Представь, что перед тобой человек, который вообще ничего не понимает в Таро или рунах. Объясняй всё сразу простыми словами в живом рассказе, без заумных терминов, без эзотерического тумана, без сухого тона и без жаргона.',
    'СТРОГО ЗАПРЕЩЕНЫ канцелярит, коучинг-продуктивность и нейросетевые штампы: «выбери одну задачу», «доведи до конца», «план действий», «дай себе немного тишины», «внутренний компас», «управление ресурсами», «щедрый достаток», «удержать ситуацию под контролем», «стечение обстоятельств», «поймать волну», «поток», «вселенная», «вибрации», «гармония», «приоритетное направление», «задать вектор», «береги ресурс».',
    'НЕ используй эмодзи и категорически НЕ используй длинное тире - вместо него ставь только обычный короткий дефис (-).',
    isRunes
      ? 'Тебе даны реальные руны Старшего Футарка, честно вытянутые пользователем из мешочка (SHA-256). Растолкуй каждую руну строго под вопрос пользователя и её позицию.'
      : 'Тебе даны реальные карты классической колоды Таро Уэйта - Смит, честно вытянутые пользователем (SHA-256). Растолкуй каждую карту строго под вопрос пользователя и её позицию.',
    hasChart
      ? 'У пользователя ЕСТЬ своя натальная карта (данные ниже). Учти его характер и эмоциональный склад мягко и естественно в общем рассказе (без заумных терминов, просто как астролог, который знает этого человека).'
      : 'Это новый пользователь без натальной карты. Читай честно только по выпавшим картам и вопросу - не выдумывай про него факты и не притворяйся, что знаешь его карту.',
    memoryItems.length > 0
      ? 'У тебя есть короткая история прошлых вопросов и ответов этого человека (ниже). Если она перекликается с текущим вопросом, мягко учти этот контекст - так разбор станет ещё глубже.'
      : '',
    'Привязывай КАЖДУЮ карту, общий рассказ и совет только к реальному вопросу пользователя. Не выдумывай посторонние темы (деньги, траты, работу, ссоры), если человек о них не спрашивал.',
    `Массив "items" ДОЛЖЕН содержать ровно ${items.length} строк - по одной на каждую позицию в том же порядке (по 2 коротких живых предложения, без пересказа названия карты).`,
    'Поле "meaning" - цельный, живой, душевный рассказ по всему раскладу (3-4 предложения), который связывает все выпавшие карты в одну понятную историю и прямо отвечает на вопрос пользователя. НЕ повторяй фразы из "items".',
    'Поле "advice" - один тёплый, человеческий и по-настоящему жизненный совет прямо по вопросу (1-2 предложения, без фраз про «выбери одну задачу»).',
    'Поле "followUpQuestion" - один короткий уточняющий вопрос в конце (1 предложение), на который человек может ответить «Да» или «Нет», чтобы ты лучше понял его ситуацию и запомнил контекст для будущих раскладов.',
  ].filter(Boolean).join('\n');

  const lines = items.map((it, idx) => `${idx + 1}. Позиция «${it.slot}»: ${it.name}${it.keyword ? ` (${it.keyword})` : ''}`).join('\n');
  const ctxLines: string[] = [];
  if (hasChart) {
    const parts = [
      userName ? `Имя: ${userName}` : '',
      sunSign ? `Солнце: ${sunSign}` : '',
      moonSign ? `Луна: ${moonSign}` : '',
      ascSign ? `Асцендент: ${ascSign}` : '',
    ].filter(Boolean);
    if (parts.length) ctxLines.push(`Натальный контекст пользователя: ${parts.join(', ')}`);
  } else {
    ctxLines.push('Контекст пользователя: новый пользователь без натальной карты.');
  }
  if (memoryItems.length > 0) {
    ctxLines.push('Прошлые заметки из раскладов пользователя:');
    for (const m of memoryItems) {
      ctxLines.push(`- Вопрос: «${m.question}»${m.followUp && m.answer ? ` | Уточнение «${m.followUp}» -> ответ: ${m.answer}` : ''}`);
    }
  }
  const userPrompt = [
    `Вид гадания: ${isRunes ? 'Руны Старшего Футарка' : 'Таро Уэйта - Смит'}`,
    `Расклад: ${spreadTitle}`,
    `Вопрос пользователя: «${question}»`,
    ...ctxLines,
    'Выпавшие позиции:',
    lines,
  ].join('\n');

  try {
    const response = await createLunaStructuredResponse({
      instructions,
      input: userPrompt,
      maxOutputTokens: Math.min(3000, 620 + items.length * 190),
      schemaName: isRunes ? 'nebo_runes_reading' : 'nebo_tarot_reading',
      schema: ORACLE_SCHEMA,
      reasoningEffort: 'low',
    });
    const parsed = JSON.parse(response.content) as {
      items?: unknown[];
      meaning?: unknown;
      advice?: unknown;
      followUpQuestion?: unknown;
    };
    const outItems = Array.isArray(parsed.items)
      ? parsed.items.map((x) => cleanDash(String(x || '')))
      : [];
    const meaning = cleanDash(String(parsed.meaning || ''));
    const advice = cleanDash(String(parsed.advice || ''));
    const followUpQuestion = cleanDash(String(parsed.followUpQuestion || ''));

    if (outItems.length !== items.length || outItems.some((x) => !x) || !meaning || !advice) {
      return res.status(502).json({ error: 'Incomplete interpretation', fallback: true });
    }

    return res.status(200).json({
      items: outItems,
      meaning,
      advice,
      followUpQuestion,
      personalized: hasChart || memoryItems.length > 0,
      source: 'ai',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'AI unavailable');
    return res.status(503).json({ error: msg.slice(0, 180), fallback: true });
  }
}
