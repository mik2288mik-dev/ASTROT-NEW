import type { Pool } from 'pg';
import { AdminAuthError } from '../lib/adminAuth';
import { changeAccountAccess, parseAccountAction } from '../lib/admin/accountGrants';
import { readAccountAccess } from '../lib/admin/accountAccess';
import { ONE_TIME_PRODUCTS } from '../lib/oneTimeProducts';
import handler, { legacyPremium } from '../pages/api/admin/v2/users/[id]/access';

const mockQuery = jest.fn();
const mockConnect = jest.fn();
const mockPermission = jest.fn();
jest.mock('../lib/db', () => ({ getPool: () => ({query: mockQuery, connect: mockConnect}) }));
jest.mock('../lib/admin/rbac', () => ({
  ...jest.requireActual('../lib/admin/rbac'),
  requireAdminPermission: (...args: unknown[]) => mockPermission(...args),
}));

const actor = { userId:'-31', role:'super_admin' } as const;
const owner = '-9100000000000000023';
const requestId = '93ab9676-f11d-40ac-94b9-7abbe3e27bb9';
const now = '2027-01-01T10:00:00.000Z';
const paidEnd = '2027-02-01T10:00:00.000Z';

async function call(body: unknown, id = owner, method = 'POST', headers = {}, route = handler) {
  const res: any = { setHeader: jest.fn(), status: jest.fn(() => res), json: jest.fn(() => res) };
  await route({ method, body, query:{ id }, headers } as any, res);
  return { status:res.status.mock.calls[0]?.[0], body:res.json.mock.calls[0]?.[0] };
}

// Exercise real handlers and bind parameters without a connection or a store call.
function transaction(answer: (sql:string,params:any[]) => unknown[] | undefined = () => undefined) {
  const release = jest.fn();
  const query = jest.fn(async (sql:string,params:any[] = []) => {
    const rows = answer(sql,params);
    if (rows) return {rows};
    if (sql.includes('SELECT 1 FROM users')) return { rows:[{}] };
    if (sql.includes('AS base')) return { rows:[{ base:paidEnd, legacy:null }] };
    return { rows:[] };
  });
  const pool = {connect: async () => ({query,release})} as unknown as Pool;
  mockConnect.mockResolvedValue({ query,release });
  return {pool,query,release,sql:() => query.mock.calls.map(c=>c[0]).join('\n')};
}

beforeEach(() => {
  jest.resetAllMocks();
  mockPermission.mockResolvedValue(actor);
});

test('rejects forged ids, unknown items, tips as rights, invalid duration and duplicate non-credit quantities', async () => {
  for (const id of ['0','123abc','9223372036854775808','-9223372036854775809','001']) {
    expect((await call({action:'grant',days:1,requestId},id)).status).toBe(400);
  }
  for (const days of [0, -1, 1.5, '30', 3651]) expect(() => parseAccountAction({action:'grant',days})).toThrow(AdminAuthError);
  for (const product of ['constructor','tips_199','new_item']) {
    expect(() => parseAccountAction({action:'grantProduct',product})).toThrow(AdminAuthError);
  }
  for (const item of Object.values(ONE_TIME_PRODUCTS).filter(p => p.grant.kind !== 'thanks')) {
    expect(parseAccountAction({action:'grantProduct',product:item.id})).toMatchObject({product:item.id,quantity:1});
  }
  expect((await call({action:'grantProduct',product:'gift_plus_1m',quantity:2,requestId})).status).toBe(400);
  expect((await call({action:'grant',days:1,requestId,note:'x'.repeat(301)})).status).toBe(400);
  expect(mockConnect).not.toHaveBeenCalled();
});

test('requires permitted role and rejects writes from Telegram and misuse of the old Premium endpoint', async () => {
  const body = {action:'grantProduct',product:'questions_3',requestId};
  mockPermission.mockResolvedValueOnce({ ...actor,role:'support' });
  expect((await call(body)).status).toBe(403);
  expect(mockPermission).toHaveBeenCalledWith(expect.anything(), 'users.edit');
  mockPermission.mockResolvedValueOnce({ ...actor,role:'content_manager' });
  expect((await call(undefined,owner,'GET')).status).toBe(403);
  expect((await call(body,owner,'POST',{},legacyPremium)).status).toBe(403);
  expect([409,503]).toContain((await call(body,owner,'POST',{'x-admin-source':'telegram'})).status);
  expect(mockConnect).not.toHaveBeenCalled();
});

