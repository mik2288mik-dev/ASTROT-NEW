import type { NextApiRequest, NextApiResponse } from 'next';
import { createLunaStructuredResponse, type StrictJsonSchema } from '../../../../lib/openaiResponses';
import { withoutLongDash } from '../../../../lib/voice/punctuation';
import { resolveRequestLanguage, type RequestLanguage } from '../../../../lib/requestLanguage';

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
  language?: string;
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

export function buildOraclePrompts(input: {
  kind: 'tarot' | 'runes';
  spreadTitle: string;
  question: string;
  items: OracleItemInput[];
  hasChart: boolean;
  userName: string;
  sunSign: string;
  moonSign: string;
  ascSign: string;
  memoryItems: Array<{ question: string; followUp: string; answer: string }>;
  lang: RequestLanguage;
}): { instructions: string; userPrompt: string } {
  const { kind, spreadTitle, question, items, hasChart, userName, sunSign, moonSign, ascSign, memoryItems, lang } = input;
  const isRunes = kind === 'runes';

  if (lang === 'en') {
    const instructions = [
      'You are NEBO, a warm, perceptive Tarot and Rune reader. Speak directly as "you" in plain, lively everyday English, like a thoughtful experienced reader talking with a friend - clear, honest, and human.',
      'Assume the reader knows nothing about Tarot or runes. Translate everything straight into real life without textbook jargon, esoteric fog, stiff prose, or melodrama.',
      'STRICTLY FORBIDDEN: corporate filler, productivity coaching, and AI cliches ("pick one task", "action plan", "inner compass", "manage your resources", "ride the wave", "flow", "Universe", "vibrations", "harmony", "set a vector", "protect your energy").',
      'NEVER use emojis and NEVER use em-dashes - use only a short hyphen (-), comma, colon, or period.',
      isRunes
        ? 'You are given real Elder Futhark runes genuinely drawn by the reader (SHA-256). Interpret each rune strictly in relation to the reader\'s question and its slot.'
        : 'You are given real Rider-Waite-Smith Tarot cards genuinely drawn by the reader (SHA-256). Interpret each card strictly in relation to the reader\'s question and its slot.',
      hasChart
        ? 'The reader has a saved natal chart (details below). Let their temperament inform the overall reading naturally without mentioning technical astrology terms.'
        : 'This reader does not have a saved natal chart. Read honestly from the drawn items and question alone - never invent personal facts.',
      memoryItems.length > 0
        ? 'Short notes from the reader\'s recent readings are provided below. If relevant to the current question, weave that continuity in gently.'
        : '',
      'Tie EVERY drawn item, the overall meaning, and the advice directly to the actual question asked. Do not drag in unrelated topics (money, work, arguments) unless the reader asked about them.',
      `The "items" array MUST contain exactly ${items.length} strings - one per slot in the same order (2 crisp, vivid sentences each, without merely repeating the card/rune name).`,
      'The "meaning" field is one cohesive, warm reading of the full spread (3-4 sentences) connecting the drawn items into one clear answer to the question. Do not repeat sentences from "items".',
      'The "advice" field is one warm, practical, genuinely human takeaway directly tied to the question (1-2 sentences, no generic productivity tips).',
      'The "followUpQuestion" field is one short yes/no clarifying question (1 sentence) that helps sharpen future readings.',
    ].filter(Boolean).join('\n');

    const lines = items.map((it, idx) => `${idx + 1}. Slot "${it.slot}": ${it.name}${it.keyword ? ` (${it.keyword})` : ''}`).join('\n');
    const ctxLines: string[] = [];
    if (hasChart) {
      const parts = [
        userName ? `Name: ${userName}` : '',
        sunSign ? `Sun: ${sunSign}` : '',
        moonSign ? `Moon: ${moonSign}` : '',
        ascSign ? `Ascendant: ${ascSign}` : '',
      ].filter(Boolean);
      if (parts.length) ctxLines.push(`Reader natal context: ${parts.join(', ')}`);
    } else {
      ctxLines.push('Reader context: new reader without a saved natal chart.');
    }
    if (memoryItems.length > 0) {
      ctxLines.push('Recent reading notes:');
      for (const m of memoryItems) {
        ctxLines.push(`- Question: "${m.question}"${m.followUp && m.answer ? ` | Follow-up "${m.followUp}" -> answer: ${m.answer}` : ''}`);
      }
    }
    const userPrompt = [
      `Divination type: ${isRunes ? 'Elder Futhark Runes' : 'Rider-Waite-Smith Tarot'}`,
      `Spread: ${spreadTitle}`,
      `Reader question: "${question}"`,
      ...ctxLines,
      'Drawn positions:',
      lines,
    ].join('\n');
    return { instructions, userPrompt };
  }

  if (lang === 'es') {
    const instructions = [
      'Eres NEBO, un lector de Tarot y Runas cercano, cálido y perspicaz. Habla en español natural y directo tuteando al lector, como una persona con experiencia conversando cara a cara - con claridad, calidez y sentido común.',
      'Imagina que la persona no sabe nada de Tarot ni de runas. Tradúcelo todo directamente a la vida cotidiana, sin tecnicismos, sin niebla esotérica, sin tono rígido y sin dramatismo.',
      'ESTRICTAMENTE PROHIBIDO: relleno corporativo, coaching de productividad y clichés ("elige una tarea", "plan de acción", "brújula interior", "gestionar recursos", "fluir con la ola", "Universo", "vibraciones", "armonía", "marcar un vector", "cuidar tu energía").',
      'NO uses emojis y NUNCA uses raya larga - utiliza solo guion corto (-), coma, dos puntos o punto.',
      isRunes
        ? 'Recibes runas reales del Futhark Antiguo sacadas por la persona (SHA-256). Interpreta cada runa estrictamente según su pregunta y su posición.'
        : 'Recibes cartas reales del Tarot Rider-Waite-Smith sacadas por la persona (SHA-256). Interpreta cada carta estrictamente según su pregunta y su posición.',
      hasChart
        ? 'La persona tiene carta natal guardada (datos abajo). Ten en cuenta su carácter de forma natural en la lectura general sin mencionar términos técnicos de astrología.'
        : 'Es una persona sin carta natal guardada. Lee con honestidad solo a partir de las piezas sacadas y la pregunta - nunca inventes datos personales.',
      memoryItems.length > 0
        ? 'Abajo tienes notas breves de tiradas anteriores de esta persona. Si se relacionan con la pregunta actual, intégralas con naturalidad.'
        : '',
      'Vincula CADA carta o runa, la lectura general y el consejo solo con la pregunta real del usuario. No saques temas ajenos (dinero, trabajo, discusiones) si no preguntó por ellos.',
      `El arreglo "items" DEBE tener exactamente ${items.length} cadenas - una por cada posición en el mismo orden (2 frases breves y vivas por posición, sin repetir simplemente el nombre de la carta o runa).`,
      'El campo "meaning" es un relato claro y cercano de toda la tirada (3-4 frases) que une las piezas en una respuesta directa a la pregunta. No repitas frases de "items".',
      'El campo "advice" es un consejo humano, cercano y útil ligado directamente a la pregunta (1-2 frases, sin fórmulas de productividad).',
      'El campo "followUpQuestion" es una pregunta corta de seguimiento (1 frase) que se pueda responder con "Sí" o "No" para afinar futuras lecturas.',
    ].filter(Boolean).join('\n');

    const lines = items.map((it, idx) => `${idx + 1}. Posición "${it.slot}": ${it.name}${it.keyword ? ` (${it.keyword})` : ''}`).join('\n');
    const ctxLines: string[] = [];
    if (hasChart) {
      const parts = [
        userName ? `Nombre: ${userName}` : '',
        sunSign ? `Sol: ${sunSign}` : '',
        moonSign ? `Luna: ${moonSign}` : '',
        ascSign ? `Ascendente: ${ascSign}` : '',
      ].filter(Boolean);
      if (parts.length) ctxLines.push(`Contexto natal del usuario: ${parts.join(', ')}`);
    } else {
      ctxLines.push('Contexto del usuario: usuario nuevo sin carta natal guardada.');
    }
    if (memoryItems.length > 0) {
      ctxLines.push('Notas de tiradas anteriores:');
      for (const m of memoryItems) {
        ctxLines.push(`- Pregunta: "${m.question}"${m.followUp && m.answer ? ` | Seguimiento "${m.followUp}" -> respuesta: ${m.answer}` : ''}`);
      }
    }
    const userPrompt = [
      `Tipo de lectura: ${isRunes ? 'Runas del Futhark Antiguo' : 'Tarot Rider-Waite-Smith'}`,
      `Tirada: ${spreadTitle}`,
      `Pregunta del usuario: "${question}"`,
      ...ctxLines,
      'Posiciones obtenidas:',
      lines,
    ].join('\n');
    return { instructions, userPrompt };
  }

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
  return { instructions, userPrompt };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!checkIpLimit(req)) {
    return res.status(429).json({ error: 'Too many requests', fallback: true });
  }

  const body = (req.body || {}) as OracleInterpretBody;
  const lang = resolveRequestLanguage(req, body.lang ?? body.language);
  const kind = body.kind === 'runes' ? 'runes' : 'tarot';
  const defaultSpread = lang === 'en'
    ? (kind === 'runes' ? 'Three Runes' : 'Tarot Spread')
    : lang === 'es'
      ? (kind === 'runes' ? 'Tres Runas' : 'Tirada de Tarot')
      : (kind === 'runes' ? 'Три руны' : 'Расклад Таро');
  const defaultQuestion = lang === 'en'
    ? 'What is most important for me to understand right now?'
    : lang === 'es'
      ? '¿Qué es lo más importante que debo entender ahora?'
      : 'Что мне сейчас важно понять?';
  const spreadTitle = String(body.spreadTitle || defaultSpread).trim().slice(0, 80);
  const question = String(body.question || '').trim().slice(0, 280) || defaultQuestion;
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
  const { instructions, userPrompt } = buildOraclePrompts({
    kind,
    spreadTitle,
    question,
    items,
    hasChart,
    userName,
    sunSign,
    moonSign,
    ascSign,
    memoryItems,
    lang,
  });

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
