import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError, handleAdminError } from '../../../../lib/adminAuth';
import { requireAdminPermission } from '../../../../lib/admin/rbac';
import { recordAdminAction } from '../../../../lib/admin/audit';
import {
  deleteAdminFeedComment,
  deleteAdminFeedPost,
  getAdminFeedDayView,
  saveAdminFeedPost,
} from '../../../../lib/neboFeedAdmin';

export const config = {
  api: {
    bodyParser: { sizeLimit: '4mb' },
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      await requireAdminPermission(req, 'content.view');
      const rawDate = Array.isArray(req.query.date) ? req.query.date[0] : req.query.date;
      const mskToday = new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);
      const dateKey = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : mskToday;
      const view = await getAdminFeedDayView(dateKey);
      return res.status(200).json(view);
    }

    if (req.method === 'POST') {
      const ctx = await requireAdminPermission(req, 'content.edit');
      const body = req.body || {};
      const title = String(body.title || '').trim();
      const text = String(body.body || '').trim();
      if (!title && !body.hidden) {
        throw new AdminAuthError(400, 'BAD_TITLE', 'Укажи заголовок поста');
      }
      if (!text && !body.hidden) {
        throw new AdminAuthError(400, 'BAD_BODY', 'Укажи текст поста');
      }
      const saved = await saveAdminFeedPost({
        postId: body.postId || null,
        overridesId: body.overridesId || null,
        dateKey: String(body.dateKey || ''),
        timeMsk: String(body.timeMsk || '12:00'),
        category: String(body.category || 'Редакция'),
        title: title || 'Скрытый пост',
        body: text || '-',
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl : null,
        hidden: Boolean(body.hidden),
        pushHighlight: Boolean(body.pushHighlight),
        pushTitle: typeof body.pushTitle === 'string' ? body.pushTitle : null,
        pushBody: typeof body.pushBody === 'string' ? body.pushBody : null,
      });
      await recordAdminAction({
        req,
        actor: ctx,
        action: body.hidden ? 'content_reverted' : 'content_published',
        entityType: 'nebo_feed',
        entityId: saved.id,
      }).catch(() => undefined);
      return res.status(200).json({ ok: true, post: saved });
    }

    if (req.method === 'DELETE') {
      const ctx = await requireAdminPermission(req, 'content.edit');
      const commentIdRaw = Array.isArray(req.query.commentId) ? req.query.commentId[0] : req.query.commentId;
      if (commentIdRaw) {
        const cid = Number(commentIdRaw);
        if (!Number.isInteger(cid) || cid <= 0) throw new AdminAuthError(400, 'BAD_COMMENT_ID', 'Неверный ID комментария');
        await deleteAdminFeedComment(cid);
        await recordAdminAction({ req, actor: ctx, action: 'content_reverted', entityType: 'nebo_feed_comment', entityId: String(cid) }).catch(() => undefined);
        return res.status(200).json({ ok: true });
      }
      const postId = String(Array.isArray(req.query.postId) ? req.query.postId[0] : (req.query.postId || '')).trim();
      if (!postId) throw new AdminAuthError(400, 'BAD_POST_ID', 'Укажи postId');
      await deleteAdminFeedPost(postId);
      await recordAdminAction({ req, actor: ctx, action: 'content_reverted', entityType: 'nebo_feed', entityId: postId }).catch(() => undefined);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  } catch (err) {
    return handleAdminError(res, err);
  }
}
