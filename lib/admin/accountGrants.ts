import type { Pool, PoolClient } from 'pg';
import type { AdminContext } from './rbac';
import type { AdminAuditAction } from './audit';
import { AdminAuthError } from '../adminAuth';
import { generateGiftCode } from '../oneTimePurchases';
import { ONE_TIME_PRODUCTS, isOneTimeProductId, type OneTimeProductId } from '../oneTimeProducts';

export type AccountAction =
  | { action: 'grant'; days: number }
  | { action: 'revoke' }
  | { action: 'grantProduct'; product: OneTimeProductId; quantity: number }
  | { action: 'undoProduct'; grantId: string }
  | { action: 'reissueGift' | 'cancelGift'; giftId: string; tail: string };

type Change = { action: AdminAuditAction; before?: Record<string, unknown>; after: Record<string, unknown>; code?: string };
type Actor = Pick<AdminContext, 'userId' | 'role'>;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function invalid(message: string): never { throw new AdminAuthError(400, 'INVALID_ACTION', message); }
function conflict(message: string): never { throw new AdminAuthError(409, 'ACCESS_CHANGED', message); }

export function parseAccountAction(raw: Record<string, unknown>): AccountAction {
  switch (raw?.action) {
    case 'grant': {
      if (typeof raw.days !== 'number' || !Number.isInteger(raw.days) || raw.days < 1 || raw.days > 3650) {
        return invalid('Выбери срок от 1 до 3650 дней.');
      }
      return { action: 'grant', days: raw.days };
    }
    case 'revoke': return { action: 'revoke' };
    case 'grantProduct': {
      if (!isOneTimeProductId(raw.product)) return invalid('Товар не найден.');
      const grant = ONE_TIME_PRODUCTS[raw.product].grant;
      if (grant.kind === 'thanks') return invalid('Поддержка команды не выдаёт прав.');
      const quantity = raw.quantity ?? 1;
      if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 ||
          quantity > (grant.kind === 'credit' ? 100 : 1)) return invalid('Проверь количество.');
      return { action: 'grantProduct', product: raw.product, quantity };
    }
    case 'undoProduct':
      if (typeof raw.grantId !== 'string' || !/^[1-9]\d{0,18}$/.test(raw.grantId)) return invalid('Выбери выдачу.');
      return { action: 'undoProduct', grantId: raw.grantId };
    case 'reissueGift':
    case 'cancelGift':
      if (typeof raw.giftId !== 'string' || !uuid.test(raw.giftId) || typeof raw.tail !== 'string' || !/^[A-Z0-9]{4}$/.test(raw.tail)) {
        return invalid('Выбери неиспользованный подарок.');
      }
      return { action: raw.action, giftId: raw.giftId, tail: raw.tail };
    default: return invalid('Неизвестное действие.');
  }
}

