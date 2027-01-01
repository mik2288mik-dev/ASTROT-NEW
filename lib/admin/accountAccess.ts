import type { Pool } from 'pg';
import { AdminAuthError } from '../adminAuth';

export type AccountOrder = {
  ref: string; kind: 'subscription' | 'item' | 'stars'; provider: string; product: string;
  status: string; sandbox: boolean; at: string; until: string | null;
  renew: boolean | null; amount: number | null; currency: string | null;
};
export type AccountPeriod = {
  source: string; state: string; status: string; starts: string; until: string;
  sandbox: boolean; active: boolean; days: number | null;
};
export type ProductBalance = {
  spread_credits: number; question_credits: number; person_credits: number; poster_credits: number;
  eso_until: string | null; season_ahead_until: string | null; astro_until: string | null;
  year_ahead_at: string | null; natal_full_at: string | null;
};
export type AccountGift = {
  tail: string; months: number; days: number; issued: string; used: string | null;
  incoming: boolean; sandbox: boolean; manualId: string | null;
  manual: boolean; otherId: string | null; otherName: string | null;
};
export type AccessLog = {
  id: string; at: string; action: string; product: string | null; days: number | null;
  quantity: number | null; reversible: boolean; actorId: string | null; actorRole: string | null;
  note: string | null; tail: string | null; oldTail: string | null;
  actorName: string | null; until: string | null;
};
export type AccountAccess = {
  id: string; now: string; until: string | null; manual: boolean; orders: AccountOrder[];
  periods: AccountPeriod[]; gifts: AccountGift[]; balance: ProductBalance | null;
  actions: AccessLog[]; availability: { products: boolean; store: boolean; stars: boolean; yoo: boolean };
};

