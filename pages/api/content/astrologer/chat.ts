import type { NextApiRequest, NextApiResponse } from 'next';
import { createLunaStructuredResponse, type StrictJsonSchema } from '../../../../lib/openaiResponses';
import { withoutLongDash } from '../../../../lib/voice/punctuation';
import { resolveRequestLanguage, type RequestLanguage } from '../../../../lib/requestLanguage';

type ChatMessageInput = {
  role: 'user' | 'assistant';
  text: string;
  spreadLabel?: string;
};

type DrawnCardInput = {
  slot: string;
  name: string;
  keyword?: string;
};

type AstrologerUserContext = {
  name?: string;
  birthSummary?: string;
  sunSign?: string;
  moonSign?: string;
  ascSign?: string;
  planetsSummary?: string;
  todayForecast?: { date?: string; title?: string; text?: string } | null;
  monthSummary?: string;
  weekSummary?: string;
  recentSpreads?: Array<{ title: string; question?: string; cards: string[]; summary?: string }>;
};

export type AstrologerChatBody = {
  mode?: 'chat' | 'proactive';
  message?: string;
  lang?: string;
  language?: string;
  history?: ChatMessageInput[];
  userContext?: AstrologerUserContext;
  inChatSpread?: {
    kind: 'yesno' | 'card' | 'three';
    title: string;
    cards: DrawnCardInput[];
  } | null;
  attachedContext?: {
    kind: 'tarot' | 'day' | 'month' | 'sphere';
    title: string;
    details: string;
  } | null;
};

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_MIN = 25;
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

const cleanDash = (s: string): string => withoutLongDash(s).replace(/[ \t]+/g, ' ').trim();

