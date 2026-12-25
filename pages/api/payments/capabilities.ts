import type { NextApiRequest, NextApiResponse } from 'next';
import {
  isGooglePlayBillingEnabled,
  isRuStorePaymentsEnabled,
} from '../../../lib/distributionChannel';
import { isGooglePlayBillingConfigured } from '../../../lib/googlePlayBilling';
import {
  isYooKassaConfigured,
  isYooKassaCredentialsConfigured,
  isYooKassaFeatureEnabled,
} from '../../../lib/yookassaPayments';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const gpConfigured = isGooglePlayBillingConfigured();
  const gpEnabled = isGooglePlayBillingEnabled() && gpConfigured;
  const ykFlagEnabled = isYooKassaFeatureEnabled();
  const ykCredentialsReady = isYooKassaCredentialsConfigured();
  const ykReady = isYooKassaConfigured();
  const rustoreReady = isRuStorePaymentsEnabled();

  return res.status(200).json({
    googlePlayBilling: gpEnabled,
    yookassa: ykReady,
    rustore: rustoreReady,
    rails: {
      googlePlayBilling: {
        enabled: gpEnabled,
        configured: gpConfigured,
      },
      yookassa: {
        enabled: ykReady,
        flagEnabled: ykFlagEnabled,
        configured: ykCredentialsReady,
      },
      rustore: {
        enabled: rustoreReady,
      },
    },
  });
}