// Manual periods are independent from store, promo and legacy rights. New ones never replace users.premium_until.
async function premium(client: PoolClient, id: string, actor: Actor, action: Extract<AccountAction, {action:'grant'|'revoke'}>): Promise<Change> {
  const { rows: [period] } = await client.query(
    `SELECT GREATEST(now(), u.premium_until, (SELECT max(ends_at) AT TIME ZONE 'UTC'
       FROM premium_entitlements WHERE user_id=u.id AND tier_name='premium'
         AND status IN ('active','cancelled') AND entitlement_state IN ('gift','paid','grace','store_trial','cancelled_active')
         AND source NOT LIKE 'rustore_sandbox%' AND COALESCE(metadata->>'sandbox','false')<>'true')) AS base,
       u.premium_until AS legacy FROM users u WHERE u.id=$1`, [id]);
  if (action.action === 'grant') {
    const until = new Date(+new Date(period.base) + action.days * 86400000).toISOString();
    await client.query(
      `INSERT INTO premium_entitlements (user_id,tier_name,status,entitlement_state,source,starts_at,ends_at,metadata)
       VALUES ($1,'premium','active','gift','admin_gift',now() AT TIME ZONE 'UTC',$2::timestamptz AT TIME ZONE 'UTC',$3::jsonb)
       ON CONFLICT (user_id,tier_name,ends_at,source) DO UPDATE SET status='active',entitlement_state='gift',
         starts_at=EXCLUDED.starts_at,metadata=EXCLUDED.metadata,updated_at=now()`,
      [id, until, JSON.stringify({ grantedBy:actor.userId, days:action.days, independent:true })]);
    return { action:'premium_granted', before:{ premiumUntil:period.base }, after:{ days:action.days, premiumUntil:until } };
  }
  const expired = await client.query(
    `UPDATE premium_entitlements SET status='expired',entitlement_state='expired',updated_at=now()
     WHERE user_id=$1 AND tier_name='premium' AND source='admin_gift' AND status='active'
       AND entitlement_state='gift' AND ends_at > now() AT TIME ZONE 'UTC'
     RETURNING ends_at AT TIME ZONE 'UTC' AS until, metadata->>'independent' AS independent`, [id]);
  if (!expired.rows.length) return conflict('Ручного Premium для снятия нет.');
  // The old admin route copied its gift to users. Only unwind that exact mirror,
  // never clear a later or independently paid legacy period.
  const legacy = period.legacy && +new Date(period.legacy);
  if (legacy && expired.rows.some(row => row.independent !== 'true' && +new Date(row.until) === legacy)) {
    await client.query(
      `UPDATE premium_entitlements SET status='expired',entitlement_state='expired',updated_at=now()
       WHERE user_id=$1 AND source='users.premium_until' AND status='active' AND entitlement_state='gift'
         AND COALESCE(metadata->>'legacyKind','gift')<>'paid' AND ends_at=$2::timestamptz AT TIME ZONE 'UTC'`,
      [id, period.legacy]);
    await client.query(
      `UPDATE users SET premium_until=(SELECT max(ends_at) AT TIME ZONE 'UTC' FROM premium_entitlements
         WHERE user_id=$1 AND status='active' AND source IN ('users.premium_until','telegram_stars','stars','promo_code','gift_code','yookassa')
         AND tier_name='premium' AND ends_at>now() AT TIME ZONE 'UTC' AND COALESCE(metadata->>'sandbox','false')<>'true'),
       updated_at=now() WHERE id=$1 AND premium_until=$2`, [id, period.legacy]);
  }
  return { action:'premium_revoked', before:{ manualUntil:expired.rows.map(row => row.until) }, after:{ removed:expired.rows.length } };
}

const creditColumns = { questions:'question_credits', person:'person_credits', poster:'poster_credits', spread:'spread_credits' };
const timeColumns = { eso_days:'eso_until', season_days:'season_ahead_until', astro_days:'astro_until' };
const productColumns = new Set([...Object.values(creditColumns), ...Object.values(timeColumns), 'natal_full_at','year_ahead_at']);

async function grantProduct(client: PoolClient, id: string, cmd: Extract<AccountAction,{action:'grantProduct'}>, requestId: string): Promise<Change> {
  const {product,quantity} = cmd;
  const grant = ONE_TIME_PRODUCTS[product].grant;
  if (grant.kind === 'thanks') return invalid('Такой товар не выдаётся.');
  if (grant.kind === 'gift_code') {
    const code = generateGiftCode();
    await client.query(`INSERT INTO plus_gift_codes (code,days,months,buyer_user_id,invoice_id)
      VALUES ($1,$2,$3,$4,$5)`, [code,grant.days,grant.months,id,'admin-gift:'+requestId]);
    return { action:'gift_issued', after:{product,days:grant.days,tail:code.slice(-4)},code };
  }

  await client.query('INSERT INTO user_product_state(user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING',[id]);
  const { rows:[row] } = await client.query('SELECT * FROM user_product_state WHERE user_id=$1 FOR UPDATE',[id]);
  const before: Record<string,unknown> = {};
  let expression: string;
  const params: (number|string)[] = [id];
  if (grant.kind === 'credit') {
    const column = creditColumns[grant.credit];
    before[column] = row[column];
    expression = column + '=' + column + '+$2';
    params.push(quantity * grant.amount);
  } else if (grant.kind === 'unlock') {
    const key = grant.unlock === 'natal' ? 'natal_full_at' : 'year_ahead_at';
    if (row[key]) return conflict('Этот разбор уже открыт.');
    before[key] = null;
    expression = key + '=now()';
    if (grant.unlock === 'natal') {
      before.question_credits = row.question_credits;
      expression += ',question_credits=question_credits+3';
    }
  } else {
    const column = timeColumns[grant.kind];
    before[column] = row[column];
    expression = column + '=GREATEST(' + column + ',now())+make_interval(days=>$2)';
    params.push(grant.days);
  }
  const { rows:[saved] } = await client.query(
    'UPDATE user_product_state SET '+expression+',updated_at=now() WHERE user_id=$1 RETURNING xmin::text AS version', params);
  return { action:'product_granted',before,after:{product,quantity,version:saved.version} };
}