export async function readAccountAccess(pool: Pool, id: string, audit = false): Promise<AccountAccess> {
  const { rows: [user] } = await pool.query(
    `SELECT u.id::text, now() AS now, u.premium_until,
      to_regclass('public.store_purchases') IS NOT NULL AS store,
      to_regclass('public.star_payments') IS NOT NULL AS stars,
      to_regclass('public.yookassa_payments') IS NOT NULL AS yoo,
      to_regclass('public.nebo_ops_outbox') IS NOT NULL AS events,
      to_regclass('public.one_time_purchases') IS NOT NULL AND to_regclass('public.user_product_state') IS NOT NULL
        AND to_regclass('public.plus_gift_codes') IS NOT NULL AS products
     FROM users u WHERE u.id = $1`, [id]);
  if (!user) throw new AdminAuthError(404, 'USER_NOT_FOUND', 'Аккаунт не найден.');
  const rows = async <T>(sql: string): Promise<T[]> => (await pool.query(sql, [id])).rows;
  // Store rows describe subscriptions, not a series of charges. Never infer a price from a SKU.
  const [periods, store, items, stars, yoo, balances, gifts, actions] = await Promise.all([
    rows<AccountPeriod>(`SELECT source, entitlement_state AS state, status, starts_at AT TIME ZONE 'UTC' AS starts,
       ends_at AT TIME ZONE 'UTC' AS until, (source LIKE 'rustore_sandbox%' OR COALESCE(metadata->>'sandbox','false')='true') AS sandbox,
       status IN ('active','cancelled') AND entitlement_state IN ('gift','paid','grace','store_trial','cancelled_active')
         AND ends_at > now() AT TIME ZONE 'UTC' AS active,
       CASE WHEN metadata->>'days' ~ '^[0-9]{1,5}$' THEN (metadata->>'days')::integer END AS days
       FROM premium_entitlements WHERE user_id = $1 AND tier_name='premium' ORDER BY ends_at DESC, id DESC`),
    user.store ? rows<AccountOrder>(`SELECT 'store-'||id AS ref,'subscription' AS kind, provider, external_product_id AS product,
       status, COALESCE(to_jsonb(s)->>'is_sandbox','false')='true' AS sandbox, COALESCE(purchased_at,created_at) AS at,
       expires_at AS until,auto_renewing AS renew,NULL AS amount,NULL AS currency
       FROM store_purchases s WHERE user_id=$1`) : [],
    user.products ? rows<AccountOrder>(`SELECT 'item-'||id AS ref,'item' AS kind,provider,product_id AS product,
       CASE WHEN
         ${user.yoo ? `(provider='yookassa' AND EXISTS (SELECT 1 FROM yookassa_payments y
           WHERE y.payment_id=p.purchase_id AND y.user_id=p.user_id AND y.status='refunded'))` : 'false'}
         OR ${user.events ? `(provider='google_play' AND EXISTS (SELECT 1 FROM nebo_ops_outbox o
           WHERE o.user_id=$1::text::bigint AND o.event_type='payment_refunded'
             AND split_part(o.event_key,':',1)='google_play' AND split_part(o.event_key,':',2)='voided'
             AND 'gp:'||split_part(o.event_key,':',3)=p.invoice_id))` : 'false'}
         THEN 'refunded' ELSE 'granted' END AS status,
       sandbox,created_at AS at,NULL AS until,NULL AS renew,
       amount_kopecks::float8 / 100 AS amount,CASE WHEN amount_kopecks IS NOT NULL THEN 'RUB' END AS currency
       FROM one_time_purchases p WHERE user_id=$1`) : [],
    user.stars ? rows<AccountOrder>(`SELECT 'stars-'||id AS ref, 'stars' AS kind,COALESCE(provider,'telegram_stars') AS provider,
       COALESCE(product,payment_type) AS product, CASE WHEN refunded_at IS NOT NULL THEN 'refunded' ELSE COALESCE(status,'paid') END AS status,
       false AS sandbox,created_at AS at,NULL AS until,NULL AS renew,stars_amount::float8 AS amount,COALESCE(currency,'XTR') AS currency
       FROM star_payments WHERE user_id=$1`) : [],
    user.yoo ? rows<AccountOrder>(`SELECT 'yoo-'||row_number() OVER (ORDER BY created_at,payment_id) AS ref,'subscription' AS kind,
       'yookassa' AS provider,product_id AS product,status,COALESCE(metadata->>'sandbox','false')='true' AS sandbox,
       COALESCE(granted_at,created_at) AS at,NULL AS until,false AS renew,
       CASE WHEN granted_at IS NOT NULL AND status='succeeded' THEN amount_rub::float8 END AS amount,currency
       FROM yookassa_payments WHERE user_id=$1 AND kind='subscription'`) : [],
    user.products ? rows<ProductBalance>(`SELECT spread_credits,question_credits,person_credits,poster_credits,
       eso_until,season_ahead_until,astro_until,year_ahead_at,natal_full_at FROM user_product_state WHERE user_id=$1`) : [],
    user.products ? rows<AccountGift>(`SELECT right(g.code,4) AS tail,g.months,g.days,g.created_at AS issued,
       redeemed_at AS used,buyer_user_id<>$1 AS incoming,EXISTS(SELECT 1 FROM one_time_purchases p
       WHERE p.invoice_id=g.invoice_id AND p.sandbox) AS sandbox,
       g.invoice_id LIKE 'admin-gift:%' AS manual,
       ${audit ? 'other.id::text AS "otherId", other.name AS "otherName"' : 'NULL AS "otherId", NULL AS "otherName"'},
       CASE WHEN buyer_user_id=$1 AND g.invoice_id LIKE 'admin-gift:%' THEN split_part(g.invoice_id,':',2) END AS "manualId"
       FROM plus_gift_codes g
       ${audit ? `LEFT JOIN users other ON other.id::text=CASE WHEN buyer_user_id=$1 THEN redeemed_by ELSE buyer_user_id END` : ''}
       WHERE buyer_user_id=$1 OR redeemed_by=$1 ORDER BY g.created_at DESC`) : [],
    rows<AccessLog>(`SELECT a.id::text,a.created_at AT TIME ZONE 'UTC' AS at,a.action,
       ${audit ? `a.actor_user_id::text AS "actorId",a.actor_role AS "actorRole",a.after_json->>'note' AS note,
          (SELECT name FROM users WHERE id=a.actor_user_id) AS "actorName"`
          : 'NULL AS "actorId",NULL AS "actorRole",NULL AS note,NULL AS "actorName"'},
       a.after_json->>'premiumUntil' AS until,
       a.after_json->>'tail' AS tail,a.before_json->>'tail' AS "oldTail",
       a.after_json->>'product' AS product,a.after_json->'days' AS days,a.after_json->'quantity' AS quantity,
       ${user.products ? `a.action='product_granted' AND EXISTS (SELECT 1 FROM user_product_state b WHERE b.user_id=$1
           AND b.xmin::text=a.after_json->>'version')` : 'false'} AS reversible
       FROM admin_audit_log a WHERE a.entity_type='user' AND a.entity_id=$1 AND a.result='ok'
       AND a.action IN ('premium_granted','premium_revoked','product_granted','product_reverted','gift_issued','gift_cancelled','gift_reissued')
       ORDER BY a.id DESC`),
  ]);

  const live = periods.filter(p => p.active && !p.sandbox);
  const until = Math.max(0, user.premium_until ? +new Date(user.premium_until) : 0, ...live.map(p => +new Date(p.until)));
  const orders = [...store, ...items, ...stars, ...yoo].sort((a,b) => +new Date(b.at) - +new Date(a.at));
  return {
    id: user.id, now: user.now, until: until > +new Date(user.now) ? new Date(until).toISOString() : null,
    manual: live.some(p => p.source === 'admin_gift'), periods, orders, balance: balances[0] ?? null, gifts, actions,
    availability: { products: user.products, store: user.store, stars: user.stars, yoo: user.yoo },
  };
}
