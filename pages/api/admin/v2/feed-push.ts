import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError, handleAdminError } from '../../../../lib/adminAuth';
import { requireAdminPermission } from '../../../../lib/admin/rbac';
import { recordAdminAction } from '../../../../lib/admin/audit';
import { createAppPushMessage, validateAppPushDraft } from '../../../../lib/appPush';
import { recordFeedPostPushSent } from '../../../../lib/neboFeedAdmin';

/** Отправка пуш-уведомления по выбранной новости из ленты NEBO в Android-приложение. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
    const ctx = await requireAdminPermission(req, 'push.send');
    const raw = req.body || {};
    const postId = String(raw.postId || '').trim();
    if (!postId || postId.length > 120) {
      throw new AdminAuthError(400, 'BAD_POST_ID', 'Укажи ID новости');
    }

    const normalized = raw.audience === 'me'
      ? { ...raw, audience: 'user', target: ctx.userId }
      : raw;
    const draft = validateAppPushDraft({
      title: normalized.title,
      body: normalized.body,
      route: normalized.route || 'today',
      audience: normalized.audience || 'all',
      target: normalized.target,
      sendAt: normalized.sendAt || null,
      ttlHours: normalized.ttlHours ?? 48,
    });
    if (typeof draft === 'string') {
      throw new AdminAuthError(400, 'BAD_PUSH', draft);
    }

    const appPushId = await createAppPushMessage(draft, ctx.userId);
    await recordFeedPostPushSent({
      postId,
      appPushId,
      audience: raw.audience === 'me' ? 'me' : draft.audience,
      title: draft.title,
      body: draft.body,
      sentBy: ctx.userId,
    }).catch(() => undefined);

    await recordAdminAction({
      req,
      actor: ctx,
      action: draft.audience === 'all' ? 'campaign_created' : 'push_sent',
      entityType: 'nebo_feed_push',
      entityId: `${postId}:app_push:${appPushId}`,
      after: {
        postId,
        appPushId,
        title: draft.title,
        route: draft.route,
        audience: draft.audience,
        target: draft.target,
        sendAt: draft.sendAt.toISOString(),
      },
    }).catch(() => undefined);

    return res.status(200).json({ ok: true, id: appPushId });
  } catch (error) {
    return handleAdminError(res, error);
  }
}