// A sale or a debit changes the PostgreSQL row version, even if the numeric balance later looks identical.
async function undoProduct(client: PoolClient, id: string, grantId: string): Promise<Change> {
  const {rows:[entry]} = await client.query(
    `SELECT before_json,after_json FROM admin_audit_log WHERE id=$1 AND entity_type='user' AND entity_id=$2
     AND action='product_granted' AND result='ok'`, [grantId,id]);
  const keys = Object.keys(entry?.before_json || {});
  if (!keys.length || keys.some(k => !productColumns.has(k))) return conflict('Выдача не найдена.');
  const result = await client.query(
    `UPDATE user_product_state SET ${keys.map((k,i)=>k+'=$'+(3+i)).join(',')},updated_at=now()
     WHERE user_id=$1 AND xmin::text=$2 RETURNING user_id`,
    [id,entry.after_json.version,...keys.map(k=>entry.before_json[k])]);
  if (!result.rows.length) return conflict('Баланс уже изменился. Отмена затронула бы другие операции.');
  return {action:'product_reverted',after:{product:entry.after_json.product,grantId}};
}

async function changeGift(client: PoolClient,id: string,cmd: Extract<AccountAction,{giftId:string}>): Promise<Change> {
  // A purchased code never has this internal reference. Keep the buyer, period and activation history intact.
  const code = cmd.action === 'reissueGift' ? generateGiftCode() : undefined;
  const args = [id,'admin-gift:'+cmd.giftId,cmd.tail];
  const result = await client.query(
    (code ? 'UPDATE plus_gift_codes SET code=$4' : 'DELETE FROM plus_gift_codes') +
    ` WHERE buyer_user_id=$1 AND invoice_id=$2 AND right(code,4)=$3 AND redeemed_by IS NULL AND redeemed_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM one_time_purchases p WHERE p.invoice_id=$2) RETURNING days,months`, code ? [...args,code] : args);
  if (!result.rows.length) return conflict('Код уже использован, изменён или куплен в магазине.');
  return {action:code?'gift_reissued':'gift_cancelled',before:{tail:cmd.tail},after:{days:result.rows[0].days,tail:code?.slice(-4)},code};
}

export async function changeAccountAccess(
  pool: Pool, actor: Actor, id: string, cmd: AccountAction, requestId: string, note = '',
  request?: { ip: string; userAgent: string },
) {
  if (!uuid.test(requestId)) return invalid('Обнови карточку и повтори действие.');
  if (typeof note !== 'string' || note.length > 300) return invalid('Комментарий должен быть не длиннее 300 символов.');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout='4s'");
    const user = await client.query('SELECT 1 FROM users WHERE id=$1 FOR UPDATE', [id]);
    if (!user.rows.length) throw new AdminAuthError(404,'USER_NOT_FOUND','Аккаунт не найден.');
    const previous = await client.query(
      `SELECT 1 FROM admin_audit_log WHERE entity_type='user' AND entity_id=$1
       AND result='ok' AND after_json->>'requestId'=$2 LIMIT 1`, [id,requestId]);
    if (previous.rows.length) {
      await client.query('COMMIT');
      return {ok:true, repeated:true};
    }
    const change = cmd.action === 'grant' || cmd.action === 'revoke' ? await premium(client,id,actor,cmd)
      : cmd.action === 'grantProduct' ? await grantProduct(client,id,cmd,requestId)
      : cmd.action === 'undoProduct' ? await undoProduct(client,id,cmd.grantId)
      : await changeGift(client,id,cmd);
    await client.query(
      `INSERT INTO admin_audit_log(actor_user_id,actor_role,action,entity_type,entity_id,before_json,after_json,result,ip,user_agent)
       VALUES ($1,$2,$3,'user',$4,$5::jsonb,$6::jsonb,'ok',$7,$8)`,
      [actor.userId,actor.role,change.action,id,JSON.stringify(change.before || {}),
        JSON.stringify({...change.after,requestId,note:note.trim() || null}), request?.ip ?? null, request?.userAgent ?? null]);
    await client.query('COMMIT');
    return {ok:true,code:change.code};
  } catch (error) {
    await client.query('ROLLBACK').catch(()=>undefined);
    throw error;
  } finally { client.release(); }
}
