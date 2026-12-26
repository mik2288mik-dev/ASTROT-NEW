import fs from 'fs';
import path from 'path';
import {
  detailLabel,
  isExpectedNonErrorRequest,
  operationLabel,
  TOP_LEVEL_REDUNDANT_DETAILS,
} from '../lib/admin/telemetryCopy';
import { collectCohortRetention } from '../lib/productMetrics';
import { collectProductFunnel } from '../lib/admin/productInsights';

describe('Stage 2 telemetry copy and expected non-error filtering', () => {
  test('silences expected pre-auth 401, cache-miss 404, and cancelled requests', () => {
    expect(isExpectedNonErrorRequest('/api/users/me', 401, 'http_error')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/app/promo-popup?platform=android', 401, 'http_error')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/content/forecast/year?year=2027', 401, 'http_error')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/content/forecast/personal?date=2026-12-26', 404, 'http_error')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/content/natal/reading?chartId=1', 404, 'http_error')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/content/forecast/week', null, 'cancelled')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/users/me', 401, 'expected_unauth')).toBe(true);
    expect(isExpectedNonErrorRequest('/api/content/natal/reading', 404, 'cache_miss')).toBe(true);
  });

  test('preserves real server, billing, and network failures', () => {
    expect(isExpectedNonErrorRequest('/api/content/forecast/personal', 500, 'http_error')).toBe(false);
    expect(isExpectedNonErrorRequest('/api/content/forecast/year', 503, 'http_error')).toBe(false);
    expect(isExpectedNonErrorRequest('/api/payments/rustore/verify', 404, 'http_error')).toBe(false);
    expect(isExpectedNonErrorRequest('/api/content/natal/reading', 500, 'network_error')).toBe(false);
    expect(isExpectedNonErrorRequest('/api/subscriptions/status', 401, 'http_error')).toBe(false);
  });

  test('maps Canvas API routes and screens to Russian labels instead of generic fallbacks', () => {
    expect(operationLabel('/api/content/forecast/year?year=2027&cacheOnly=1')).toBe('Прогноз на 2027 год');
    expect(operationLabel('/api/app/feed')).toBe('Лента NEBO');
    expect(operationLabel('/api/app/promo-popup')).toBe('Промо-акция');
    expect(operationLabel('/api/app/update-policy')).toBe('Проверка обновлений');
    expect(operationLabel('/api/astrologer/chat')).toBe('Чат с Астрологом');

    for (const key of ['splash', 'auth', 'today', 'natal', 'tarot', 'year', 'astrologer', 'premiumOffer']) {
      expect(detailLabel(key)).not.toBe('Другая вкладка');
    }

    expect(TOP_LEVEL_REDUNDANT_DETAILS.has('splash')).toBe(true);
    expect(TOP_LEVEL_REDUNDANT_DETAILS.has('auth')).toBe(true);
    expect(TOP_LEVEL_REDUNDANT_DETAILS.has('today')).toBe(true);
    expect(TOP_LEVEL_REDUNDANT_DETAILS.has('tarot')).toBe(false);
    expect(TOP_LEVEL_REDUNDANT_DETAILS.has('week')).toBe(false);
  });
});

