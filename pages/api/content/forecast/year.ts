import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import { db } from '../../../../lib/db';
import { natalChartV2Repository } from '../../../../lib/natalChartV2Repository';
import {
  buildYearAheadCacheKey,
  generateYearAheadOneShot,
  YEAR_AHEAD_PROMPT_VERSION,
  type YearAheadGeneratedPayload,
} from '../../../../lib/yearAheadGeneration';
import { resolveRequestLanguage } from '../../../../lib/requestLanguage';

const LOCAL_CACHE_PATH = path.join(process.cwd(), '.next', 'cache', 'year-2027-local.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).end();

  const yearRaw = Number(req.query.year || 2027);
  const year = Number.isInteger(yearRaw) && yearRaw >= 2025 && yearRaw <= 2035 ? yearRaw : 2027;

  const preview = process.env.NODE_ENV === 'development'
    && req.query.preview === 'local'
    && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '')
    && /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '');

  try {
    if (preview) {
      const previewLang = resolveRequestLanguage(req);
      const previewPath = previewLang === 'ru'
        ? LOCAL_CACHE_PATH
        : path.join(process.cwd(), '.next', 'cache', `year-${year}-${previewLang}-local.json`);
      try {
        const raw = JSON.parse(await readFile(previewPath, 'utf8')) as YearAheadGeneratedPayload;
        if (raw && raw.year === year && raw.version === YEAR_AHEAD_PROMPT_VERSION && Array.isArray(raw.rows) && raw.rows.length === 12) {
          return res.status(200).json(raw);
        }
      } catch {
        // Not cached yet; generate live below.
      }
      const snap = JSON.parse(await readFile(path.join(process.cwd(), '.next', 'cache', 'period-local.json'), 'utf8'));
      const [sun, moon, venus, mars, mercury, ascendant] = snap.values || [346.2, 333.3, 338.9, 57.3, 324.1, 217.0];
      const chart = {
        positions: {
          sun: { sign: 'Pisces', longitude: sun },
          moon: { sign: 'Pisces', longitude: moon },
          venus: { sign: 'Pisces', longitude: venus },
          mars: { sign: 'Taurus', longitude: mars },
          mercury: { sign: 'Aquarius', longitude: mercury },
        },
        angles: { ascendant: { sign: 'Scorpio', longitude: ascendant } },
        chartQuality: { ascendantReliable: Number.isFinite(ascendant) },
      };
      const generated = await generateYearAheadOneShot({
        profile: { name: 'Михаил', gender: 'male', birthDate: '1989-03-06', birthTimezone: 'Europe/Moscow' },
        chart,
        year,
        language: previewLang,
      });
      await mkdir(path.dirname(previewPath), { recursive: true });
      await writeFile(previewPath, JSON.stringify(generated, null, 2), 'utf8');
      return res.status(200).json(generated);
    }

    const cacheOnly = req.query.cacheOnly === '1' || req.query.cacheOnly === 'true';
    let auth;
    try {
      auth = await requireAppUser(req, { allowGuest: false });
    } catch {
      if (cacheOnly) return res.status(200).json({ cached: false, year });
      return res.status(401).json({ code: 'AUTH_REQUIRED' });
    }
    const userId = String(auth.userId);
    const user = await db.users.get(userId);
    const language = resolveRequestLanguage(req, undefined, user?.language);
    const cacheKey = buildYearAheadCacheKey(year, language);
    const existing = await db.content_interpretations.getByUser(userId, 'premium', 'forecast', 'yearly', cacheKey, false);
    if (existing?.content && Array.isArray((existing.content as YearAheadGeneratedPayload).rows)) {
      return res.status(200).json(existing.content);
    }
    if (cacheOnly) {
      return res.status(200).json({ cached: false, year });
    }

    const savedChart = await natalChartV2Repository.getPrimary(userId);
    if (!savedChart?.chart_data) return res.status(409).json({ code: 'CHART_REQUIRED' });

    const generated = await generateYearAheadOneShot({
      profile: {
        name: user?.name || (language === 'en' ? 'Reader' : language === 'es' ? 'Lector' : 'Читатель'),
        gender: (user?.gender as any) || 'unspecified',
        birthDate: user?.birth_date || '',
        birthTimezone: savedChart.chart_data.birth?.timezone || 'Europe/Moscow',
      },
      chart: savedChart.chart_data,
      year,
      language,
    });

    await db.content_interpretations.upsertByUser(userId, {
      accessTier: 'premium',
      contentSurface: 'forecast',
      contentVariant: 'yearly',
      cacheKey,
      inputHash: `${userId}:${year}:${language}:${YEAR_AHEAD_PROMPT_VERSION}`,
      content: generated,
      modelTier: 'premium',
      promptVersion: YEAR_AHEAD_PROMPT_VERSION,
      calculationVersion: 'astronomy-engine-v1',
      isPersistent: true,
      legacySource: null,
      validFrom: new Date(`${year}-01-01T00:00:00Z`),
      validTo: new Date(`${year + 1}-02-01T00:00:00Z`),
    });

    return res.status(200).json(generated);
  } catch (err) {
    console.error('[api/content/forecast/year] error:', err);
    return res.status(503).json({ code: 'YEAR_UNAVAILABLE' });
  }
}
