import type { NextApiRequest, NextApiResponse } from 'next';
import { createLunaStructuredResponse, type StrictJsonSchema } from '../../../../lib/openaiResponses';
import { withoutLongDash } from '../../../../lib/voice/punctuation';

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

type AstrologerChatBody = {
  mode?: 'chat' | 'proactive';
  message?: string;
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

function buildFallbackReply(body: AstrologerChatBody): { verdictTag: string; reply: string; followUpChips: string[] } {
  if (body.mode === 'proactive') {
    const ctx = body.userContext;
    const namePart = ctx?.name ? `${ctx.name}, ` : '';
    const todayTitle = ctx?.todayForecast?.title ? ` («${ctx.todayForecast.title}»)` : '';
    return {
      verdictTag: 'Заглянула к тебе',
      reply: cleanDash(`${namePart}решила сама тебе написать - заглянула в твою карту на сегодня${todayTitle}. Как проходит день, уже почувствовал этот настрой или пока всё идёт по-своему? Расскажи в паре слов, если хочешь - можем сразу прикинуть, как лучше провести вечер.`),
      followUpChips: ['День правда в точку!', 'Пока всё по-другому', 'Посмотри, что ждёт вечером'],
    };
  }
  const spread = body.inChatSpread;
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
  const msg = String(body.message || '').trim();
  const ctx = body.userContext;
  const namePart = ctx?.name ? `${ctx.name}, ` : '';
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
  if (!checkIpLimit(req)) {
    return res.status(429).json({ error: 'Too many requests', ...buildFallbackReply((req.body || {}) as AstrologerChatBody) });
  }

  const body = (req.body || {}) as AstrologerChatBody;
  const isProactive = body.mode === 'proactive';
  const userMessage = String(body.message || '').trim().slice(0, 600);
  const inChatSpread = body.inChatSpread && Array.isArray(body.inChatSpread.cards) && body.inChatSpread.cards.length > 0
    ? {
        kind: body.inChatSpread.kind,
        title: String(body.inChatSpread.title || 'Расклад в чате').slice(0, 60),
        cards: body.inChatSpread.cards.slice(0, 5).map((c) => ({
          slot: String(c.slot || 'Карта').slice(0, 40),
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

  const instructions = isProactive
    ? [
        'Ты - личный астролог и таролог NEBO, и у пользователя включён безлимитный живой чат с тобой. Сейчас ТЫ ПЕРВАЯ пишешь ему тёплое, живое сообщение, как близкий внимательный астролог.',
        'Посмотри на его натальную карту, сегодняшний прогноз и последние сообщения в истории чата. Выбери один естественный повод написать первой:',
        '- Спроси, как проходит день и откликнулось ли то, что показывала карта или прошлый расклад;',
        '- Или поделись одной точной живой деталью о его характере/сегодняшнем фоне по карте и задай живой вопрос в конце, чтобы завязался разговор.',
        'Пиши коротко и по-человечески: 2-4 тёплых предложения на «ты», без канцелярита, без длинных тире «—», без эмодзи и без коучинга.',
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
    'СТРОГО ЗАПРЕЩЕНЫ длинные тире «—» (используй только обычный короткий дефис «-» с пробелами), эмодзи, канцелярит, коучинг-клише («внутренний компас», «управление ресурсами», «поймать волну», «вселенная», «вибрации», «береги ресурс»).',
    'Длина reply: 3-6 живых предложений (можно с 1-2 короткими абзацами через перенос строки), без воды и простыней.',
    'В followUpChips верни ровно 3 коротких естественных варианта продолжения диалога (до 38 символов каждый).',
  ].join('\n');

  const payload = {
    user: {
      name: ctx.name || 'Пользователь',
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
    currentUserMessage: userMessage || (inChatSpread ? `Разбери расклад «${inChatSpread.title}»` : ''),
  };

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
      return res.status(200).json({ ...buildFallbackReply(body), fallback: true });
    }
    const verdictTag = cleanDash(String(parsed.verdictTag || (inChatSpread ? inChatSpread.title : 'Астролог NEBO'))).slice(0, 42);
    const followUpChips = Array.isArray(parsed.followUpChips)
      ? parsed.followUpChips.map((x) => cleanDash(String(x || '')).slice(0, 48)).filter(Boolean).slice(0, 3)
      : ['Сделать расклад Да / Нет', 'Что по ближайшим дням?', 'Разобрать подробнее'];
    return res.status(200).json({
      verdictTag,
      reply,
      followUpChips,
      fallback: false,
    });
  } catch (err) {
    console.warn('[astrologer/chat] fallback:', err instanceof Error ? err.message : err);
    return res.status(200).json({ ...buildFallbackReply(body), fallback: true });
  }
}
