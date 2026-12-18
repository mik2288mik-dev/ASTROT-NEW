import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser, type AppUserContext } from '../../../lib/auth/appAuth';
import { toPublicAppProfile } from '../../../lib/auth/profile';
import { db, getPool } from '../../../lib/db';
import { isNeboOpsEnabled, wakeNeboOpsDelivery } from '../../../lib/neboOps';
import { natalChartV2Repository } from '../../../lib/natalChartV2Repository';
import { savedPrimaryNatalMatchesProfile } from '../../../lib/onboardingRecovery';
import { birthProfileRepository } from '../../../lib/birthProfileRepository';
import { handleAdminError } from '../../../lib/adminAuth';
import { getPremiumEntitlementState, publicPremiumEntitlementSnapshot } from '../../../lib/contentArchitecture';
import { queuePersonalForecastPrewarmForUser } from '../../../lib/personalForecastPrewarm';
import {
  CURRENT_LEGAL_DOCUMENT_VERSIONS,
  getLegalDocumentStatusesForUser,
} from '../../../lib/legalAcknowledgement';

// Installed RuStore builds load the profile on launch without posting /users/session.
// Parallel profile reads share a key based on the previous visit, even across processes.
async function notifyNativeOpen(auth: AppUserContext): Promise<void> {
  if (auth.provider !== 'native' || !auth.sessionId || !isNeboOpsEnabled()) return;
  try {
    const result = await getPool().query(
      `INSERT INTO nebo_ops_outbox (event_key, event_type, user_id, payload_json)
       SELECT 'profile-open:' || s.user_id || ':' || COALESCE(prev.id, 0), 'activity', s.user_id,
              jsonb_strip_nulls(jsonb_build_object(
                'eventType', 'app_open', 'runtime', 'native',
                'distributionChannel', login.payload_json->>'distributionChannel',
                'appVersion', COALESCE(recent.version, login.payload_json->>'appVersion'),
                'versionCode', COALESCE(recent.build, CASE
                  WHEN recent.version IS NULL OR recent.version = login.payload_json->>'appVersion'
                  THEN login.payload_json->'versionCode' END),
                'deviceManufacturer', login.payload_json->>'deviceManufacturer',
                'deviceModel', login.payload_json->>'deviceModel',
                'osName', login.payload_json->>'osName'))
       FROM app_sessions s
       LEFT JOIN nebo_ops_outbox login ON login.event_key = 'auth:' || s.session_id
         AND login.user_id = s.user_id AND login.event_type = 'login'
       -- A saved session can outlive an APK update. Only reuse a build for the same version.
       LEFT JOIN LATERAL (
         SELECT e.payload_json->>'app_version' AS version, e.payload_json->'version_code' AS build
         FROM user_app_events e
         WHERE e.user_id = s.user_id AND e.payload_json->>'runtime' = 'native'
           AND COALESCE(e.payload_json->>'channel', e.payload_json->>'distribution_channel', 'rustore') = 'rustore'
           AND e.payload_json->>'app_version' ~ '^[0-9][0-9A-Za-z.+-]{0,31}$'
           AND (login.payload_json->>'appVersion' IS NULL OR e.occurred_at > (login.occurred_at AT TIME ZONE 'UTC'))
         ORDER BY e.occurred_at DESC, e.id DESC LIMIT 1
       ) recent ON TRUE
       LEFT JOIN LATERAL (
         SELECT id, occurred_at FROM nebo_ops_outbox
         WHERE user_id = s.user_id
           AND (event_type = 'login' OR (event_type = 'activity' AND payload_json->>'eventType' IN ('app_open', 'app_opened')))
           AND last_error_code IS DISTINCT FROM 'DUPLICATE_VISIT'
         ORDER BY occurred_at DESC, id DESC LIMIT 1
       ) prev ON TRUE
       WHERE s.user_id = $1 AND s.session_id = $2 AND s.session_kind = 'native' AND s.revoked_at IS NULL
         AND (login.payload_json->>'distributionChannel' IS NULL OR login.payload_json->>'distributionChannel' = 'rustore')
         AND (prev.id IS NULL OR prev.occurred_at <= NOW() - INTERVAL '30 minutes')
       ON CONFLICT (event_key) DO NOTHING`,
      [auth.userId, auth.sessionId],
    );
    if (result.rowCount) wakeNeboOpsDelivery();
  } catch {
    console.warn('[nebo-ops] native profile open could not be queued');
  }
}

export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('Vary','Authorization, Cookie');
  if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
  try{
    const auth=await requireAppUser(req,{allowGuest:true});
    const user=await db.users.get(auth.userId,{hydratePrimaryChart:false});
    if(!user)return res.status(404).json({error:'User not found'});
    if((user as {is_blocked?:boolean}).is_blocked)return res.status(403).json({error:'ACCOUNT_BLOCKED',code:'ACCOUNT_BLOCKED',message:'Аккаунт заблокирован.'});
    // Recover existing accounts stuck in old APK onboarding: the canonical chart
    // was saved, but the client awaited an AI reading before setting is_setup.
    let setupRecovered = false;
    if(user.is_setup !== true && user.birth_date && user.birth_place) {
      try {
        const chart = await natalChartV2Repository.getPrimary(auth.userId);
        if(savedPrimaryNatalMatchesProfile(user, chart)) {
          const saved = await db.users.updateExisting(auth.userId, {is_setup:true});
          setupRecovered = saved?.is_setup === true;
        }
      } catch(error) {
        console.warn('[API/users/me] saved-chart onboarding recovery failed',
          error instanceof Error ? error.message : String(error));
      }
    }
    const [birthSettings,premiumEntitlement,legalDocuments]=await Promise.all([
      birthProfileRepository.get(auth.userId),
      getPremiumEntitlementState(auth.userId),
      getLegalDocumentStatusesForUser(auth.userId),
    ]);
    const profile=toPublicAppProfile({...user,...birthSettings,is_setup:user.is_setup === true || setupRecovered},auth);
    const publicEntitlement=publicPremiumEntitlementSnapshot(premiumEntitlement);
    try {
      queuePersonalForecastPrewarmForUser({
        userId:auth.userId,
        accessTier:premiumEntitlement.isPremium?'premium':'free',reason:'app_open',
      });
    } catch (error) {
      console.warn('[API/users/me] forecast prewarm trigger failed',error);
    }
    void notifyNativeOpen(auth);
    return res.status(200).json({
      ...profile,
      isPremium:publicEntitlement.isPremium,
      premiumUntil:publicEntitlement.endsAt,
      premiumEntitlement:publicEntitlement,
      legalAcknowledgements:{
        requiredVersions:CURRENT_LEGAL_DOCUMENT_VERSIONS,
        documents:legalDocuments,
      },
    });
  }catch(error){return handleAdminError(res,error);}
}