describe('Stage 2 unified analytics SQL queries', () => {
  test('collectCohortRetention includes Canvas product_trace_events and supports chart/internal filters', async () => {
    const queries: string[] = [];
    const mockDb = {
      query: async (sql: string) => {
        queries.push(sql);
        return {
          rows: [
            { week_start: '2026-12-07', cohort_size: '25', day: 1, eligible: '25', returned: '9' },
            { week_start: '2026-12-07', cohort_size: '25', day: 3, eligible: '25', returned: '6' },
            { week_start: '2026-12-07', cohort_size: '25', day: 7, eligible: '25', returned: '4' },
            { week_start: '2026-12-07', cohort_size: '25', day: 14, eligible: '25', returned: '3' },
            { week_start: '2026-12-07', cohort_size: '25', day: 30, eligible: '0', returned: '0' },
          ],
        };
      },
    } as any;

    const rows = await collectCohortRetention(6, new Date('2026-12-26T12:00:00Z'), mockDb, {
      onlyWithChart: true,
      excludeInternal: true,
    });
    expect(queries).toHaveLength(1);
    expect(queries[0]).toContain('product_trace_visits');
    expect(queries[0]).toContain('natal_charts');
    expect(queries[0]).toContain('is_admin');
    expect(rows).toHaveLength(1);
    expect(rows[0].weekStart).toBe('2026-12-07');
    expect(rows[0].cohortSize).toBe(25);
    expect(rows[0].days['1']).toEqual({ eligible: 25, returned: 9, pct: 36 });
    expect(rows[0].days['30']).toEqual({ eligible: 0, returned: 0, pct: null });
  });

  test('collectProductFunnel merges Canvas paywall/checkout events and excludes Telegram Stars', async () => {
    const queries: string[] = [];
    const mockDb = {
      query: async (sql: string) => {
        queries.push(sql);
        return {
          rows: [{
            launched: '40',
            birth_data: '30',
            chart: '28',
            first_value: '28',
            registered: '15',
            returned_eligible: '30',
            returned: '9',
            paywall: '12',
            checkout: '5',
            paid: '3',
          }],
        };
      },
    } as any;

    const steps = await collectProductFunnel(
      { start: new Date('2026-12-01T00:00:00Z'), end: new Date('2026-12-26T00:00:00Z') },
      mockDb,
      { excludeInternal: true },
    );
    expect(queries).toHaveLength(1);
    expect(queries[0]).toContain('product_trace_events');
    expect(queries[0]).toContain("COALESCE(o.payload_json->>'provider', 'rustore') <> 'telegram_stars'");
    expect(steps.map((s) => [s.key, s.count])).toEqual([
      ['launched', 40],
      ['birth_data', 30],
      ['chart', 28],
      ['first_value', 28],
      ['registered', 15],
      ['returned', 9],
      ['paywall', 12],
      ['checkout', 5],
      ['paid', 3],
    ]);
  });
});

describe('Stage 3 redesigned founder admin invariants', () => {
  const root = path.resolve(__dirname, '..');

  test('Funnel removes legacy horizontal/table mode toggles and exports CohortRetentionMatrix', () => {
    const chartsSrc = fs.readFileSync(path.join(root, 'components/admin/charts.tsx'), 'utf8');
    expect(chartsSrc).not.toContain('Горизонтальные полосы');
    expect(chartsSrc).not.toContain('Таблица этапов');
    expect(chartsSrc).toContain('export function CohortRetentionMatrix');
    expect(chartsSrc).toContain('adm-funnel-v2');
  });

  test('OverviewSection uses Analytics Studio v2 with zoom modal, connected funnel, 4 tabs, and collapsible alerts', () => {
    const overviewSrc = fs.readFileSync(path.join(root, 'components/admin/sections/OverviewSection.tsx'), 'utf8');
    expect(overviewSrc).toContain('Без админов и тестов');
    expect(overviewSrc).toContain('Только с картой');
    expect(overviewSrc).toContain('CohortRetentionMatrix');
    expect(overviewSrc).toContain('ChartZoomModal');
    expect(overviewSrc).toContain('ConnectedFunnel');
    expect(overviewSrc).toContain('1. Пульс');
    expect(overviewSrc).toContain('4. Деньги и экономика ИИ');
    expect(overviewSrc).toContain('adm-alerts-pill');
  });

  test('SystemSection drops duplicate announcement tab and _app.tsx loads admin.css after dark theme', () => {
    const systemSrc = fs.readFileSync(path.join(root, 'components/admin/sections/SystemSection.tsx'), 'utf8');
    expect(systemSrc).not.toContain('Сообщение в приложении');

    const appSrc = fs.readFileSync(path.join(root, 'pages/_app.tsx'), 'utf8');
    const darkIdx = appSrc.indexOf('neboDark');
    const adminIdx = appSrc.indexOf('styles/admin/admin.css');
    expect(darkIdx).toBeGreaterThan(-1);
    expect(adminIdx).toBeGreaterThan(darkIdx);
  });
});