test('real POST adds days after the paid period on the exact signed bigint id and records the reason atomically', async () => {
  const tx = transaction();
  expect(await call({action:'grant',days:5,requestId,note:'  Помощь с доступом  '})).toMatchObject({status:200,body:{ok:true}});
  expect(tx.query).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO premium_entitlements'),
    [owner,'2027-02-06T10:00:00.000Z',expect.stringContaining('"independent":true')]);
  const audit = tx.query.mock.calls.find(c=>c[0].includes('INSERT INTO admin_audit_log'))![1]!;
  expect(audit.slice(0,4)).toEqual([actor.userId,actor.role,'premium_granted',owner]);
  expect(JSON.parse(audit[5])).toMatchObject({requestId,note:'Помощь с доступом',days:5});
  expect(tx.sql()).not.toMatch(/UPDATE users|UPDATE store_purchases|INSERT INTO one_time_purchases/);
  expect(tx.sql()).toMatch(/FOR UPDATE[\s\S]*INSERT INTO premium_entitlements[\s\S]*INSERT INTO admin_audit_log[\s\S]*COMMIT$/);
});

test('a repeated request is not granted twice and audit failure rolls back the grant', async () => {
  const retry = transaction(sql=>sql.includes('SELECT 1 FROM admin_audit_log') ? [{}] : undefined);
  expect((await call({action:'grant',days:1,requestId})).body).toMatchObject({repeated:true});
  expect(retry.sql()).not.toContain('INSERT INTO');
  const failure = transaction(sql=>{ if (sql.includes('INSERT INTO admin_audit_log')) throw new Error('audit failed'); return undefined; });
  await expect(changeAccountAccess(failure.pool,actor,owner,{action:'grant',days:1},requestId)).rejects.toThrow('audit failed');
  expect(failure.sql()).toMatch(/ROLLBACK$/);
  expect(failure.release).toHaveBeenCalledTimes(1);
});

test('revoke only touches active admin gifts, preserves paid rights and refuses an account without a manual period', async () => {
  const tx = transaction(sql=>sql.includes('RETURNING ends_at') ? [{until:paidEnd,independent:'true'}] : undefined);
  expect((await call({action:'revoke',requestId})).status).toBe(200);
  expect(tx.sql()).toContain("source='admin_gift' AND status='active'");
  expect(tx.sql()).not.toMatch(/UPDATE users|UPDATE store_purchases|UPDATE one_time_purchases/);
  const none = transaction();
  expect((await call({action:'revoke',requestId})).status).toBe(409);
  expect(none.sql()).toMatch(/ROLLBACK$/);
});

test('credits add by pack size; undo cannot overwrite any later consumption or purchase', async () => {
  const grant = transaction(sql=>sql.includes('SELECT * FROM user_product_state') ? [{question_credits:5}]
    : sql.includes('RETURNING xmin') ? [{version:'13'}] : undefined);
  expect((await call({action:'grantProduct',product:'questions_3',quantity:2,requestId})).status).toBe(200);
  expect(grant.query).toHaveBeenCalledWith(expect.stringContaining('question_credits=question_credits+$2'),[owner,6]);
  const undo = transaction(sql=>sql.includes('SELECT before_json') ? [{
    before_json:{question_credits:5},after_json:{version:'13',product:'questions_3'},
  }] : undefined);
  expect((await call({action:'undoProduct',grantId:'51',requestId})).status).toBe(409);
  expect(undo.query).toHaveBeenCalledWith(expect.stringContaining('xmin::text=$2'),[owner,'13',5]);
  expect(undo.sql()).toMatch(/ROLLBACK$/);
});

test('with an old mirrored gift, only the matching profile date may be restored from independent rights', async () => {
  for (const mirrored of [false,true]) {
    const tx = transaction(sql => {
      if (sql.includes('AS base')) return [{base:paidEnd,legacy:paidEnd}];
      if (sql.includes('RETURNING ends_at')) return [{until:mirrored ? paidEnd : now,independent:null}];
      return undefined;
    });
    expect((await call({action:'revoke',requestId})).status).toBe(200);
    expect(tx.sql().includes('UPDATE users SET premium_until=')).toBe(mirrored);
    if (mirrored) {
      expect(tx.sql()).toContain("COALESCE(metadata->>'legacyKind','gift')<>'paid'");
      expect(tx.sql()).toContain('WHERE id=$1 AND premium_until=$2');
    }
    expect(tx.sql()).not.toContain('SET premium_until=NULL');
  }
});

