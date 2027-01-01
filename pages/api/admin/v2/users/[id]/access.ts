import type { NextApiRequest, NextApiResponse } from 'next';
import { randomUUID } from 'crypto';
import { AdminAuthError, handleAdminError } from '../../../../../../lib/adminAuth';
import { requireAdminPermission, roleHasPermission } from '../../../../../../lib/admin/rbac';
import { withAdminSource } from '../../../../../../lib/admin/dataSource';
import { auditRequestInfo } from '../../../../../../lib/admin/audit';
import { readAccountAccess } from '../../../../../../lib/admin/accountAccess';
import { changeAccountAccess, parseAccountAction } from '../../../../../../lib/admin/accountGrants';
import { getPool } from '../../../../../../lib/db';

async function access(req: NextApiRequest, res: NextApiResponse, premiumOnly: boolean) {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const isRead = req.method === 'GET' && !premiumOnly;
    if (!isRead && req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
    const ctx = await requireAdminPermission(req, isRead ? 'users.view' : 'users.edit');
    if (!roleHasPermission(ctx.role, 'billing.view')) {
      throw new AdminAuthError(403, 'PERMISSION_DENIED', 'Нет доступа к покупкам.');
    }
    const id = req.query.id;
    if (typeof id !== 'string' || !/^-?[1-9]\d{0,18}$/.test(id) ||
        BigInt(id) < BigInt('-9223372036854775808') || BigInt(id) > BigInt('9223372036854775807')) {
      throw new AdminAuthError(400, 'USER_ID_REQUIRED', 'Проверь ID аккаунта.');
    }
    if (isRead) return res.status(200).json(await readAccountAccess(getPool(),id,roleHasPermission(ctx.role,'audit.view')));
    const input = req.body;
    const cmd = parseAccountAction(premiumOnly && input?.action === 'grant' ? { ...input, days: input.days ?? 30 } : input);
    if (cmd.action !== 'grant' && cmd.action !== 'revoke' && (premiumOnly || !roleHasPermission(ctx.role,'promo.manage'))) {
      throw new AdminAuthError(403,'PERMISSION_DENIED','Нет права выдавать товары и подарочные коды.');
    }
    const requestId = input.requestId ?? (premiumOnly ? randomUUID() : null);
    if (typeof requestId !== 'string') throw new AdminAuthError(400,'INVALID_REQUEST_ID','Обнови карточку.');
    const result = await changeAccountAccess(getPool(), ctx, id, cmd, requestId, input.note, auditRequestInfo(req));
    if (premiumOnly) {
      const current = await readAccountAccess(getPool(),id);
      return res.status(200).json({user:{id,isPremium:!!current.until,premiumUntil:current.until}});
    }
    return res.status(200).json(result);
  } catch (error) {
    return handleAdminError(res, error);
  }
}

export const legacyPremium = withAdminSource((req,res) => access(req,res,true));
export default withAdminSource((req,res) => access(req,res,false));
