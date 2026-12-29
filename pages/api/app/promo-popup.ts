import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../lib/auth/appAuth';
import { APP_PROMO_POPUP_FLAG, readAppPromoPopup } from '../../../lib/appPromoPopup';
import { getFlag } from '../../../lib/admin/featureFlags';

/** Public app endpoint for the standalone promotional popup poster configured in Admin. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  try {
    await requireAppUser(req, { allowGuest: true });
    const value = await getFlag<unknown>(APP_PROMO_POPUP_FLAG, null);
    return res.status(200).json({ popup: readAppPromoPopup(value) });
  } catch {
    // Unauthenticated cold starts should not emit noisy 401 errors before login.
    return res.status(200).json({ popup: null });
  }
}
