
import type { PoolClient } from 'pg';
import { getPool } from '../db';
import type { Period } from '../productMetrics';

type Db = Pick<PoolClient, 'query'>;
type Channel = 'rustore' | 'google_play' | 'unknown' | 'development';
export type ObservedVisits = {
  status: 'ready' | 'not_instrumented' | 'unavailable';
  visits: number; identifiedVisits: number; firstObservedAccounts: number;
  channels: Array<{ channel: Channel; count: number }>;
  days: Array<{day:string; visits:number; identifiedVisits:number; firstObservedAccounts:number}>;
};

export type CanvasCheckoutCoverage = {
  status:'ready' | 'not_instrumented' | 'unavailable';
  stages:Array<{key:string; count:number}>;
};
const CANVAS_CHECKOUT = ['paywall_view','checkout_start','checkout_pending','purchase_success','purchase_cancelled','purchase_failed'] as const;

/** Raw app-stage counts, intentionally not joined to authoritative provider payments. */
export async function collectCanvasCheckoutCoverage(period: Period, db: Db = getPool()): Promise<CanvasCheckoutCoverage> {
  try {
    const {rows:[schema]} = await db.query("SELECT to_regclass('product_trace_events') IS NOT NULL AND to_regclass('product_trace_visits') IS NOT NULL AS ready");
    if (!schema?.ready) return {status:'not_instrumented',stages:[]};
    const result = await db.query(`SELECT e.payload_json->>'event_name' AS key,COUNT(*)::int AS count
      FROM product_trace_events e JOIN product_trace_visits v ON v.id=e.visit_id
      WHERE e.event_type='product_event' AND e.payload_json->>'source'='canvas'
        AND e.payload_json->>'event_name'=ANY($3::text[]) AND v.metadata->>'runtime'='native'
        AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
        AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
      GROUP BY 1`,[period.start.toISOString(),period.end.toISOString(),CANVAS_CHECKOUT]);
    const counts=new Map(result.rows.map(row=>[String(row.key),Number(row.count)]));
    return {status:'ready',stages:CANVAS_CHECKOUT.filter(key=>counts.has(key)).map(key=>({key,count:counts.get(key)!}))};
  } catch { return {status:'unavailable',stages:[]}; }
}

const EMPTY: Omit<ObservedVisits, 'status'> = { visits:0, identifiedVisits:0, firstObservedAccounts:0, channels:[], days:[] };

/** Observed Android/native trace starts, not installs, devices or an estimate of all foreground launches.
 *  Older data and anonymous visits may not be linkable to an account; never substitute users.created_at. */
export async function collectObservedVisits(period: Period, db: Db = getPool()): Promise<ObservedVisits> {
  try {
    const {rows:[schema]} = await db.query("SELECT to_regclass('product_trace_events') IS NOT NULL AND to_regclass('product_trace_visits') IS NOT NULL AS ready");
    if (!schema?.ready) return {...EMPTY,status:'not_instrumented'};
    const [from,to] = [period.start.toISOString(),period.end.toISOString()];
    const result = await db.query(`WITH observed AS (
      SELECT e.visit_id, v.user_id, MIN(e.occurred_at) AS at,
             CASE v.metadata->>'distributionChannel' WHEN 'rustore' THEN 'rustore' WHEN 'google_play' THEN 'google_play'
               WHEN 'development' THEN 'development' ELSE 'unknown' END AS channel
      FROM product_trace_events e JOIN product_trace_visits v ON v.id=e.visit_id
      WHERE e.event_type='visit_started' AND v.metadata->>'runtime'='native'
        AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
      GROUP BY e.visit_id,v.user_id,channel
    ), first_in_window AS (
      SELECT DISTINCT ON (user_id) user_id,visit_id,at FROM observed
      WHERE user_id IS NOT NULL AND channel <> 'development' ORDER BY user_id,at,visit_id
    ), first_seen AS (
      SELECT f.visit_id FROM first_in_window f WHERE NOT EXISTS (
        SELECT 1 FROM product_trace_visits v JOIN product_trace_events old ON old.visit_id=v.id AND old.event_type='visit_started'
        WHERE v.user_id=f.user_id AND v.metadata->>'runtime'='native'
          AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
          AND v.started_at <= f.at AND old.occurred_at < $1::timestamptz
      )
    ), buckets AS (
      SELECT (o.at AT TIME ZONE 'Europe/Moscow')::date AS day, o.channel, COUNT(*)::int AS visits,
        (COUNT(*) FILTER (WHERE o.user_id IS NOT NULL))::int AS identified,
        (COUNT(f.visit_id))::int AS firsts
      FROM observed o LEFT JOIN first_seen f USING(visit_id) GROUP BY 1,2
    )
    SELECT day::text,channel,visits,identified,firsts FROM buckets ORDER BY day,channel`,[from,to]);
    const days = new Map<string,ObservedVisits['days'][number]>();
    const channels = new Map<Channel,number>();
    for (const row of result.rows) {
      const channel = row.channel as Channel;
      channels.set(channel,(channels.get(channel) || 0)+Number(row.visits));
      if (channel === 'development') continue;
      const day = String(row.day);
      const bucket = days.get(day) || { day, visits:0, identifiedVisits:0, firstObservedAccounts:0 };
      bucket.visits += Number(row.visits);
      bucket.identifiedVisits += Number(row.identified);
      bucket.firstObservedAccounts += Number(row.firsts);
      days.set(day,bucket);
    }
    const daily = [...days.values()];
    return {
      status:'ready', days:daily, channels:[...channels].map(([channel,count])=>({channel,count})),
      visits:daily.reduce((sum,row)=>sum+row.visits,0),
      identifiedVisits:daily.reduce((sum,row)=>sum+row.identifiedVisits,0),
      firstObservedAccounts:daily.reduce((sum,row)=>sum+row.firstObservedAccounts,0),
    };
  } catch {
    // All other overview metrics may still have loaded. No exporter, raw events, or DB errors in the response.
    return {...EMPTY,status:'unavailable'};
  }
}
