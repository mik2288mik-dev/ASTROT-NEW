import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError, handleAdminError } from '../../../../lib/adminAuth';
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

import { recordTechnicalError } from '../../../../lib/errorLogger';

async function runOverviewStep<T>(step: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    if (err && typeof err === 'object') {
      err.step = step;
    }
    throw err;
  }
}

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
    // Run in compact waves so one admin overview never saturates Timeweb Postgres max_connections.
    const [metrics, audience, versions] = await Promise.all([
      runOverviewStep('metrics', () => collectMetrics(range, undefined, filterOpts)),
      runOverviewStep('audience', () => collectAudience(now, undefined, filterOpts)),
      runOverviewStep('versions', () => collectVersions(now)),
    ]);
    const [previous, series, funnel] = await Promise.all([
      runOverviewStep('previous_metrics', () => collectMetrics(range.previous, undefined, filterOpts)),
      runOverviewStep('series', () => collectDailySeriesForPeriod(range, undefined, filterOpts)),
      runOverviewStep('funnel', () => collectProductFunnel(range, undefined, filterOpts)),
    ]);
    const [retention, cohorts, waits, observed, canvasCheckout] = await Promise.all([
      runOverviewStep('retention', () => collectRetention(retentionDays.length ? retentionDays : [1, 3, 7, 14, 30], now, undefined, filterOpts)),
      runOverviewStep('cohorts', () => collectCohortRetention(6, now, undefined, filterOpts)),
      runOverviewStep('waits', () => collectWaits(range)),
      runOverviewStep('observed', () => collectObservedVisits(range)),
      runOverviewStep('canvas_checkout', () => collectCanvasCheckoutCoverage(range)),
    ]);
    return res.status(200).json({
      range: { key: range.key, label: range.label, start: range.start.toISOString(), end: range.end.toISOString() },
      filters: { includeTests, onlyWithChart },
      metrics, previous, audience, retention, cohorts, series, versions, observed, canvasCheckout, funnel,
      previousRange: {start:range.previous.start.toISOString(),end:range.previous.end.toISOString()},
      hints: buildHints({ metrics, previous, retention, versions, waits: waits.server, myTrackerEnabled: !!getMyTrackerConfig() }),
      glossary: METRIC_GLOSSARY,
    });
  } catch (error: any) {
    if (!(error instanceof AdminAuthError)) {
      void recordTechnicalError({
        endpoint: '/api/admin/v2/overview',
        httpStatus: 500,
        errorCode: String(error?.code || error?.step || 'OVERVIEW_ERROR'),
        message: `[${error?.step || 'overview'}] ${error?.message || String(error)}`,
        stackTrace: error?.stack || null,
      });
    }
    return handleAdminError(res, error);
  }
}

export default withAdminSource(handler);
