import { readFile } from 'node:fs/promises';
import type { NextApiRequest, NextApiResponse } from 'next';
import * as engine from 'astronomy-engine';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import { getPremiumEntitlementState } from '../../../../lib/contentArchitecture';
import { buildCanvasMonthCalendar, monthDaySignature, periodDates, personalPoints } from '../../../../lib/canvasApp/monthCalendar';
import { buildWeekOverview, type WeekOverview } from '../../../../lib/canvasApp/weekOverview';
import { monthCalendar, prepareWeekOverview } from '../../../../lib/periodPreparation';
import { natalChartV2Repository } from '../../../../lib/natalChartV2Repository';
import { db } from '../../../../lib/db';
import { resolveRequestLanguage } from '../../../../lib/requestLanguage';

function weekAccess(week: WeekOverview, premium: boolean) {
  return premium ? week : { ...week, series: week.series.slice(0, 1), highlights: [] };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  const { period, key } = req.query;
  if (req.method !== 'GET' && !(period === 'month' && req.method === 'POST')) return res.status(405).end();
  try {
    const preview = process.env.NODE_ENV === 'development' && req.query.preview === 'local' && req.headers['sec-fetch-site'] === 'same-origin'
      && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '')
      && /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '');
    const asOf = preview && period === 'week' && typeof req.query.asOf === 'string' ? Date.parse(req.query.asOf + 'T09:00Z') : NaN;
    const dates = periodDates(Number.isFinite(asOf) ? new Date(asOf) : undefined);
    // The local preview never reads or writes an account or calls a model.
    const userId = preview ? '' : String((await requireAppUser(req, { allowGuest: true })).userId);
    const userProfile = preview ? null : await db.users.get(userId, { hydratePrimaryChart: false }).catch(() => null);
    const language = resolveRequestLanguage(req, undefined, userProfile?.language);
    const premium = preview ? req.query.tier === 'plus' : (await getPremiumEntitlementState(userId)).isPremium;
    const snapshot = preview ? JSON.parse(await readFile('.next/cache/period-local.json', 'utf8')) : null;
    if (preview && period === 'snapshot') {
      const [sun, moon, venus, mars, mercury, ascendant] = snapshot.values;
      const chart = { positions: { sun: { longitude: sun }, moon: { longitude: moon }, venus: { longitude: venus }, mars: { longitude: mars }, mercury: { longitude: mercury } },
        angles: { ascendant: { longitude: ascendant } }, chartQuality: { ascendantReliable: Number.isFinite(ascendant) } };
      const liveMap = snapshot.liveByDay && typeof snapshot.liveByDay === 'object' ? snapshot.liveByDay : null;
      const sample = req.query.sample === '1' ? snapshot.qaFirst : req.query.sample === '2' ? snapshot.qaSecond
        : req.query.sample === '3' ? snapshot.qaDay
          : (liveMap && liveMap[dates.today]) || snapshot;
      return res.json({ chart, today: sample?.day === dates.today ? {
        dayTitle: sample.title, horoText: sample.text, theme: sample.notes?.theme,
        yes: sample.notes?.do, no: sample.notes?.dont,
      } : null });
    }
    if (period === 'week') {
      if (key !== dates.week && !(key === dates.next && dates.early && premium)) return res.status(403).end();
    } else if (period !== 'month' || key !== dates.month) return res.status(400).end();
    if (preview || !premium) {
      if (req.method !== 'GET') return res.status(403).end();
      const natal = preview ? Object.fromEntries(['sun','moon','venus','mars','mercury','ascendant'].map((name,i) => [name, snapshot.values[i]]))
        : personalPoints((await natalChartV2Repository.getPrimary(userId))?.chart_data);
      if (!natal) throw new Error('CHART_REQUIRED');
      if (period === 'week') return res.json({ week: weekAccess(buildWeekOverview(engine, natal, String(key), language), premium) });
      const days = buildCanvasMonthCalendar(engine, natal, dates.month);
      const copy = preview && premium ? (req.query.review === 'editor' ? snapshot.editorCopy : snapshot.copy) : undefined;
      const valid = copy && days.every(day => copy[day.key]?.signature === monthDaySignature(day));
      return res.json({ days: premium ? days : days.map(d => ({ ...d, aspects: [] })), copy: valid ? copy : undefined, preview });
    }
    if (period === 'week') {
      const result = await prepareWeekOverview(userId, String(key), language);
      return result.status === 'ready' ? res.json({ week: result.value }) : res.status(202).json({ pending: true });
    }
    const result = await monthCalendar(userId, dates.month, req.method === 'POST', language);
    return res.status('pending' in result && result.pending ? 202 : 200).json(result);
  } catch (error) {
    if ((error as Error).message === 'CHART_REQUIRED') return res.status(409).json({ code: 'CHART_REQUIRED' });
    const status = (error as { status?: number }).status;
    return res.status(status === 401 || status === 403 ? status : 503).json({ code: 'CALENDAR_UNAVAILABLE' });
  }
}
