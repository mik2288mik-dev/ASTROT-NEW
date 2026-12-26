import type { NextApiRequest, NextApiResponse } from 'next';
import { handleAdminError } from '../../../../lib/adminAuth';
import { requireAdminPermission } from '../../../../lib/admin/rbac';
import { withAdminSource } from '../../../../lib/admin/dataSource';
import { resolveRange } from '../../../../lib/admin/ranges';
import { collectCanvasCheckoutCoverage, collectObservedVisits } from '../../../../lib/admin/observedVisits';
import { collectProductFunnel, collectWaits } from '../../../../lib/admin/productInsights';
import { buildHints } from '../../../../lib/admin/hints';
import { getMyTrackerConfig } from '../../../../lib/myTracker';
import {
  collectAudience,
  collectCohortRetention,
  collectDailySeriesForPeriod,
  collectMetrics,
  collectRetention,
  collectVersions,
  METRIC_GLOSSARY,
} from '../../../../lib/productMetrics';

/** «Обзор»: the main numbers for a period, the trend, unified funnel, cohort retention, and what to fix first. */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  try {
    await requireAdminPermission(req, 'analytics.view');
    const now = new Date();
    const range = resolveRange(req.query.range, now);
    const includeTests = req.query.includeTests === '1' || req.query.includeTests === 'true';
    const onlyWithChart = req.query.onlyWithChart === '1' || req.query.onlyWithChart === 'true';
    const filterOpts = { excludeInternal: !includeTests, onlyWithChart };
    const retentionDays = String(req.query.retention || '1,3,7,14,30').split(',').map(Number).filter((d) => [1, 3, 7, 14, 30].includes(d));
    const [metrics, previous, audience, retention, cohorts, series, versions, waits, observed, canvasCheckout, funnel] = await Promise.all([
      collectMetrics(range, undefined, filterOpts),
      collectMetrics(range.previous, undefined, filterOpts),
      collectAudience(now, undefined, filterOpts),
      collectRetention(retentionDays.length ? retentionDays : [1, 3, 7, 14, 30], now, undefined, filterOpts),
      collectCohortRetention(6, now, undefined, filterOpts),
      collectDailySeriesForPeriod(range, undefined, filterOpts),
      collectVersions(now),
      collectWaits(range),
      collectObservedVisits(range),
      collectCanvasCheckoutCoverage(range),
      collectProductFunnel(range, undefined, filterOpts),
    ]);
    return res.status(200).json({
      range: { key: range.key, label: range.label, start: range.start.toISOString(), end: range.end.toISOString() },
      filters: { includeTests, onlyWithChart },
      metrics, previous, audience, retention, cohorts, series, versions, observed, canvasCheckout, funnel,
      previousRange: {start:range.previous.start.toISOString(),end:range.previous.end.toISOString()},
      hints: buildHints({ metrics, previous, retention, versions, waits: waits.server, myTrackerEnabled: !!getMyTrackerConfig() }),
      glossary: METRIC_GLOSSARY,
    });
  } catch (error) {
    return handleAdminError(res, error);
  }
}

export default withAdminSource(handler);