test('an unchanged manual grant can be undone for its owner only, preserving the previous balance', async () => {
  const tx = transaction(sql => {
    if (sql.includes('SELECT before_json')) return [{before_json:{question_credits:11},after_json:{version:'28',product:'questions_10'}}];
    if (sql.includes('UPDATE user_product_state')) return [{user_id:owner}];
    return undefined;
  });
  expect((await call({action:'undoProduct',grantId:'57',requestId})).status).toBe(200);
  expect(tx.query).toHaveBeenCalledWith(expect.stringContaining('entity_id=$2'),['57',owner]);
  expect(tx.query).toHaveBeenCalledWith(expect.stringContaining('question_credits=$3'),[owner,'28',11]);
  expect(tx.sql()).not.toMatch(/UPDATE one_time_purchases|DELETE FROM/);
});

test.each(['reissueGift','cancelGift'])('%s keeps a trace of an unused manual code, without logging its secret', async action => {
  const tx = transaction(sql=>sql.includes('RETURNING days,months') ? [{days:30,months:1}] : undefined);
  const giftId = 'cce0d98a-9277-493e-ae93-48549596aa33';
  const result = await call({action,requestId,giftId,tail:'ABCD'});
  expect(result.status).toBe(200);
  const params = tx.query.mock.calls.find(c=>c[0].includes('RETURNING days,months'))![1]!;
  expect(params.slice(0,3)).toEqual([owner,'admin-gift:'+giftId,'ABCD']);
  const audit = tx.query.mock.calls.find(c=>c[0].includes('INSERT INTO admin_audit_log'))![1]!;
  expect(JSON.parse(audit[4]).tail).toBe('ABCD');
  if (action === 'reissueGift') {
    expect(result.body.code).toBe(params[3]);
    expect(audit[5]).not.toContain(result.body.code);
  } else expect(result.body.code).toBeUndefined();
});

test('gift creation uses the existing code format and audit only keeps the suffix; used and paid gifts cannot be changed', async () => {
  const tx = transaction();
  const response = await call({action:'grantProduct',product:'gift_plus_3m',requestId});
  expect(response.body?.code).toMatch(/^NEBO-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  expect(tx.query).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO plus_gift_codes'),
    [response.body.code,90,3,owner,'admin-gift:'+requestId]);
  const audit = tx.query.mock.calls.find(c=>c[0].includes('INSERT INTO admin_audit_log'))![1]![5];
  expect(audit).not.toContain(response.body.code);
  expect(JSON.parse(audit).tail).toBe(response.body.code.slice(-4));
  for (const action of ['cancelGift','reissueGift']) {
    const blocked = transaction();
    expect((await call({action,requestId,giftId:requestId,tail:'ABCD'})).status).toBe(409);
    expect(blocked.sql()).toMatch(/buyer_user_id=\$1.*invoice_id=\$2.*redeemed_by IS NULL AND redeemed_at IS NULL/);
    expect(blocked.sql()).toContain('NOT EXISTS (SELECT 1 FROM one_time_purchases');
    expect(blocked.sql()).toMatch(/ROLLBACK$/);
  }
});

test('GET separates test periods, does not invent an amount for Google Play and hides the audit note from support', async () => {
  mockQuery.mockImplementation(async (sql:string,params:unknown[]) => {
    expect(params).toEqual([owner]);
    if (sql.includes('FROM users u')) return {rows:[{id:owner,now,premium_until:null,store:true,products:true,stars:false,yoo:false}]};
    if (sql.includes('FROM premium_entitlements')) return {rows:[
      {source:'google_play',active:true,until:paidEnd,sandbox:false},
      {source:'rustore',active:true,until:'2028-01-01T00:00:00Z',sandbox:true},
    ]};
    if (sql.includes('FROM store_purchases')) return {rows:[{provider:'google_play',amount:null,status:'paid',at:now}]};
    return {rows:[]};
  });
  mockPermission.mockResolvedValueOnce({...actor,role:'support'});
  const response = await call(undefined,owner,'GET');
  expect(response.status).toBe(200);
  expect(response.body).toMatchObject({id:owner,manual:false,until:paidEnd,orders:[{provider:'google_play',amount:null}]});
  expect(mockQuery.mock.calls.map(c=>c[0]).join(' ')).not.toMatch(/after_json->>'note'|other.name|purchaseTokenHash/);
  const admin = await readAccountAccess({query:mockQuery} as unknown as Pool,owner,true);
  expect(admin.until).toBe(paidEnd);
  expect(mockQuery.mock.calls.some(c=>c[0].includes("after_json->>'note'"))).toBe(true);
});