const CHAT_SCHEMA: StrictJsonSchema = {
  type: 'object',
  properties: {
    verdictTag: { type: 'string' },
    reply: { type: 'string' },
    followUpChips: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['verdictTag', 'reply', 'followUpChips'],
  additionalProperties: false,
};

export function buildAstrologerInstructions(isProactive: boolean, lang: RequestLanguage): string {
  if (lang === 'en') {
    return isProactive
      ? [
          'You are NEBO, the reader\'s personal astrologer and Tarot reader in live chat. You are starting a warm, natural check-in message first, like a perceptive friend who knows their chart.',
          'Look at their natal chart, today\'s forecast, and recent chat history. Pick one natural reason to check in:',
          '- Ask how the day is unfolding and whether today\'s forecast or a recent spread matched what they felt;',
          '- Or share one vivid, grounded detail about their chart or today\'s tone and end with a lively question.',
          'Write 2-4 warm everyday sentences addressing the reader as "you". No corporate prose, no em-dashes, no emojis, and no coaching cliches.',
          'In verdictTag put a short lively label (for example "Checking in", "From your chart", or "How is your day?").',
          'In followUpChips return exactly 3 short natural user replies (up to 36 chars each).',
        ].join('\n')
      : [
          'You are NEBO, the reader\'s personal astrologer and Tarot reader in live chat. Speak in warm, sharp, everyday English as "you", like a close friend who knows the reader\'s birth chart, calendar, week spheres, and recent spreads.',
          'Draw naturally on the supplied context (natal chart, today\'s forecast, month calendar, week spheres, past spreads, and chat history) without lecturing or using stiff astrology jargon.',
          'If Tarot cards were drawn directly in chat (inChatSpread):',
          '- For a Yes/No spread (kind="yesno"): put a clear short answer in verdictTag ("Yes", "Leaning yes", "Hold for now", "Leaning no", or "No"), and explain in 3-5 lively sentences why the card points that way for this question.',
          '- For a single card or 3-card spread: unpack each card concisely and weave them into one clear takeaway.',
          'For ordinary questions (about today, the calendar, a past spread, love, money, work), answer warmly and concretely using the context and chat history.',
          'STRICTLY FORBIDDEN: em-dashes (use only a short hyphen - with spaces, comma, colon, or period), emojis, stiff corporate prose, and coaching/mystical cliches ("inner compass", "manage resources", "ride the wave", "Universe", "vibrations", "protect your energy").',
          'Length of reply: 3-6 lively sentences (1-2 short paragraphs separated by newline), zero filler.',
          'In followUpChips return exactly 3 short natural follow-up prompts (up to 38 chars each).',
        ].join('\n');
  }

  if (lang === 'es') {
    return isProactive
      ? [
          'Eres NEBO, el astrólogo y tarotista personal del usuario en chat en vivo. Hoy escribes tú primero un mensaje cálido y cercano, como un amigo atento que conoce bien su carta.',
          'Mira su carta natal, su pronóstico de hoy y los últimos mensajes del chat. Elige un motivo natural para saludar:',
          '- Pregunta cómo va el día y si lo que marcaba la carta o la última tirada coincide con lo que está viviendo;',
          '- O comparte un detalle vivo y concreto sobre su carácter o el pulso de hoy y cierra con una pregunta cercana.',
          'Escribe 2-4 frases cálidas en español tuteando al lector. Sin tono de informe, sin raya larga, sin emojis y sin clichés de coaching.',
          'En verdictTag pon una etiqueta breve y viva (por ejemplo "Pasé a saludarte", "Según tu carta" o "¿Cómo va tu día?").',
          'En followUpChips devuelve exactamente 3 respuestas cortas y naturales del usuario (hasta 36 caracteres cada una).',
        ].join('\n')
      : [
          'Eres NEBO, el astrólogo y tarotista personal del usuario en chat en vivo. Habla en español cercano, claro y natural tuteando al lector, como alguien de confianza que conoce su carta natal, calendario, áreas de la semana y tiradas recientes.',
          'Apóyate con naturalidad en el contexto entregado (carta natal, pronóstico del día, calendario del mes, áreas de la semana, tiradas pasadas e historial) sin dar sermones ni usar jerga técnica pesada.',
          'Si en este mensaje se sacaron cartas de Tarot dentro del chat (inChatSpread):',
          '- Para tirada "Sí / No" (kind="yesno"): pon una respuesta corta y clara en verdictTag ("Sí", "Más bien sí", "Mejor pausa", "Más bien no" o "No") y explica en 3-5 frases vivas por qué la carta apunta ahí según su pregunta.',
          '- Para "Carta ahora" o "3 cartas": explica cada carta con claridad y únelas en una conclusión útil.',
          'Si es una pregunta normal (sobre hoy, el calendario, una tirada anterior, relaciones, dinero o trabajo), responde al grano, con calidez y sugerencias claras.',
          'ESTRICTAMENTE PROHIBIDO: raya larga (usa solo guion corto - con espacios, coma, dos puntos o punto), emojis, tono burocrático y clichés místicos o de coaching ("brújula interior", "gestionar recursos", "fluir con la ola", "Universo", "vibraciones", "cuidar tu energía").',
          'Extensión de reply: 3-6 frases vivas (en 1-2 párrafos cortos separados por salto de línea), sin relleno.',
          'En followUpChips devuelve exactamente 3 opciones cortas y naturales para seguir la charla (hasta 38 caracteres cada una).',
        ].join('\n');
  }

  return isProactive
    ? [
        'Ты - личный астролог и таролог NEBO, и у пользователя включён безлимитный живой чат с тобой. Сейчас ТЫ ПЕРВАЯ пишешь ему тёплое, живое сообщение, как близкий внимательный астролог.',
        'Посмотри на его натальную карту, сегодняшний прогноз и последние сообщения в истории чата. Выбери один естественный повод написать первой:',
        '- Спроси, как проходит день и откликнулось ли то, что показывала карта или прошлый расклад;',
        '- Или поделись одной точной живой деталью о его характере/сегодняшнем фоне по карте и задай живой вопрос в конце, чтобы завязался разговор.',
        'Пиши коротко и по-человечески: 2-4 тёплых предложения на «ты», без канцелярита, без длинных тире, без эмодзи и без коучинга.',
        'В verdictTag поставь короткую живую метку (например «Заглянула к тебе», «По твоей карте» или «Как твой день?»).',
        'В followUpChips верни ровно 3 коротких естественных ответа от пользователя (до 36 символов каждый).',
      ].join('\n')
    : [
        'Ты - личный астролог и таролог NEBO в живом чате. Говоришь на «ты», тёплым, умным, разговорным русским языком, как свой человек, который отлично знает карту пользователя, его календарь, сферы недели и последние расклады.',
        'У тебя перед глазами полный контекст пользователя: его натальная карта, сегодняшний прогноз, календарь месяца, сферы недели, прошлые расклады и история вашей переписки. Опирайся на эти факты естественно и конкретно, но без сухой лекции и заумного жаргона.',
        'Если в этом сообщении вытянуты карты Таро прямо в чате (inChatSpread):',
        '- Для расклада «Да / Нет» (kind="yesno"): в verdictTag напиши короткий чёткий ответ («Да», «Скорее да», «Пока пауза», «Скорее нет» или «Нет»), а в reply за 3-5 живых предложений объясни, почему выпавшая карта даёт такой ответ в связке с вопросом и контекстом человека.',
        '- Для «Карта сейчас» или «3 карты»: коротко и тепло раскрой каждую карту по делу и свяжи их в один понятный вывод.',
        'Если это обычный вопрос (про день, календарь, прошлый расклад, сферу жизни, отношения, деньги, работу) - отвечай по делу, живо, с конкретными подсказками, опираясь на переданный контекст и историю чата.',
        'СТРОГО ЗАПРЕЩЕНЫ длинные тире (используй только обычный короткий дефис «-» с пробелами), эмодзи, канцелярит, коучинг-клише («внутренний компас», «управление ресурсами», «поймать волну», «вселенная», «вибрации», «береги ресурс»).',
        'Длина reply: 3-6 живых предложений (можно с 1-2 короткими абзацами через перенос строки), без воды и простыней.',
        'В followUpChips верни ровно 3 коротких естественных варианта продолжения диалога (до 38 символов каждый).',
      ].join('\n');
}

export function buildFallbackReply(
  body: AstrologerChatBody,
  lang: RequestLanguage = 'ru',
): { verdictTag: string; reply: string; followUpChips: string[] } {
  const ctx = body.userContext;
  const namePart = ctx?.name ? `${ctx.name}, ` : '';
  const spread = body.inChatSpread;
  const msg = String(body.message || '').trim();

  if (lang === 'en') {
    if (body.mode === 'proactive') {
      const todayTitle = ctx?.todayForecast?.title ? ` ("${ctx.todayForecast.title}")` : '';
      return {
        verdictTag: 'Checking in',
        reply: cleanDash(`${namePart}I checked your chart for today${todayTitle} and wanted to say hello. How is the day feeling so far - matching that tone or taking its own turn? Tell me in a couple of words and we can look at your evening together.`),
        followUpChips: ['Spot on today!', 'Feels different so far', 'Check my evening'],
      };
    }
    if (spread && Array.isArray(spread.cards) && spread.cards.length > 0) {
      if (spread.kind === 'yesno') {
        const c0 = spread.cards[0];
        return {
          verdictTag: 'Leaning yes',
          reply: cleanDash(`You drew "${c0.name}" (${c0.keyword || 'a clear signal'}). For your question, the answer leans toward a gentle yes if you move calmly without rushing. Rely on what has already proven solid and check the details before the final step.`),
          followUpChips: ['What could get in the way?', 'When is best to act?', 'Draw 3 more cards'],
        };
      }
      const list = spread.cards.map((c) => `${c.slot}: ${c.name}${c.keyword ? ` (${c.keyword})` : ''}`).join('\n');
      return {
        verdictTag: spread.title,
        reply: cleanDash(`Looking at your cards:\n${list}\n\nThe core message is straightforward: you have steadier footing here than it may seem at first glance. Skip trying to settle everything in one rush - take one clear step and watch the real response.`),
        followUpChips: ['Zoom in on one card', 'How does this fit my month?', 'Pull a Yes / No card'],
      };
    }
    return {
      verdictTag: 'From your chart',
      reply: cleanDash(`${namePart}I see your question${msg ? ` ("${msg.slice(0, 90)}")` : ''}. With your chart and today's pace, it works better not to force events and instead take one clear step where you already feel genuine interest. If you like, we can pull a Yes/No card or a 3-card spread right here.`),
      followUpChips: ['Pull a Yes / No card', 'Look at the next few days', 'How is money this week?'],
    };
  }

  if (lang === 'es') {
    if (body.mode === 'proactive') {
      const todayTitle = ctx?.todayForecast?.title ? ` ("${ctx.todayForecast.title}")` : '';
      return {
        verdictTag: 'Pasé a saludarte',
        reply: cleanDash(`${namePart}miré tu carta para hoy${todayTitle} y quise escribirte. ¿Cómo va el día, ya notas ese ritmo o por ahora va por otro lado? Cuéntame en dos líneas y vemos juntos cómo aprovechar la tarde.`),
        followUpChips: ['¡El día acertó de lleno!', 'Por ahora va distinto', 'Mira qué trae la noche'],
      };
    }
    if (spread && Array.isArray(spread.cards) && spread.cards.length > 0) {
      if (spread.kind === 'yesno') {
        const c0 = spread.cards[0];
        return {
          verdictTag: 'Más bien sí',
          reply: cleanDash(`Salió la carta "${c0.name}" (${c0.keyword || 'señal clara'}). Ante tu pregunta la respuesta se inclina a un sí sereno si avanzas con calma y sin prisa. Apóyate en lo que ya comprobaste y revisa los detalles antes del paso final.`),
          followUpChips: ['¿Qué puede estorbar?', '¿Cuándo conviene actuar?', 'Sacar 3 cartas más'],
        };
      }
      const list = spread.cards.map((c) => `${c.slot}: ${c.name}${c.keyword ? ` (${c.keyword})` : ''}`).join('\n');
      return {
        verdictTag: spread.title,
        reply: cleanDash(`Miro tus cartas:\n${list}\n\nLa idea central es simple: tienes más base firme de la que parece a primera vista. No intentes resolverlo todo de golpe hoy - da un paso claro y observa la respuesta real.`),
        followUpChips: ['Profundizar en una carta', '¿Cómo encaja con mi mes?', 'Tirada Sí / No'],
      };
    }
    return {
      verdictTag: 'Según tu carta',
      reply: cleanDash(`${namePart}veo tu pregunta${msg ? ` ("${msg.slice(0, 90)}")` : ''}. Con tu carta y el pulso actual conviene no forzar las cosas y dar un paso claro hacia donde ya sientes interés real. Si quieres, podemos sacar aquí mismo una carta de Sí / No o 3 cartas sobre esta situación.`),
      followUpChips: ['Tirada Sí / No', 'Ver los próximos días', '¿Cómo va el dinero esta semana?'],
    };
  }

  if (body.mode === 'proactive') {
    const todayTitle = ctx?.todayForecast?.title ? ` («${ctx.todayForecast.title}»)` : '';
    return {
      verdictTag: 'Заглянула к тебе',
      reply: cleanDash(`${namePart}решила сама тебе написать - заглянула в твою карту на сегодня${todayTitle}. Как проходит день, уже почувствовал этот настрой или пока всё идёт по-своему? Расскажи в паре слов, если хочешь - можем сразу прикинуть, как лучше провести вечер.`),
      followUpChips: ['День правда в точку!', 'Пока всё по-другому', 'Посмотри, что ждёт вечером'],
    };
  }
  if (spread && Array.isArray(spread.cards) && spread.cards.length > 0) {
    if (spread.kind === 'yesno') {
      const c0 = spread.cards[0];
      return {
        verdictTag: 'Скорее да',
        reply: cleanDash(`Выпала карта «${c0.name}» (${c0.keyword || 'ясный знак'}). По твоему вопросу ответ склоняется к мягкому «да», если не спешить и действовать спокойно. Опирайся на то, что уже проверено на деле, а детали проверь перед финальным шагом.`),
        followUpChips: ['Что может помешать?', 'Когда лучше действовать?', 'Разложить ещё 3 карты'],
      };
    }
    const list = spread.cards.map((c) => `${c.slot}: ${c.name}${c.keyword ? ` (${c.keyword})` : ''}`).join('\n');
    return {
      verdictTag: spread.title,
      reply: cleanDash(`Смотрю на твои карты:\n${list}\n\nГлавная мысль расклада простая: сейчас у тебя больше опоры, чем кажется на первый взгляд. Не пытайся решить всё рывком за один вечер - сделай один понятный шаг и посмотри на живой отклик.`),
      followUpChips: ['Уточнить по одной из карт', 'Как это связано с моим месяцем?', 'Сделать расклад Да / Нет'],
    };
  }
  return {
    verdictTag: 'По твоей карте',
    reply: cleanDash(`${namePart}вижу твой вопрос${msg ? ` («${msg.slice(0, 90)}»)` : ''}. По твоей карте и текущему фону сейчас лучше не давить на события, а выбрать спокойный шаг в том направлении, где уже есть живой интерес. Если хочешь, можем прямо здесь разложить карту «Да / Нет» или 3 карты на эту ситуацию.`),
    followUpChips: ['Сделать расклад Да / Нет', 'Разобрать ближайшие дни', 'Что по деньгам на неделе?'],
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const body = (req.body || {}) as AstrologerChatBody;
  const lang = resolveRequestLanguage(req, body.lang ?? body.language);
  if (!checkIpLimit(req)) {
    return res.status(429).json({ error: 'Too many requests', ...buildFallbackReply(body, lang) });
  }

  const isProactive = body.mode === 'proactive';
  const userMessage = String(body.message || '').trim().slice(0, 600);
  const defaultSpreadTitle = lang === 'en' ? 'Chat spread' : lang === 'es' ? 'Tirada en chat' : 'Расклад в чате';
  const defaultSlot = lang === 'en' ? 'Card' : lang === 'es' ? 'Carta' : 'Карта';
  const inChatSpread = body.inChatSpread && Array.isArray(body.inChatSpread.cards) && body.inChatSpread.cards.length > 0
    ? {
        kind: body.inChatSpread.kind,
        title: String(body.inChatSpread.title || defaultSpreadTitle).slice(0, 60),
        cards: body.inChatSpread.cards.slice(0, 5).map((c) => ({
          slot: String(c.slot || defaultSlot).slice(0, 40),
          name: String(c.name || '').slice(0, 60),
          keyword: String(c.keyword || '').slice(0, 80),
        })),
      }
    : null;

  if (!isProactive && !userMessage && !inChatSpread) {
    return res.status(400).json({ error: 'message or inChatSpread required' });
  }

  const ctx = body.userContext || {};
  const history = Array.isArray(body.history)
    ? body.history
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 400) }))
    : [];

  const instructions = buildAstrologerInstructions(isProactive, lang);
  const defaultSpreadMsg = inChatSpread
    ? (lang === 'en'
        ? `Interpret the spread "${inChatSpread.title}"`
        : lang === 'es'
          ? `Interpreta la tirada "${inChatSpread.title}"`
          : `Разбери расклад «${inChatSpread.title}»`)
    : '';

  const payload = {
    language: lang,
    user: {
      name: ctx.name || (lang === 'en' ? 'User' : lang === 'es' ? 'Usuario' : 'Пользователь'),
      birth: ctx.birthSummary || '',
      bigThree: [ctx.sunSign, ctx.moonSign, ctx.ascSign].filter(Boolean).join(' / '),
      planets: ctx.planetsSummary || '',
      todayForecast: ctx.todayForecast || null,
      monthSummary: ctx.monthSummary || '',
      weekSummary: ctx.weekSummary || '',
      recentSpreads: Array.isArray(ctx.recentSpreads) ? ctx.recentSpreads.slice(-4) : [],
    },
    attachedContext: body.attachedContext || null,
    inChatSpread,
    recentChatHistory: history,
    currentUserMessage: userMessage || defaultSpreadMsg,
  };

  const defaultVerdict = lang === 'en' ? 'NEBO Astrologer' : lang === 'es' ? 'Astrólogo NEBO' : 'Астролог NEBO';
  const defaultChips = lang === 'en'
    ? ['Pull a Yes / No card', 'What about the next days?', 'Tell me more']
    : lang === 'es'
      ? ['Tirada Sí / No', '¿Qué viene estos días?', 'Cuéntame más']
      : ['Сделать расклад Да / Нет', 'Что по ближайшим дням?', 'Разобрать подробнее'];

  try {
    const out = await createLunaStructuredResponse({
      instructions,
      input: JSON.stringify(payload),
      schema: CHAT_SCHEMA,
      schemaName: 'nebo_astrologer_chat',
      maxOutputTokens: 900,
      reasoningEffort: 'low',
    });
    const parsed = JSON.parse(out.content || '{}') as {
      verdictTag?: string;
      reply?: string;
      followUpChips?: string[];
    };
    const reply = cleanDash(String(parsed.reply || ''));
    if (!reply) {
      return res.status(200).json({ ...buildFallbackReply(body, lang), fallback: true });
    }
    const verdictTag = cleanDash(String(parsed.verdictTag || (inChatSpread ? inChatSpread.title : defaultVerdict))).slice(0, 42);
    const followUpChips = Array.isArray(parsed.followUpChips)
      ? parsed.followUpChips.map((x) => cleanDash(String(x || '')).slice(0, 48)).filter(Boolean).slice(0, 3)
      : defaultChips;
    return res.status(200).json({
      verdictTag,
      reply,
      followUpChips,
      fallback: false,
    });
  } catch (err) {
    console.warn('[astrologer/chat] fallback:', err instanceof Error ? err.message : err);
    return res.status(200).json({ ...buildFallbackReply(body, lang), fallback: true });
  }
}
