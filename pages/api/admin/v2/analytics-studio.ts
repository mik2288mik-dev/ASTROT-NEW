import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError, handleAdminError } from '../../../../lib/adminAuth';
import { requireAdminPermission } from '../../../../lib/admin/rbac';
import { withAdminSource } from '../../../../lib/admin/dataSource';
import { resolveRange } from '../../../../lib/admin/ranges';
import {
  collectFeatureUsage,
  collectFunnelDropoffs,
  collectHoursHeatmap,
  collectLiveVisits,
  collectMoneyAndAi,
  collectSpotlights,
  collectStudioDailySeries,
  collectVersionComparison,
} from '../../../../lib/admin/analyticsStudio';
import { collectPaywallPlacements } from '../../../../lib/admin/productInsights';
import { recordTechnicalError } from '../../../../lib/errorLogger';

/**
 * NEBO Analytics Studio v2 API.
 * Split into two compact pool-safe slices (?mode=pulse | ?mode=deep)
 * so we never saturate Timeweb PostgreSQL connection slots.
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  try {
    await requireAdminPermission(req, 'analytics.view');
    const now = new Date();
    const range = resolveRange(req.query.range, now);
    const includeTests = req.query.includeTests === '1' || req.query.includeTests === 'true';
    const mode = req.query.mode === 'deep' ? 'deep' : 'pulse';
    const activeTotal = Math.max(0, Number(req.query.active || 0));
    const opts = { excludeInternal: !includeTests };

    if (mode === 'pulse') {
      const [series, prevSeries] = await Promise.all([
        collectStudioDailySeries(range, undefined, opts),
        collectStudioDailySeries(range.previous, undefined, opts),
      ]);
      const [liveVisits, versionComparison, topFeatures] = await Promise.all([
        collectLiveVisits(8, undefined, opts),
        collectVersionComparison(now, undefined, opts),
        collectFeatureUsage(range, activeTotal || Math.max(1, ...series.map((s) => s.active)), undefined, opts),
      ]);
      return res.status(200).json({
        mode: 'pulse',
        range: { key: range.key, label: range.label },
        series,
        prevSeries,
        liveVisits,
        versionComparison,
        topFeatures: topFeatures.slice(0, 8),
      });
    }

    // mode === 'deep': tabs 2/3/4 (features, hours heatmap, astrologer, feed, AI economics, drop-offs)
    const [features, hoursHeatmap, spotlights] = await Promise.all([
      collectFeatureUsage(range, activeTotal || 1, undefined, opts),
      collectHoursHeatmap(range, undefined, opts),
      collectSpotlights(range, undefined, opts),
    ]);
    const [moneyAi, paywallPlaces, dropoffs] = await Promise.all([
      collectMoneyAndAi(range, activeTotal, undefined),
      collectPaywallPlacements(range).catch(() => []),
      collectFunnelDropoffs(range, undefined, opts),
    ]);
    return res.status(200).json({
      mode: 'deep',
      range: { key: range.key, label: range.label },
      features,
      hoursHeatmap,
      astrologer: spotlights.astrologer,
      feed: spotlights.feed,
      aiEconomics: moneyAi.aiEconomics,
      premium: moneyAi.premium,
      paywallPlaces,
      dropoffs,
    });
  } catch (error: any) {
    if (!(error instanceof AdminAuthError)) {
      void recordTechnicalError({
        endpoint: '/api/admin/v2/analytics-studio',
        httpStatus: 500,
        errorCode: String(error?.code || 'STUDIO_ERROR'),
        message: `[analytics-studio] ${error?.message || String(error)}`,
        stackTrace: error?.stack || null,
      });
    }
    return handleAdminError(res, error);
  }
}

export default withAdminSource(handler);
