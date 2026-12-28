import type { NeboFeedLanguage, NeboFeedPost } from './neboFeed';

interface RawClientFeedPost {
  id: string;
  event_date?: string | null;
  publish_date?: string | null;
  publish_time_msk?: string | null;
  category?: string | null;
  title: string;
  body: string;
  kind?: string | null;
  image?: { local_path?: string | null; status?: string } | string | null;
}

interface RawClientFeedShort {
  id: string;
  date?: string | null;
  timeMsk?: string | null;
  category: string;
  emoji?: string | null;
  title: string;
  body: string;
  image?: { local_path?: string | null; status?: string } | string | null;
  ctaScreen?: string | null;
}

const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const PUBLIC_IMAGE_PREFIX = '/assets/nebo-feed/';

const CATEGORY_EMOJI: Record<string, string> = {
  Season: '🍂', 'Moon & Sky': '🌙', Sky: '🌙', Curious: '💡', Traditions: '🏮',
  'Astro Calendar': '✨', 'Astro Fact': '✨', 'Astro News': '🔥', 'Good Vibes': '💛',
  Science: '🔭', Culture: '🎭', Nature: '🌿', Space: '🌌', Cozy: '☕', History: '📜',
  Relationships: '💞', 'Memorial Day': '🕯️', World: '🌍', Holiday: '🎉',
  'Money Lore': '🪙', 'Signs & Lore': '🪙', Zodiac: '♈', Numerology: '🔢', Editorial: '✨',
  Temporada: '🍂', 'Luna y cielo': '🌙', Cielo: '🌙', Curiosidades: '💡', Tradiciones: '🏮',
  'Calendario astro': '✨', 'Dato astro': '✨', Astronoticias: '🔥', 'Buenas fechas': '💛',
  Ciencia: '🔭', Cultura: '🎭', Naturaleza: '🌿', Espacio: '🌌', Bienestar: '☕', Historia: '📜',
  Relaciones: '💞', 'Fecha memorable': '🕯️', Mundo: '🌍', Celebración: '🎉',
  'Señales de dinero': '🪙', Señales: '🪙', Zodiaco: '♈', Numerología: '🔢', Redacción: '✨',
};

const CATEGORY_CTA: Record<string, string> = {
  'Moon & Sky': 'moon', Sky: 'moon', Space: 'moon', Relationships: 'pair',
  'Astro Calendar': 'today', 'Astro Fact': 'today', 'Astro News': 'today',
  'Luna y cielo': 'moon', Cielo: 'moon', Espacio: 'moon', Relaciones: 'pair',
  'Calendario astro': 'today', 'Dato astro': 'today', Astronoticias: 'today',
};

function extractImagePath(image: RawClientFeedPost['image']): string | null {
  const raw = typeof image === 'string'
    ? image
    : (image && typeof image.local_path === 'string' ? image.local_path : null);
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\\/g, '/');
  if (!trimmed) return null;
  const base = trimmed.split('/').pop() || '';
  if (!base || base === '.' || base === '..') return null;
  return `${PUBLIC_IMAGE_PREFIX}${base}`;
}

function parseTimeMinutes(time: string | null | undefined): { hhmm: string; minutes: number } {
  const raw = (time || '09:00').trim();
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return { hhmm: '09:00', minutes: 9 * 60 };
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return {
    hhmm: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    minutes: h * 60 + m,
  };
}

function toMskIso(dateKey: string, hhmm: string): string {
  return `${dateKey}T${hhmm}:00+03:00`;
}

/**
 * Browser-safe fallback for EN/ES NEBO News when the remote backend has not yet rolled out
 * localized feed endpoints or returns Cyrillic posts for a non-Russian client.
 * Uses dynamic imports so Russian users download zero extra bytes.
 */
export async function buildClientLocalizedNeboFeed(
  lang: Exclude<NeboFeedLanguage, 'ru'>,
  days = 14,
  now = new Date(),
): Promise<NeboFeedPost[]> {
  const [rawPostsMod, rawShortsMod] = lang === 'es'
    ? await Promise.all([
        import('../data/neboFeedPosts.es.json'),
        import('../data/neboFeedAstroViral50.es.json'),
      ])
    : await Promise.all([
        import('../data/neboFeedPosts.en.json'),
        import('../data/neboFeedAstroViral50.en.json'),
      ]);

  const rawPosts = (Array.isArray(rawPostsMod.default) ? rawPostsMod.default : []) as RawClientFeedPost[];
  const rawShorts = (Array.isArray(rawShortsMod.default) ? rawShortsMod.default : []) as RawClientFeedShort[];

  const mskNow = new Date(now.getTime() + MSK_OFFSET_MS);
  const todayKey = mskNow.toISOString().slice(0, 10);
  const nowMinutes = mskNow.getUTCHours() * 60 + mskNow.getUTCMinutes();
  const safeDays = Math.min(30, Math.max(1, Math.floor(days) || 14));
  const minDateKey = new Date(mskNow.getTime() - (safeDays - 1) * DAY_MS).toISOString().slice(0, 10);

  const items: NeboFeedPost[] = [];

  for (const raw of rawPosts) {
    const dateKey = String(raw.publish_date || raw.event_date || '').slice(0, 10);
    if (!dateKey || dateKey < minDateKey || dateKey > todayKey) continue;
    const { hhmm, minutes } = parseTimeMinutes(raw.publish_time_msk);
    if (dateKey === todayKey && minutes > nowMinutes) continue;
    const category = String(raw.category || (lang === 'es' ? 'Redacción' : 'Editorial')).trim();
    const kind = raw.kind === 'editorial' ? 'editorial' : 'event';
    items.push({
      id: raw.id,
      publishedAt: toMskIso(dateKey, hhmm),
      dateKey,
      timeMsk: hhmm,
      category,
      title: raw.title,
      body: raw.body,
      imageUrl: extractImagePath(raw.image),
      emoji: CATEGORY_EMOJI[category] || '✨',
      kind,
      ctaScreen: CATEGORY_CTA[category],
      lang,
    });
  }

  for (const raw of rawShorts) {
    const dateKey = String(raw.date || '').slice(0, 10);
    if (!dateKey || dateKey < minDateKey || dateKey > todayKey) continue;
    const { hhmm, minutes } = parseTimeMinutes(raw.timeMsk);
    if (dateKey === todayKey && minutes > nowMinutes) continue;
    const category = String(raw.category || (lang === 'es' ? 'Astronoticias' : 'Astro News')).trim();
    items.push({
      id: raw.id,
      publishedAt: toMskIso(dateKey, hhmm),
      dateKey,
      timeMsk: hhmm,
      category,
      title: raw.title,
      body: raw.body,
      imageUrl: extractImagePath(raw.image),
      emoji: raw.emoji || CATEGORY_EMOJI[category] || '✨',
      kind: 'short',
      ctaScreen: raw.ctaScreen || CATEGORY_CTA[category],
      lang,
    });
  }

  // If the current date falls outside the bundled schedule, return the most recent localized posts cleanly.
  if (items.length === 0 && rawPosts.length > 0) {
    const fallback = rawPosts
      .filter((r) => Boolean(r.publish_date || r.event_date))
      .slice(-12)
      .reverse();
    for (const raw of fallback) {
      const dateKey = String(raw.publish_date || raw.event_date || todayKey).slice(0, 10);
      const { hhmm } = parseTimeMinutes(raw.publish_time_msk);
      const category = String(raw.category || (lang === 'es' ? 'Redacción' : 'Editorial')).trim();
      items.push({
        id: raw.id,
        publishedAt: toMskIso(dateKey, hhmm),
        dateKey,
        timeMsk: hhmm,
        category,
        title: raw.title,
        body: raw.body,
        imageUrl: extractImagePath(raw.image),
        emoji: CATEGORY_EMOJI[category] || '✨',
        kind: raw.kind === 'editorial' ? 'editorial' : 'event',
        ctaScreen: CATEGORY_CTA[category],
        lang,
      });
    }
  }

  items.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return items;
}
