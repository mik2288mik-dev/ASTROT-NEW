import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { AppPromoPopup } from '../AppPromoPopup';
import { AndroidUpdatePrompt } from '../AndroidUpdatePrompt';
import { NeboFeedSheet } from '../nebo/NeboFeedBlock';
import TarotFreeTable, { type TarotFreeTableUserContext } from './TarotFreeTable';
import WinterAtmosphere, { isWinterSeason } from './WinterAtmosphere';
import { DEMO_PROMO_POPUP, type AppPromoPopup as AppPromoPopupData } from '../../lib/appPromoPopup';
import { forecastCoverObjectPosition, pickForecastCover } from '../../lib/forecastCovers';
import { loadAppPromoPopup, markAppPromoPopupSeen, shouldShowAppPromoPopup } from '../../services/appPromoPopupService';
import { feedCommunity, getUnreadFeedCount, loadNeboFeed, markFeedSeen, type NeboFeedPost } from '../../services/neboFeedService';
import Component from '../../lib/canvasApp/canvasLogic';
import { CANVAS_CSS, CANVAS_FONTS } from '../../lib/canvasApp/canvasStyles';
import { createCanvasAccessJourney, createdDuringSignIn, purchaseReturnState } from '../../lib/canvasApp/accessJourney';
import { buildCanvasChapters, buildCanvasDayCard, buildCanvasDayRune, buildCanvasMood, buildCanvasOracle, buildCanvasPeriod, buildCanvasPeople, buildCanvasYear, buildCanvasPurchases, buildCanvasRealData, buildCanvasToday, canvasDateLine, canvasSignKey, isCanvasChart, type CanvasRealData } from '../../lib/canvasApp/realData';
import { calculateExtendedSynastry, getCachedDailySignHoroscope, getCachedWeeklySignHoroscope, getCompatibilityPreview, type CompatibilityPreviewPerson } from '../../services/astrologyService';
import { apiFetch, apiUrl, clearAppSessionAndLocalData, hasNativeAppSession } from '../../services/apiClient';
import { drawPoster, POSTER_STYLES, savePoster, type PosterStyle } from '../../lib/canvasApp/poster';
import { isCanonicalNatalChart } from '../../lib/natalCalculationProof';
import { getSelfChart } from '../../lib/chartAccessPolicy';
import type { NatalChartDataV2 } from '../../lib/natalChartV2Types';
import { RELATIONSHIP_CONTEXT_OPTIONS } from '../../lib/synastry/relationshipContext';
import type { CompatibilityPreview } from '../../lib/synastry/compatibilityPreview';
import type { RelationshipContext } from '../../lib/synastry/relationshipContext';
import { clearPersonalForecastSessionCache, loadPersonalForecast } from '../../services/personalForecastService';
import { getPersonalForecastPeriodKey } from '../../lib/personalForecastContract';
import type { NatalUnifiedReading } from '../../lib/natalReading/unifiedReading';
import { clearNatalUnifiedReadingCache, ensureNatalUnifiedReading } from '../../services/natalUnifiedReadingService';
import type { NatalChartData, UserProfile } from '../../types';
import { clearLocalNatalChart, readLocalNatalChartCache } from '../../lib/localNatalChartCache';
import { createChart, deleteChart, deleteCurrentAccount, getCharts, getProfile, logoutCurrentAccount, saveDisplayName, type ChartListItem } from '../../services/storageService';
import { clearQueuedUserAppEvents } from '../../services/sessionService';
import { addFriend, friendErrorText, inviteLink, loadFriends, loadMessages, postMessage, type FriendMessage, type FriendsState } from '../../services/friendsService';
import { getAmbientState, pauseAmbient, playSoundscape, resumeAmbient, setAmbientTimer, stopAmbient, subscribeAmbient } from '../../services/ambientPlayer';
import { tracksOfGroup, type SoundGroup } from '../../lib/soundscapes/library';
import { getCompatScore, sunSignFromDate } from '../../lib/synastry/compatScore';
import { buyOneTimeProduct, canBuyOneTimeProducts, redeemPlusCode, refreshPurchases, resumePendingPurchases, setCachedPurchasesSnapshot, spendSpreadCredit, type OneTimePurchaseResult } from '../../services/oneTimePurchaseService';
import {
  extractRuStoreSubscriptionPricing,
  formatRuStoreMinorPrice,
  loadRuStoreOneTimeProducts,
  loadRuStoreProducts,
  openRuStoreSubscriptionManagement,
  requestRuStorePayment,
  restoreRuStorePurchases,
} from '../../services/rustorePayService';
import {
  buyGooglePlayOneTimeProduct,
  loadGooglePlayOneTimeProducts,
  loadGooglePlaySubscriptionProducts,
  openGooglePlaySubscriptionManagement,
  requestGooglePlayPayment,
  restoreGooglePlayPurchases,
} from '../../services/googlePlayBillingService';
import {
  canUseYooKassaPayment,
  createYooKassaCheckout,
  pollYooKassaPaymentStatus,
  readPendingYooKassaPayment,
} from '../../services/yookassaPaymentService';
import { canUseRuStorePay, resolveDistributionChannel } from '../../lib/distributionChannel';
import { GOOGLE_PLAY_ONE_TIME_PRODUCTS, GOOGLE_PLAY_SUBSCRIPTION_PLANS } from '../../lib/googlePlayCatalog';
import { paymentFailureCopy } from '../../lib/paymentFailureCopy';
import { requestStoreReviewNow } from '../../services/rustoreReview';
import { useAndroidUpdateGate } from '../../services/useAndroidUpdateGate';
import { useAppTelemetry, useTelemetrySection } from '../../services/useAppTelemetry';
import { captureAppTrace } from '../../services/appTelemetryClient';
import { canvasCheckoutEvent, canvasTraceView, type CanvasTraceSnapshot, type CanvasTraceView } from '../../lib/canvasApp/telemetry';
import { TOP_LEVEL_REDUNDANT_DETAILS } from '../../lib/admin/telemetryCopy';
import { clearOracleCreditOperation, readOracleCreditOperation, startOracleCreditOperation, type OracleCreditKind } from '../../services/oracleCreditOperation';
import { reportClientError } from '../../services/clientErrorReport';
import { buildCalculationProof } from '../../lib/natalCalculationProof';
import { hasEsoAccess, ONE_TIME_PRODUCTS } from '../../lib/oneTimeProducts';
import { askNatalQuestion, loadNatalQuestionSnapshot } from '../../services/natalQuestionService';
import type { NatalQuestionSnapshot } from '../../lib/natalReading/natalQuestion';
import {
  offerNativeNotificationsOnce,
  openNativeNotificationSettings,
  openNativeBackgroundSettings,
  sendNativeTestNotification,
  notifyNativeResultReady,
  getNativeNotificationSettings,
  saveNativeNotificationSettings,
  clearNativeNotifications,
  consumeNativeNotificationTap,
  listenNativeNotificationTap,
  nativeNotificationsAvailable,
  setNativeNotificationContext,
  setNativeNotificationForeground,
} from '../../services/nativeNotifications';
import { explainMapSelection } from '../NatalReading/mapExplanation';
import { SIGN_NOMINATIVE_RU } from '../../lib/natalMoments';
import { attachTranslatorRoot, getUiLanguage, initUiLanguage, setUiLanguage, subscribeUiLanguage, t as trI18n } from '../../lib/i18n';
import { getAuthSessionMode, hasTelegramMiniAppContext, requiresExplicitAuthentication, resetAuthSessionMode, setAuthSessionMode } from '../../services/authSessionIntent';
import { authenticateWithProvider, canUseGooglePlaySignIn, getAccountAuthCapabilities, getInstalledPlayRegionMode, clearNativeProviderCredentialState, completePasswordReset, loginWithEmailPassword, registerEmailPassword, requestPasswordReset, verifyEmailPasswordRegistration } from '../../services/accountAuthService';
import type { NativeIdentityProvider } from '../../services/nativeIdentityAuthBridge';
import { completeEntry, createBirthCitySearch, readableEntryError, type BirthCity } from '../../services/canvasAccess';
import { meetsMinimumPasswordLength } from '../../lib/auth/passwordPolicy';
import { STORE_RELEASE_CONFIG } from '../../lib/storeReleaseConfig';
import { readableAuthError } from '../../views/AuthGate';
import { startGuestAccount } from '../../services/storageService';
import { parseBirthDate } from '../../lib/numerology';
import { getMoscowIsoWeekKey, getMoscowTodayKey } from '../../lib/date-utils';
import { buildLunarDays, phaseName, SIGNS_IN } from '../../lib/lunarCalendar';
import type { OneTimeProductId } from '../../lib/oneTimeProducts';
import { canvasCheckoutSelection } from '../../lib/canvasApp/checkoutSelection';
import { canvasAvatar, forgetAvatar } from '../../lib/avatar';

type CanvasInstance = {
  avatarUpload?: symbol | null;
  state: {
    popup?: unknown;
    screen?: string;
    account?: string;
    h28LightboxImg?: string;
    pairB?: string;
    astroAvatarViewerOpen?: boolean;
    astroProfileOpen?: boolean;
    coach?: number;
    navHub?: string | null;
    period?: string;
    googleSignInAvailable?: boolean;
    googleSignInBusy?: boolean;
    playInternationalAuth?: boolean;
    storeChannel?: string;
    storePrices?: Record<string, string>;
  };
  setState: (patch: Record<string, unknown>) => void;
  lastVals?: { bar?: { back?: boolean }; back?: () => void; pop?: { close?: () => void } };
  paid: () => void;
  isOracleDrawSelection: (kind: OracleCreditKind) => boolean;
  beginPurchasedOracle: (kind: OracleCreditKind) => void;
  toast: (text: string) => void;
};
const CanvasRoot = Component as unknown as React.ComponentType<Record<string, unknown> & { ref?: React.Ref<CanvasInstance> }>;

class CanvasErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: string | null }> {
  state: { error: string | null } = { error: null };
  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error.message : String(error || 'Ошибка экрана') };
  }
  componentDidCatch(error: unknown) {
    reportClientError('canvas_render_crash', error instanceof Error ? error : new Error(String(error)));
  }
  render() {
    if (!this.state.error) return this.props.children;
    const lang = getUiLanguage();
    const title = lang === 'en' ? 'Could not open this screen' : lang === 'es' ? 'No se pudo abrir esta pantalla' : 'Не удалось открыть экран';
    const desc = lang === 'en' ? 'Try reloading - your data and purchases are safe.' : lang === 'es' ? 'Intenta recargar - tus datos y compras están a salvo.' : 'Попробуй обновить - твои данные и покупки в безопасности.';
    const btnLabel = lang === 'en' ? 'Reload' : lang === 'es' ? 'Recargar' : 'Обновить';
    return (
      <div style={{ width: '100%', minHeight: '100vh', padding: '48px 24px', background: '#FFFFFF', color: '#0B0D12', fontFamily: 'Onest, sans-serif', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>{title}</h2>
        <p style={{ margin: 0, fontSize: '14px', color: '#5C6170', lineHeight: 1.45 }}>{desc}</p>
        <p style={{ margin: 0, fontSize: '12px', color: '#9AA0AE', wordBreak: 'break-word' }}>{this.state.error}</p>
        <button type="button" onClick={() => window.location.reload()} style={{ height: '48px', border: 0, borderRadius: '16px', background: '#0B0D12', color: '#FFFFFF', fontSize: '15px', fontWeight: 700, cursor: 'pointer' }}>
          {btnLabel}
        </button>
      </div>
    );
  }
}

/** App-wide touches: no tap flash, no text selection, moving stars on the night buttons, silky-smooth mobile scrolling & 160ms tap feedback. */
const APP_CSS = `
:host{--nb-top-safe:max(env(safe-area-inset-top,0px),38px);--nb-bot-safe:max(env(safe-area-inset-bottom,0px),18px);}
.nbs,.h28-scroll,.nebo-chat-log{overflow-x:hidden!important;overscroll-behavior-x:none;overscroll-behavior-y:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;}
.nbs,.nb-astro-log,.nebo-chat-log{contain:layout style;}
.h28-post{content-visibility:auto;contain-intrinsic-size:auto 380px;}
.nb-astro-foot{transform:translateZ(0);}
.nbs[data-screen="profile"] ~ [data-social-bar] .nebo-top-title{left:50%!important;right:auto!important;transform:translateX(-50%)!important;top:calc(var(--nb-top-safe) + 6px)!important;min-height:40px;padding:0 20px;white-space:nowrap;line-height:1;pointer-events:none;border:1px solid rgba(255,255,255,.92);border-radius:999px;background:rgba(255,255,255,.88);box-shadow:0 4px 16px rgba(15,20,42,.12),inset 0 1px 0 rgba(255,255,255,.95);backdrop-filter:blur(16px) saturate(155%);-webkit-backdrop-filter:blur(16px) saturate(155%);}
.nbs[data-screen="profile"][data-dark="true"] ~ [data-social-bar] .nebo-top-title{background:rgba(34,36,46,.88);border-color:rgba(255,255,255,.18);box-shadow:0 5px 16px rgba(0,0,0,.32);}
.nbs[data-screen="moon"] ~ [data-social-bar],.nbs[data-screen="gardenBook"] ~ [data-social-bar]{background:linear-gradient(180deg,rgba(255,255,255,.99) 0%,rgba(255,255,255,.94) 78%,rgba(255,255,255,0) 100%)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;}
.nbs[data-screen="moon"][data-dark="true"] ~ [data-social-bar],.nbs[data-screen="gardenBook"][data-dark="true"] ~ [data-social-bar]{background:linear-gradient(180deg,rgba(10,11,16,.99) 0%,rgba(10,11,16,.94) 78%,rgba(10,11,16,0) 100%)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;}
/* Astrologer NEBO chat: WhatsApp-style full-height thread with bottom-pinned composer. */
.nbs[data-screen="askAnswer"]{overflow:hidden!important;}
.nbs[data-screen="askAnswer"]>.nebo-app-view{height:100%;padding-bottom:0!important;display:flex;flex-direction:column;box-sizing:border-box;}
.nb-astro-wrap{flex:1 1 auto;min-height:0;height:calc(100% - var(--nebo-keyboard-overlap,0px));display:flex;flex-direction:column;padding:0!important;gap:0!important;overflow:hidden;box-sizing:border-box;}
.nb-astro-head{flex:none;display:flex;flex-direction:column;gap:8px;padding:4px 14px 8px;}
.nb-astro-log{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;display:flex;flex-direction:column;gap:12px;padding:4px 14px 16px;scrollbar-width:none;}
.nb-astro-log::-webkit-scrollbar{display:none;}
.nb-astro-msgs{display:flex;flex-direction:column;gap:12px;}
.nb-astro-foot{flex:none;display:flex;flex-direction:column;gap:8px;padding:8px 14px max(12px,var(--nb-bot-safe,18px));border-top:1px solid rgba(11,13,18,.07);background:rgba(255,255,255,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);}
.nb-astro-wrap[data-dark="true"] .nb-astro-ctx{background:rgba(91,149,255,.14);color:#C9D4F5;}
.nb-astro-wrap[data-dark="true"] .nb-astro-foot{border-top-color:rgba(255,255,255,.08);background:rgba(10,11,16,.94);}
.nb-astro-wrap[data-dark="true"] .nb-astro-sp-btn{border-color:rgba(91,149,255,.32);background:rgba(91,149,255,.14);color:#A8C5FF;}
.nb-astro-wrap[data-dark="true"] .nb-astro-bar{border-color:rgba(255,255,255,.12);background:#16181F;box-shadow:0 8px 22px -14px rgba(0,0,0,.6);}
.nb-astro-wrap[data-dark="true"] .nb-astro-in{color:#F4F5F8;}
.nb-astro-wrap[data-dark="true"] .nb-astro-in::placeholder{color:rgba(235,235,245,.42);}
.nb-chapter-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid rgba(11,13,18,.08);}
.nb-chapter-nav-btn{display:flex;flex-direction:column;gap:3px;min-width:0;padding:12px 14px;border-radius:18px;font:inherit;text-align:left;cursor:pointer;}
.nb-chapter-nav-btn[data-dir="next"]{text-align:right;align-items:flex-end;grid-column:2;}
.nb-chapter-nav-btn[data-dir="prev"]{grid-column:1;}
/* The draw and the result have different layout constraints. Keep scrolling off the 3D card. */
.nb-day-card[data-layout="fan"] .nb-day-card-stage{position:absolute!important;left:50%;top:50%;height:330px!important;margin:0!important;transform:translate(-50%,-50%);}
.nb-day-card[data-layout="fan"] .v2-fair-bottom{bottom:max(16px,var(--nb-bot-safe,18px));}
.nb-day-card[data-layout="face"]{--nb-day-card-face-h:clamp(146px,calc(var(--nb-h,844px)*.265),226px);}
.nb-day-card[data-layout="face"] .nb-day-card-stage{height:calc(var(--nb-day-card-face-h) + 12px)!important;margin-top:6px!important;}
.nb-day-card[data-layout="face"] .nb-day-card-face{top:6px!important;height:var(--nb-day-card-face-h)!important;width:calc(var(--nb-day-card-face-h)*.6667)!important;margin-left:calc(var(--nb-day-card-face-h)*-.33335)!important;}
.nb-day-card-details{flex:1 1 0;min-height:0;padding:0 4px!important;}
.nb-day-card-reading{flex:1 1 auto;min-height:0;width:100%;max-width:376px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;}
.nb-day-card-reading::-webkit-scrollbar{display:none;}
.nb-day-card-reading-inner{margin:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:7px;padding:4px 0 6px;text-align:center;}
.nb-day-card-reading p+p{margin-top:0!important;}
.nb-day-card-reading:focus-visible{outline:2px solid rgba(255,244,214,.9);outline-offset:-2px;border-radius:8px;}
.nb-day-card-details>.nb-day-card-actions,.nb-day-card-details>.v2-fair-trigger{flex:none;}
.nb-day-card-details>.nb-day-card-actions{padding-top:6px!important;margin-top:4px!important;}
.nb-day-rune[data-layout="fan"] .nb-day-rune-fan{position:absolute!important;left:50%;top:50%;margin:0!important;transform:translate(-50%,-50%);}
.nb-day-rune[data-layout="fan"] .v2-fair-bottom{bottom:max(16px,var(--nb-bot-safe,18px));}
.nb-day-rune-scroll{flex:1 1 0;min-height:0;width:100%;max-width:376px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;display:flex;flex-direction:column;justify-content:flex-start;scrollbar-width:none;}
.nb-day-rune-scroll::-webkit-scrollbar{display:none;}
.nb-day-rune-center{margin:0;width:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 4px 8px;text-align:center;}
.nb-day-rune-stone{flex:none;width:clamp(108px,calc(var(--nb-h,844px)*.145),130px);height:clamp(128px,calc(var(--nb-h,844px)*.17),152px);}
.nb-day-rune-foot{flex:none;width:100%;max-width:344px;display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:6px;}
.nbs:has(.ast-year-target){--year-edge:linear-gradient(to bottom,transparent calc(var(--nb-top-safe) + 45px),#000 calc(var(--nb-top-safe) + 56px));-webkit-mask-image:var(--year-edge);mask-image:var(--year-edge);}
.nbs .ast-year-target,.nbs .year-locked{scroll-margin-top:calc(var(--nb-top-safe) + 56px);}
.h28-post,.h28-card,.ast-card,.n29-card,.g-card,.v2-tg-date-pill,.v2-live-rest-chips span,.nebo-feature,.n31-periods,.v2-plus-plan{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}
*{-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;}
input,textarea{-webkit-user-select:text;user-select:text;}
img,video{-webkit-user-drag:none;pointer-events:none;}
button{touch-action:manipulation;outline:none;transition:transform 160ms cubic-bezier(.22,1,.36,1);}
button:not(:disabled):active{transform:scale(.97);}
/* Year screen: chronological Glowing Optical Dial */
.nb-year-dial-wrap{margin:0 16px;display:flex;flex-direction:column;gap:6px;}
.nb-year-dial-shell{position:relative;border-radius:26px;padding:13px 0 11px;overflow:hidden;touch-action:pan-y;cursor:grab;box-sizing:border-box;transition:background 340ms ease,border-color 340ms ease,box-shadow 340ms ease;}
.nb-year-dial-shell:active{cursor:grabbing;}
.nb-year-dial-aura{position:absolute;inset:-18px -10px;pointer-events:none;z-index:0;transition:background 360ms ease,opacity 300ms ease;}
.nb-year-dial-lens{position:absolute;left:50%;top:8px;bottom:8px;width:100px;transform:translateX(-50%);border-radius:20px;pointer-events:none;z-index:1;box-sizing:border-box;transition:background 320ms ease,border-color 320ms ease,box-shadow 320ms ease;}
.nb-year-dial-ptr{pointer-events:none;position:absolute;left:50%;top:6px;transform:translateX(-50%);width:8px;height:8px;border-radius:999px;z-index:20;transition:background 300ms ease,box-shadow 300ms ease;}
.nb-year-dial-mask{position:relative;z-index:2;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 15%,#000 85%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0%,#000 15%,#000 85%,transparent 100%);}
.nb-year-dial-rail{display:flex;align-items:center;width:100%;padding-top:4px;box-sizing:border-box;will-change:transform;transition:transform 360ms cubic-bezier(.22,1.08,.36,1);}
.nb-year-dial-rail.dragging,.nb-year-dial-rail[data-dragging="true"]{transition:none;}
.nb-year-dial-item{flex:0 0 88px;width:88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:4px 0;margin:0;background:transparent;border:0;font:inherit;color:inherit;cursor:pointer;touch-action:pan-y;box-sizing:border-box;transition:transform 300ms cubic-bezier(.22,1,.36,1),opacity 240ms ease;}
.nb-year-dial-num{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-variant-numeric:tabular-nums;line-height:1.1;transition:color 200ms ease;}
.nb-year-dial-name{font-size:15.5px;font-weight:700;letter-spacing:-.02em;line-height:1.05;white-space:nowrap;}
.nb-year-dial-ticks{display:flex;align-items:flex-end;justify-content:center;gap:5px;margin-top:6px;height:11px;}
.nb-year-dial-tick{display:block;border-radius:999px;background:var(--nb-dial-tick,rgba(15,23,42,.17));}
.nb-year-dial-tick-sm{width:1px;height:5px;}
.nb-year-dial-tick-md{width:1px;height:6px;}
.nb-year-dial-tick-ctr{width:2.5px;height:10px;transition:height 250ms ease,background 250ms ease,box-shadow 250ms ease;}
.nb-year-dial-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 4px;font-size:11px;line-height:1.25;}
.nb-year-dial-status{font-weight:600;white-space:nowrap;}
.nbCta{animation:none!important;position:relative;overflow:hidden;isolation:isolate;}
.nbCta::before{content:'';position:absolute;z-index:-1;left:0;top:0;width:200%;height:100%;pointer-events:none;background-image:radial-gradient(1.4px 1.4px at 8% 30%,rgba(255,255,255,.95),transparent),radial-gradient(1px 1px at 19% 72%,rgba(255,255,255,.7),transparent),radial-gradient(1.7px 1.7px at 33% 24%,rgba(255,231,170,.95),transparent),radial-gradient(1px 1px at 41% 60%,rgba(255,255,255,.7),transparent),radial-gradient(1.4px 1.4px at 58% 30%,rgba(255,255,255,.95),transparent),radial-gradient(1px 1px at 69% 72%,rgba(255,255,255,.7),transparent),radial-gradient(1.7px 1.7px at 83% 24%,rgba(255,231,170,.95),transparent),radial-gradient(1px 1px at 91% 60%,rgba(255,255,255,.7),transparent);animation:nbStars 16s linear infinite;will-change:transform;}
@keyframes nbStars{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
@keyframes nbRise{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-780px,0)}}
@keyframes nbSway{from{transform:translate3d(-9px,0,0) scale(1,.97)}to{transform:translate3d(9px,0,0) scale(.97,1)}}
@keyframes nbDrop0{from{transform:translateY(0) scale(1);opacity:1}to{transform:translateY(-34px) scale(.3);opacity:0}}
.nb-scrolling *,.nb-scrolling *::before,.nb-scrolling *::after{animation-play-state:paused!important;}
.nb-scrolling .nbs *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}
@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important;}button:not(:disabled):active{transform:none!important;}}
.nb-winter-on nav:not(.daily-cover-days):not(.n35-routes)::before{content:'';position:absolute;left:18px;right:18px;top:-26px;height:30px;pointer-events:none;z-index:6;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 322 36' preserveAspectRatio='xMidYMax meet'%3E%3Cdefs%3E%3ClinearGradient id='n' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0%25' stop-color='%23FFFFFF'/%3E%3Cstop offset='100%25' stop-color='%23E3F1FF'/%3E%3C/linearGradient%3E%3ClinearGradient id='t' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0%25' stop-color='%232D9B66'/%3E%3Cstop offset='100%25' stop-color='%23166541'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cg transform='translate(28,3)'%3E%3Crect x='9.5' y='21' width='3' height='5' rx='1' fill='%237A4B2A'/%3E%3Cpath d='M11,4 L2,17 L20,17 Z' fill='url(%23t)'/%3E%3Cpath d='M11,8 L1,22 L21,22 Z' fill='url(%23t)'/%3E%3Cpath d='M11,2 L4,12 L18,12 Z' fill='%2333AA70'/%3E%3Cpath d='M7.2,8.5 Q11,10.5 14.8,8.5' fill='none' stroke='%23FFFFFF' stroke-width='1.5' stroke-linecap='round' opacity='.92'/%3E%3Cpath d='M4.8,14.5 Q11,17 17.2,14.5' fill='none' stroke='%23EBF6FF' stroke-width='1.6' stroke-linecap='round' opacity='.9'/%3E%3Ccircle cx='11' cy='1.8' r='2' fill='%23FFD85A'/%3E%3Ccircle cx='8.5' cy='12.5' r='1.1' fill='%23FF6B6B'/%3E%3Ccircle cx='13.8' cy='16.8' r='1.1' fill='%23FFD85A'/%3E%3Ccircle cx='7.2' cy='18.6' r='1.1' fill='%2374C0FC'/%3E%3C/g%3E%3Cg transform='translate(274,6)'%3E%3Ccircle cx='11' cy='18.5' r='6.5' fill='%23FFFFFF' stroke='%239CC6F4' stroke-width='.9'/%3E%3Ccircle cx='11' cy='9.5' r='4.6' fill='%23FFFFFF' stroke='%239CC6F4' stroke-width='.9'/%3E%3Crect x='7.2' y='2.2' width='7.6' height='3.4' rx='1' fill='%23232A45'/%3E%3Crect x='5.8' y='4.8' width='10.4' height='1.6' rx='.8' fill='%23232A45'/%3E%3Crect x='7.6' y='4.1' width='6.8' height='1' fill='%23E84C53'/%3E%3Ccircle cx='9.4' cy='8.8' r='.75' fill='%231E243B'/%3E%3Ccircle cx='12.6' cy='8.8' r='.75' fill='%231E243B'/%3E%3Cpath d='M11,9.7 L15,10.6 L11,11.1 Z' fill='%23FF8A2B'/%3E%3Cpath d='M6.8,13.2 Q11,15 15.2,13.2' fill='none' stroke='%23E84C53' stroke-width='2.1' stroke-linecap='round'/%3E%3Cpath d='M13.6,13.6 L15.2,17.2' stroke='%23E84C53' stroke-width='1.8' stroke-linecap='round'/%3E%3Ccircle cx='11' cy='17.6' r='.75' fill='%23232A45'/%3E%3Ccircle cx='11' cy='20.2' r='.75' fill='%23232A45'/%3E%3C/g%3E%3Cpath d='M10,36 C26,27 46,31 68,26 C92,21 114,29 140,25 C166,21 190,29 216,25 C242,21 268,29 294,26 C306,25 314,30 318,36 Z' fill='%23C2DFFE' fill-opacity='.82'/%3E%3Cpath d='M2,36 C20,30 38,25 58,29 C78,32 98,24 124,27 C150,30 172,23 198,26 C224,29 246,23 272,27 C294,30 308,28 320,36 Z' fill='url(%23n)' stroke='%238DC0F6' stroke-opacity='.78' stroke-width='1'/%3E%3C/svg%3E") center bottom / 100% 100% no-repeat;}
.nb-winter-on nav:not(.daily-cover-days):not(.n35-routes)::after{content:'';position:absolute;inset:0;border-radius:32px;pointer-events:none;z-index:5;background:radial-gradient(66px 54px at 0% 100%,rgba(154,202,250,.38),transparent 74%),radial-gradient(66px 54px at 100% 100%,rgba(154,202,250,.38),transparent 74%),radial-gradient(50px 36px at 100% 0%,rgba(168,212,252,.28),transparent 72%),radial-gradient(50px 36px at 0% 0%,rgba(168,212,252,.28),transparent 72%);}
`;

const DESIGN_WIDTH = 390;
const MAX_SCALE = 1.3;

function resolveCanvasDark(theme?: string | null): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  if (theme === 'auto' || theme === 'system') {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

function syncHostTheme(element: HTMLElement | null, theme?: string | null): void {
  const dark = resolveCanvasDark(theme);
  const bg = dark ? '#0A0B10' : '#FFFFFF';
  element?.setAttribute('data-theme', dark ? 'dark' : 'light');
  try { window.localStorage.setItem('nebo.theme', dark ? 'dark' : 'light'); } catch { /* ignore */ }
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.setProperty('--app-canvas', bg);
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bg);
  }
}

/** The design is drawn at 390px: every phone fills 100% edge-to-edge with zero side gutters; wide screens stay centered. */
function fitToScreen(mount: HTMLElement): void {
  const vw = Math.max(320, document.documentElement.clientWidth || window.innerWidth || DESIGN_WIDTH);
  const vh = Math.max(480, document.documentElement.clientHeight || window.innerHeight || 844);
  const isPhone = vw < 600;
  const scale = isPhone ? (vw / DESIGN_WIDTH) : Math.min(vw / DESIGN_WIDTH, MAX_SCALE);
  // Over-cover by +1px on phones so Chromium subpixel zoom rounding never exposes white side bars on dark screens.
  const rootW = isPhone ? `${Math.ceil(vw / scale) + 1}px` : `${DESIGN_WIDTH}px`;
  const rootH = `${Math.ceil(vh / scale) + 1}px`;
  mount.style.setProperty('zoom', String(scale));
  mount.style.setProperty('width', rootW);
  mount.style.setProperty('min-width', rootW);
  mount.style.setProperty('height', rootH);
  mount.style.setProperty('--nb-w', rootW);
  mount.style.setProperty('--nb-h', rootH);
}

function buildGooglePlayFallbackPriceMap(): Record<string, string> {
  const prices: Record<string, string> = {};
  for (const entry of Object.values(GOOGLE_PLAY_SUBSCRIPTION_PLANS)) {
    prices[entry.sku] = `$${entry.fallbackPriceUsd.toFixed(2)}`;
    if (entry.supportsIntroOffer) {
      prices[`${entry.sku}:intro`] = '$0.99';
    }
  }
  for (const entry of Object.values(GOOGLE_PLAY_ONE_TIME_PRODUCTS)) {
    prices[entry.sku] = `$${entry.fallbackPriceUsd.toFixed(2)}`;
  }
  return prices;
}
const readPref = (key: string): string | undefined => {
  try { return window.localStorage.getItem(`nebo.canvas.${key}`) ?? undefined; } catch { return undefined; }
};
const writePref = (key: string, value: string): void => {
  try { window.localStorage.setItem(`nebo.canvas.${key}`, value); } catch { /* the choice lasts until the app closes */ }
};

const BACKEND_CONTEXT = Object.fromEntries(RELATIONSHIP_CONTEXT_OPTIONS.map((option) => [option.value, option.backendValue])) as Record<RelationshipContext, string>;

type LoadedAccount = { profile: UserProfile; chart: NatalChartData | null; real: CanvasRealData; initialCharts?: ChartListItem[] };

/** Set when the server or the network failed, so the person sees a retry instead of the sign-in screen. */
let accountLoadBroken = false;

async function loadAccount(): Promise<LoadedAccount | null> {
  if (requiresExplicitAuthentication()) return null;
  if (Capacitor.isNativePlatform() && !(await hasNativeAppSession())) return null;
  try {
    const profile = await getProfile({ maxAttempts: 2 });
    if (!profile) return null;
    const cached = profile.isSetup ? readLocalNatalChartCache(profile)?.chartData : null;
    // The list includes the owner of every row. The legacy single-chart URL can
    // silently follow a changed session and return another user's bare chart.
    const initialCharts = profile.isSetup && !isCanvasChart(cached)
      ? await getCharts(String(profile.id), { repairPrimary: false }).then(result => result.charts).catch(() => undefined)
      : undefined;
    const primary = initialCharts && getSelfChart(initialCharts);
    const candidate = initialCharts ? primary?.chart_data : cached;
    const chart = isCanvasChart(candidate) ? candidate : null;
    return { profile, chart, initialCharts, real: buildCanvasRealData(profile, chart, getUiLanguage()) };
  } catch (error) {
    const status = (error as { status?: number }).status;
    accountLoadBroken = !(typeof status === 'number' && status >= 400 && status < 500);
    return null;
  }
}

/** The saved reading only: this never asks for a new generation. */
async function loadReading({ profile, chart }: LoadedAccount): Promise<NatalUnifiedReading | null> {
  if (!chart || !profile.id) return null;
  try {
    return await ensureNatalUnifiedReading({ userId: String(profile.id), chartData: chart, language: getUiLanguage(), tier: profile.isPremium ? 'premium' : 'free' });
  } catch {
    return null;
  }
}

/**
 * The canvas as the app. It lives in a shadow root, so the old global CSS of the app
 * cannot touch it and it renders exactly as on the canvas.
 * Sign-in, payment, logout and account deletion are handed to the old screens.
 */
function CanvasTrace({ account, view }: { account: string | null; view: CanvasTraceView }) {
  useAppTelemetry(account, view.screen, true, false);
  useTelemetrySection(view.screen, view.detail, !TOP_LEVEL_REDUNDANT_DETAILS.has(view.detail));
  useEffect(() => {
    if (view.screen === 'paywall') captureAppTrace('product_event', {event_name:'paywall_view',label:'Открыт экран Premium',source:'canvas'}, 'paywall');
  }, [view.screen,view.detail]);
  return null;
}

export default function CanvasApp() {
  const [canvasTrace, setCanvasTrace] = useState<{account:string|null;view:CanvasTraceView}|null>(null);
  const host = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<CanvasInstance | null>(null);
  const androidUpdate = useAndroidUpdateGate();
  const [promoPopup, setPromoPopup] = useState<AppPromoPopupData | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [feedPosts, setFeedPosts] = useState<NeboFeedPost[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedOpen, setFeedOpen] = useState(false);
  const [feedUnreadCount, setFeedUnreadCount] = useState(0);
  const [feedSnapshotUnread, setFeedSnapshotUnread] = useState(0);
  const [freeTableOpen, setFreeTableOpen] = useState(false);
  const [freeTableQuestion, setFreeTableQuestion] = useState('');
  const [freeTablePremium, setFreeTablePremium] = useState(false);
  const [freeTableQuota, setFreeTableQuota] = useState<{ left: number; total: number }>({ left: 0, total: 0 });
  const [freeTableUserCtx, setFreeTableUserCtx] = useState<TarotFreeTableUserContext>({ hasChart: false });
  const [winterMode, setWinterMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return isWinterSeason();
    const saved = readPref('winter');
    if (saved === 'off') return false;
    if (saved === 'on') return true;
    return isWinterSeason();
  });
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const m = mountRef.current;
    if (m) m.classList.toggle('nb-winter-on', winterMode);
  }, [winterMode]);

  const readTableAiQuota = useCallback((isPremOverride?: boolean): { left: number; total: number } => {
    const app = instanceRef.current as (CanvasInstance & {
      premiumOracleUsed?: () => number;
    }) | null;
    const st = (app?.state || {}) as { account?: string; spreadBalance?: number; esotericUntil?: number };
    const isPlus = isPremOverride ?? (st.account === 'plus' || freeTablePremium);
    const extra = Math.max(0, Number(st.spreadBalance || 0));
    if (isPlus) {
      const used = typeof app?.premiumOracleUsed === 'function' ? app.premiumOracleUsed() : 0;
      const premRem = Math.max(0, 15 - used);
      return { left: premRem + extra, total: 15 };
    }
    const hasPass = (st.esotericUntil || 0) > Date.now();
    return { left: extra + (hasPass ? 1 : 0), total: 0 };
  }, [freeTablePremium]);

  const openFreeTarotTable = useCallback((initialQ?: string) => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const paramAcc = params?.get('account');
    const st = (instanceRef.current?.state || {}) as {
      account?: string;
      uname?: string;
      guestBrowse?: boolean;
      realData?: CanvasRealData;
    };
    const isPrem = paramAcc === 'plus' || st.account === 'plus';
    const meEntry = Array.isArray(st.realData?.people)
      ? st.realData.people.find((p) => p.key === 'me')
      : undefined;
    const me = (meEntry?.who || null) as {
      name?: string;
      ascSign?: string;
      nat?: Array<unknown[]>;
    } | null;
    const natRows = Array.isArray(me?.nat) ? me.nat : [];
    const hasChart = Boolean(me && !st.guestBrowse && natRows.length > 0);
    const sunSign = hasChart ? String(natRows.find((r) => r[0] === 'sun')?.[3] || '') : '';
    const moonSign = hasChart ? String(natRows.find((r) => r[0] === 'moon')?.[3] || '') : '';
    const ascSign = hasChart ? String(me?.ascSign || '') : '';
    setFreeTablePremium(isPrem);
    setFreeTableQuota(readTableAiQuota(isPrem));
    setFreeTableUserCtx({
      hasChart,
      name: hasChart ? String(st.uname || me?.name || '') : '',
      sunSign,
      moonSign,
      ascSign,
    });
    setFreeTableQuestion(typeof initialQ === 'string' ? initialQ : '');
    setFreeTableOpen(true);
  }, [readTableAiQuota]);

  const closeFreeTarotTable = useCallback(() => {
    setFreeTableOpen(false);
  }, []);

  const openPremiumFromTable = useCallback(() => {
    setFreeTableOpen(false);
    instanceRef.current?.setState({ navHub: null, screen: 'plus', popup: null });
  }, []);

  const consumeAiSpreadFromTable = useCallback((): boolean => {
    const app = instanceRef.current as (CanvasInstance & {
      premiumOracleUsed?: () => number;
      bumpPremiumOracle?: () => void;
    }) | null;
    if (!app) return true;
    const st = (app.state || {}) as { account?: string; spreadBalance?: number; esotericUntil?: number };
    const isPlus = st.account === 'plus' || freeTablePremium;
    if (isPlus) {
      const used = typeof app.premiumOracleUsed === 'function' ? app.premiumOracleUsed() : 0;
      if (used < 15) {
        app.bumpPremiumOracle?.();
        setFreeTableQuota(readTableAiQuota(true));
        return true;
      }
    }
    if ((st.esotericUntil || 0) > Date.now()) {
      setFreeTableQuota(readTableAiQuota(isPlus));
      return true;
    }
    if ((st.spreadBalance || 0) > 0) {
      app.setState({ spreadBalance: Math.max(0, (st.spreadBalance || 1) - 1) });
      setFreeTableQuota(readTableAiQuota(isPlus));
      return true;
    }
    setFreeTableQuota(readTableAiQuota(isPlus));
    return false;
  }, [freeTablePremium, readTableAiQuota]);

  const openFeed = useCallback(() => {
    setFeedSnapshotUnread(feedUnreadCount);
    setFeedOpen(true);
    if (feedPosts[0]?.id) {
      markFeedSeen(feedPosts[0].id);
      setFeedUnreadCount(0);
    }
  }, [feedPosts, feedUnreadCount]);

  const closeFeed = useCallback(() => {
    setFeedOpen(false);
  }, []);

  const handleFeedNavigate = useCallback((screen: string) => {
    setFeedOpen(false);
    if (screen === 'today' || screen === 'moon' || screen === 'pair' || screen === 'mine') {
      instanceRef.current?.setState({ screen, popup: null });
    }
  }, []);

  const closePromoPopup = useCallback(() => {
    setPromoPopup((current) => {
      if (current && current.id !== DEMO_PROMO_POPUP.id) markAppPromoPopupSeen(current);
      return null;
    });
  }, []);

  const handlePromoAction = useCallback((popup: AppPromoPopupData) => {
    if (popup.id !== DEMO_PROMO_POPUP.id) markAppPromoPopupSeen(popup);
    setPromoPopup(null);
    if (popup.ctaAction === 'shop') {
      instanceRef.current?.setState({ screen: 'shop', popup: null });
    } else if (popup.ctaAction === 'plus') {
      instanceRef.current?.setState({ screen: 'plus', popup: null });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    initUiLanguage();
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('feed') === '1' || params.get('feedPreview') === '1') {
      setFeedOpen(true);
    }
    setFeedLoading(true);
    void loadNeboFeed(14, getUiLanguage())
      .then((posts) => {
        if (cancelled) return;
        setFeedPosts(posts);
        const unread = getUnreadFeedCount(posts);
        setFeedUnreadCount(unread);
        setFeedSnapshotUnread((prev) => (prev > 0 ? prev : unread));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setFeedLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    initUiLanguage();
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('promoPreview') === '1') {
      setPromoPopup(DEMO_PROMO_POPUP);
      return undefined;
    }
    void loadAppPromoPopup()
      .then((popup) => {
        if (cancelled || !popup || !shouldShowAppPromoPopup(popup)) return;
        setPromoPopup(popup);
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element) return undefined;
    let root: Root | null = null;
    let cancelled = false;
    const links = CANVAS_FONTS.map((href) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
      return link;
    });
    const shadow = element.shadowRoot ?? element.attachShadow({ mode: 'open' });
    shadow.innerHTML = '';
    syncHostTheme(element, readPref('theme'));
    const style = document.createElement('style');
    style.textContent = `:host{all:initial;display:flex;justify-content:center;position:fixed;inset:0;overflow:hidden;overscroll-behavior:none;background:#FFFFFF;font-family:Onest,'Segoe UI',sans-serif;}:host([data-theme="dark"]){background:#0A0B10;}@media(max-width:599px){:host{display:block!important;}}@media(min-width:600px){:host{background:#0B0E1A;}}\n${CANVAS_CSS}\n${APP_CSS}`;
    shadow.appendChild(style);
    initUiLanguage();
    attachTranslatorRoot(shadow);
    const unsubUiLang = subscribeUiLanguage(() => {
      if (cancelled) return;
      const app = instanceRef.current as (CanvasInstance & { forceUpdate?: () => void }) | null;
      app?.forceUpdate?.();
    });
    const mount = document.createElement('div');
    mountRef.current = mount;
    mount.style.background = 'inherit';
    const initialWinter = (() => {
      const saved = readPref('winter');
      if (saved === 'off') return false;
      if (saved === 'on') return true;
      return isWinterSeason();
    })();
    mount.classList.toggle('nb-winter-on', initialWinter);
    shadow.appendChild(mount);
    mount.style.overflow = 'clip';
    mount.style.boxSizing = 'border-box';
    let scrollIdle = 0;
    let isScrolling = false;
    const onScroll = () => {
      if (!isScrolling) {
        isScrolling = true;
        mount.classList.add('nb-scrolling');
      }
      window.clearTimeout(scrollIdle);
      scrollIdle = window.setTimeout(() => {
        isScrolling = false;
        mount.classList.remove('nb-scrolling');
      }, 120);
    };
    shadow.addEventListener('scroll', onScroll, { capture: true, passive: true });
    fitToScreen(mount);
    const onResize = () => fitToScreen(mount);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    window.visualViewport?.addEventListener('resize', onResize);

    const params = new URLSearchParams(window.location.search);
    // Preview URLs and dev runs must never produce live observations.
    const traceEnabled = process.env.NODE_ENV === 'production' && window.location.pathname === '/'
      && !['preview','feedPreview','promoPreview','start','popup','asOf','sample','account'].some(key=>params.has(key));
    const updateTrace = (accountId: string | null | undefined, snap: CanvasTraceSnapshot) => {
      if (!traceEnabled || cancelled) return;
      const view=canvasTraceView(snap);
      if(!view) return;
      const account=accountId ?? null;
      setCanvasTrace(previous=>previous?.account===account && previous.view.screen===view.screen && previous.view.detail===view.detail ? previous : {account,view});
    };
    updateTrace(null,{screen:'splash'});
    // The canvas splash holds the screen while the account loads.
    root = createRoot(mount);
    root.render(
      <CanvasRoot
        key="loading"
        start="splash"
        hold
        theme={readPref('theme')}
        lang={readPref('lang') ?? getUiLanguage()}
      />,
    );
    const instance = instanceRef;
    let handlePendingTap: (() => void) | undefined;
    let currentProfile: UserProfile | null = null;
    let signingOut = false;
    // Only the mounted account view may render results from its async work.
    let activeView: symbol | null = null;
    const beginView = () => {
      const view = Symbol();
      activeView = view;
      return () => !cancelled && activeView === view && !signingOut;
    };
    const renameProfile = async (value: string, app: CanvasInstance, apply: (profile: UserProfile) => void) => {
      const owner = currentProfile?.id;
      const view = activeView;
      if (!owner || currentProfile?.isGuest || !view || cancelled || signingOut || instance.current !== app) return;
      const name = await saveDisplayName(String(owner), value);
      if (cancelled || signingOut || view !== activeView || currentProfile?.id !== owner || instance.current !== app) return;
      currentProfile = { ...currentProfile, name };
      apply(currentProfile);
      return name;
    };
    let googleSignInAvailable = false;
    let playInternationalAuth = false;
    const storeChannel = resolveDistributionChannel();
    let storePrices: Record<string, string> = storeChannel === 'google_play' ? buildGooglePlayFallbackPriceMap() : {};
    let playPricesLoaded = false;
    let rustorePricesLoaded = false;
    let rustoreCatalogLoaded = false;
    let rustoreHasIntro = true;
    let capabilityRequest = 0;
    const storage = (kind: 'sessionStorage' | 'localStorage') => {
      try { return window[kind]; } catch { return undefined; }
    };
    const journey = createCanvasAccessJourney(storage('sessionStorage'), storage('localStorage'));
    // A previous app version marked every login (including guests) for a tour.
    try { window.localStorage.removeItem('nebo.canvas.tour'); } catch {}
    let welcomeTimer = 0;
    let cancelPurchaseAuth: (() => void) | null = null;
    const showWelcomeOnHome = (app: CanvasInstance | null) => {
      window.clearTimeout(welcomeTimer);
      const profile = currentProfile;
      const home = () => app?.state.screen === 'today' && !app.state.popup
        && (!app.state.navHub || app.state.navHub === 'hubNHome') && app.state.period === 'day';
      if (cancelled || !app || !profile || !journey.hasWelcome(profile) || !home()) return;
      welcomeTimer = window.setTimeout(() => {
        if (cancelled || app !== instance.current || profile.id !== currentProfile?.id || !home() || !journey.hasWelcome(profile)) return;
        journey.markWelcomeShown(profile);
        app.setState({ tour: false, coach: 0, coachSet: 'today', coachRect: null });
      }, 350);
    };
    const detectFirstSignIn = async (profile: UserProfile | null) => {
      if (!profile?.id || profile.isGuest) return;
      const started = journey.signInStart();
      if (started === null) return;
      journey.clearSignIn();
      // /users/me and older native sign-in responses do not include createdAt.
      // The current authenticated account's existing GET /users/:id does.
      const creation: unknown = profile.createdAt ?? await apiFetch(`/api/users/${encodeURIComponent(String(profile.id))}`, {
        method: 'GET', cache: 'no-store',
      }, 8000).then(async response => {
        if (!response.ok) return null;
        const data = await response.json() as { id?: string | number; createdAt?: unknown };
        return String(data.id) === String(profile.id) ? data.createdAt : null;
      }).catch(() => null);
      if (cancelled || !createdDuringSignIn(creation, started)) return;
      journey.confirmNewAccount(profile);
      showWelcomeOnHome(instance.current);
    };
    const attachCanvas = (app: CanvasInstance | null) => {
      instance.current = app;
      if (app) {
        app.setState({
          storeChannel,
          ...(playInternationalAuth || storeChannel === 'rustore' ? { storePrices } : {}),
          ...(storeChannel === 'rustore' ? { rustoreCatalogLoaded, rustoreHasIntro } : {}),
          ...(googleSignInAvailable || playInternationalAuth ? { googleSignInAvailable, playInternationalAuth } : {}),
        });
        handlePendingTap?.();
        showWelcomeOnHome(app);
      }
    };
    const refreshRuStorePrices = () => {
      if (storeChannel !== 'rustore' || !canUseRuStorePay() || rustorePricesLoaded) return;
      rustorePricesLoaded = true;
      void Promise.all([
        loadRuStoreProducts().catch(() => ({})),
        loadRuStoreOneTimeProducts(Object.keys(ONE_TIME_PRODUCTS)).catch(() => ({})),
      ]).then(([subsMap, inappsMap]) => {
        if (cancelled) return;
        const next: Record<string, string> = { ...storePrices };
        let loadedSubs = 0;
        let monthHasIntro = false;
        for (const [planId, product] of Object.entries(subsMap)) {
          if (!product) continue;
          loadedSubs += 1;
          const pricing = extractRuStoreSubscriptionPricing(product);
          if (pricing.mainPriceLabel) next[planId] = pricing.mainPriceLabel;
          if (pricing.introPriceLabel) {
            next[`${planId}:intro`] = pricing.introPriceLabel;
            if (planId === 'premium_month') monthHasIntro = true;
          } else if (planId === 'premium_month') {
            delete next['premium_month:intro'];
          }
        }
        for (const [productId, product] of Object.entries(inappsMap)) {
          if (!product) continue;
          const label = product.amountLabel
            || (typeof product.price === 'number' ? formatRuStoreMinorPrice(product.price, product.currency) : '');
          if (label) next[productId] = label;
        }
        storePrices = next;
        if (loadedSubs > 0) {
          rustoreCatalogLoaded = true;
          rustoreHasIntro = monthHasIntro;
        } else {
          rustorePricesLoaded = false;
        }
        instance.current?.setState({ storePrices, rustoreCatalogLoaded, rustoreHasIntro });
      }).catch(() => { rustorePricesLoaded = false; });
    };
    const refreshGooglePlayPrices = () => {
      if (storeChannel !== 'google_play' || !playInternationalAuth || playPricesLoaded) return;
      playPricesLoaded = true;
      void Promise.all([
        loadGooglePlaySubscriptionProducts().catch(() => ({})),
        loadGooglePlayOneTimeProducts().catch(() => ({})),
      ]).then(([subsMap, inappsMap]) => {
        if (cancelled) return;
        const next: Record<string, string> = { ...storePrices };
        for (const item of Object.values(subsMap)) {
          if (!item?.productId) continue;
          if (item.formattedPrice) next[item.productId] = item.formattedPrice;
          const offers = item.offers || [];
          const introOffer = offers.find((o) => o.offerId && o.pricingPhases?.length >= 2);
          if (introOffer?.pricingPhases?.[0]?.formattedPrice) {
            next[`${item.productId}:intro`] = introOffer.pricingPhases[0].formattedPrice;
            const recurring = introOffer.pricingPhases[introOffer.pricingPhases.length - 1]?.formattedPrice;
            if (recurring) next[item.productId] = recurring;
          } else if (offers[0]?.pricingPhases?.[0]?.formattedPrice) {
            next[item.productId] = offers[0].pricingPhases[0].formattedPrice;
          }
        }
        for (const item of Object.values(inappsMap)) {
          if (item?.productId && item.formattedPrice) next[item.productId] = item.formattedPrice;
        }
        storePrices = next;
        instance.current?.setState({ storePrices });
      }).catch(() => { playPricesLoaded = false; });
    };
    const refreshGoogleSignIn = () => {
      if (!canUseGooglePlaySignIn()) return;
      const request = ++capabilityRequest;
      void getInstalledPlayRegionMode().then((region) => {
        if (cancelled) return;
        const intl = region === 'international';
        if (playInternationalAuth !== intl) {
          playInternationalAuth = intl;
          instance.current?.setState({ playInternationalAuth, ...(intl ? { storePrices } : {}) });
        }
        if (intl) refreshGooglePlayPrices();
      }).catch(() => undefined);
      void getAccountAuthCapabilities().then((items) => items.google).catch(() => false).then((available) => {
        if (cancelled || request !== capabilityRequest || googleSignInAvailable === available) return;
        googleSignInAvailable = available;
        instance.current?.setState({ googleSignInAvailable });
      });
    };
    const onStoreOnline = () => {
      refreshGoogleSignIn();
      refreshRuStorePrices();
    };
    window.addEventListener('online', onStoreOnline);
    refreshGoogleSignIn();
    refreshRuStorePrices();
    let renderAccessRef: ((profile: UserProfile | null, startOverride?: 'auth' | 'entry' | 'email', initialToast?: string) => void) | null = null;
    const performCleanSignOut = async (mode: 'logout' | 'delete') => {
      if (signingOut) return;
      signingOut = true;
      if (instance.current) instance.current.avatarUpload = null;
      const activeProfile = currentProfile;
      try {
        if (mode === 'delete') {
          await deleteCurrentAccount();
        } else {
          await logoutCurrentAccount();
        }
      } catch {
        if (mode === 'delete') {
          signingOut = false;
          instance.current?.toast('Не получилось удалить аккаунт. Проверь интернет и попробуй ещё раз.');
          return;
        }
      }
      clearQueuedUserAppEvents();
      activeView = null;
      guestProfilePromise = null;
      cancelPurchaseAuth = null;
      window.clearTimeout(welcomeTimer);
      setFreeTablePremium(false);
      setFreeTableOpen(false);
      void clearNativeNotifications();
      if (activeProfile) {
        if (mode === 'delete') forgetAvatar(String(activeProfile.id));
        clearLocalNatalChart(activeProfile);
        clearNatalUnifiedReadingCache(String(activeProfile.id));
      }
      clearPersonalForecastSessionCache();
      journey.clearPurchase();
      journey.clearSignIn();
      await Promise.allSettled([
        clearAppSessionAndLocalData(),
        clearNativeProviderCredentialState(),
      ]);
      writeBrowseNoChart(false);
      try { window.sessionStorage.removeItem('nebo_premium_offer_session_v1'); } catch {}
      setAuthSessionMode(mode === 'delete' ? 'deleted' : 'signed_out');
      currentProfile = null;
      signingOut = false;
      if (cancelled) return;
      renderAccessRef?.(
        null,
        'auth',
        mode === 'delete' ? trI18n('Аккаунт удалён') : trI18n('Ты вышел из аккаунта'),
      );
    };
    const handoff = (flow: string) => {
      if (flow === 'logout') {
        void performCleanSignOut('logout');
        return;
      }
      if (flow === 'delete') {
        void performCleanSignOut('delete');
        return;
      }
      window.location.assign(`/?classic=${flow}`);
    };
    let afterPurchase: ((product: OneTimeProductId) => Promise<void>) | null = null;
    let refreshOwnedProducts: (() => Promise<void>) | null = null;
    let onPremiumActivated: (() => Promise<void>) | null = null;
    const emitCheckout = (
      profileId: string,
      phase: 'started' | 'succeeded' | 'failed' | 'cancelled' | 'pending',
      meta: { channel: string; product: string; kind: 'subscription' | 'one_time'; reason?: string },
    ) => {
      if (!traceEnabled || cancelled || String(currentProfile?.id) !== profileId) return;
      captureAppTrace('product_event', canvasCheckoutEvent(phase, meta), 'paywall');
    };
    const readableCheckoutError = (reason: unknown, fallbackRu: string) => {
      const uiLang = getUiLanguage();
      const lang: 'ru' | 'en' | 'es' = uiLang === 'en' ? 'en' : uiLang === 'es' ? 'es' : 'ru';
      const specific = paymentFailureCopy(reason, lang);
      if (specific) return specific;
      return fallbackRu;
    };
    // Both signed-in screens can own purchases, even before a birth chart exists.
    const restorePurchases = async (app: CanvasInstance) => {
      if (cancelled || signingOut || instance.current !== app) return;
      if (!currentProfile?.id || currentProfile.isGuest) {
        app.setState({ restoring: false, popup: 'signin', purchaseAfterSignIn: {screen:'purchases'}, beforePurchaseSignIn:null });
        return;
      }
      const ownerId = String(currentProfile.id);
      const view = activeView;
      app.setState({ restoring: true });
      const ownsRestore = () => !cancelled && !signingOut && activeView === view
        && instance.current === app && String(currentProfile?.id) === ownerId;
      try {
        let restoredPremium = false;
        let restoreFailure: string | undefined;
        if (storeChannel === 'google_play') {
          const region = playInternationalAuth ? 'international' : await getInstalledPlayRegionMode().catch(() => 'ru' as const);
          if (!ownsRestore()) return;
          if (region === 'international') {
            const results = await restoreGooglePlayPurchases(ownerId);
            restoredPremium = results.some((item) => item.status === 'completed');
            restoreFailure = results.find((item) => item.status === 'failed' || item.status === 'inactive' || item.status === 'unavailable')?.reason;
          } else {
            const pending = readPendingYooKassaPayment();
            if (pending) {
              const restored = await pollYooKassaPaymentStatus(pending.paymentId, { intervalMs: 1_000, timeoutMs: 8_000 });
              restoredPremium = restored.status === 'completed' && restored.kind === 'subscription'
                && restored.kind === pending.kind && restored.productId === pending.productId
                && restored.paymentId === pending.paymentId && restored.entitlement?.isPremium === true;
              if (restored.status === 'failed' || restored.status === 'pending') restoreFailure = restored.reason;
            }
          }
        } else if (storeChannel === 'rustore' && canUseRuStorePay()) {
          const results = await restoreRuStorePurchases(ownerId);
          if (!ownsRestore()) return;
          restoredPremium = results.some((item) => item.status === 'completed');
          restoreFailure = results.find((item) => item.status === 'failed' || item.status === 'inactive' || item.status === 'unavailable')?.reason;
          await resumePendingPurchases(ownerId);
        }
        if (!ownsRestore()) return;
        if (restoredPremium) {
          try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
          app.setState({ account: 'plus', owned: true, introRedeemed: true });
          await onPremiumActivated?.().catch(() => undefined);
          if (ownsRestore()) app.toast('Покупки восстановлены');
        } else {
          await refreshOwnedProducts?.();
          if (ownsRestore()) {
            if (restoreFailure) checkoutIssue(app, readableCheckoutError(restoreFailure, 'Не получилось проверить покупки. Попробуй позже.'));
            else app.toast('Покупки проверены');
          }
        }
      } catch {
        if (ownsRestore()) app.toast('Не получилось проверить покупки. Попробуй позже.');
      } finally {
        if (ownsRestore()) app.setState({ restoring: false });
      }
    };
    const restoreRuStoreOnStart = (profile: UserProfile | null, isCurrent: () => boolean) => {
      if (!profile?.id || profile.isGuest || storeChannel !== 'rustore' || !canUseRuStorePay()) return;
      const startupUserId = String(profile.id);
      void restoreRuStorePurchases(startupUserId).then((results) => {
        if (!isCurrent() || String(currentProfile?.id) !== startupUserId) return;
        if (results.some((item) => item.status === 'completed')) {
          try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
          instance.current?.setState({ account: 'plus', owned: true, introRedeemed: true });
          void onPremiumActivated?.().catch(() => undefined);
        }
      }).catch(() => undefined);
      void resumePendingPurchases(startupUserId).then((results) => {
        if (!isCurrent() || String(currentProfile?.id) !== startupUserId) return;
        if (results.some((item) => item.status === 'completed')) {
          void refreshOwnedProducts?.().catch(() => undefined);
        }
      }).catch(() => undefined);
    };
    const checkoutIssue = (app: CanvasInstance, message: string) => {
      app.setState({ popup: 'checkoutIssue', checkoutIssue: message, payStage: 0 });
    };
    const redeem = async (code: string, app: CanvasInstance) => {
      const owner = currentProfile?.id;
      if (!owner || currentProfile?.isGuest || app !== instance.current || signingOut || cancelled) return;
      const view = activeView;
      const result = await redeemPlusCode(code.trim());
      if (view !== activeView || app !== instance.current || currentProfile?.id !== owner || signingOut || cancelled) return;
      if (!result.ok) {
        app.toast(result.reason === 'NETWORK' ? 'Проверь интернет и попробуй ещё раз.' : 'Такой код не подошёл. Проверь буквы и цифры.');
        return;
      }
      app.setState({ popup: null, account: 'plus' });
      app.toast(result.days ? trI18n('Premium включён') + ' · ' + result.days + ' ' + trI18n('дн.') : trI18n('Код применён'));
      await onPremiumActivated?.().catch(() => undefined);
    };
    let activeCheckout: symbol | null = null;
    let openYooOrder: {
      paymentId: string;
      finish: (result: Extract<OneTimePurchaseResult, { status: 'completed' }>) => Promise<void>;
    } | null = null;
    // Store checkout router: Google Play (intl) -> Play Billing 9.2.1; Google Play (RU) -> YooKassa; RuStore -> RuStorePay.
    const buy = async (kind: string, _label: string, source: CanvasInstance, target: unknown) => {
      const app = instance.current;
      const profile = currentProfile;
      if (!app || app !== source || signingOut || cancelled) return;
      if (!profile?.id || profile.isGuest) {
        app.setState({ popup: 'signin', purchaseAfterSignIn: purchaseReturnState(target) });
        return;
      }
      const attempt = Symbol();
      activeCheckout = attempt;
      if (kind === 'buyMatrix' || kind === 'buyOther' || kind === 'buyPerson') {
        app.setState({ popup: null, screen: 'plus', plan: 'month' });
        return;
      }
      const { planLabel, product } = canvasCheckoutSelection(kind, target);
      if (!planLabel && !product) {
        checkoutIssue(app, 'Не удалось определить товар. Открой магазин и выбери его ещё раз.');
        return;
      }
      const profileId = String(profile.id);
      const checkoutView = activeView;
      const isCurrentCheckout = () => !cancelled && !signingOut && activeView === checkoutView
        && activeCheckout === attempt && instance.current === app && String(currentProfile?.id) === profileId;
      const oracleKind = kind === 'runes' ? 'runes' : kind === 'spread' ? 'tarot' : null;
      const fromOracleSelection = oracleKind && app.isOracleDrawSelection(oracleKind);
      const deliverOneTime = async (sku: OneTimeProductId, result: Extract<OneTimePurchaseResult, { status: 'completed' }>) => {
        if (!isCurrentCheckout()) return;
        if (storeChannel === 'google_play') setCachedPurchasesSnapshot(result.snapshot, profileId);
        await afterPurchase?.(sku);
        if (!isCurrentCheckout()) return;
        if (sku === 'spread_one' || sku === 'spread_3') {
          if (fromOracleSelection && oracleKind && app.isOracleDrawSelection(oracleKind)) app.beginPurchasedOracle(oracleKind);
          else {
            app.setState({ popup: null, payStage: 0 });
            app.toast('Расклады добавлены. Их можно использовать в Таро или рунах.');
          }
        } else if (sku.startsWith('gift_plus_')) {
          if (result.giftCode) app.setState({ giftCode: result.giftCode, popup: 'giftDone', payStage: 0 });
          else {
            app.setState({ popup: null, screen: 'purchases', payStage: 0 });
            app.toast('Покупка подтверждена. Проверь код в разделе «Покупки».');
          }
        } else if (sku === 'person_reading' && (!app.state.pairB || app.state.screen !== 'pairResult')) {
          app.setState({ popup: null, screen: 'pair', payStage: 0 });
          app.toast('Разбор добавлен. Выбери пару для расчёта.');
        }
        else app.paid();
      };
      const waitForOrder = (sku: OneTimeProductId, result: Extract<OneTimePurchaseResult, { status: 'pending' }>) => {
        app.setState({ popup: 'payPending', payStage: 0 });
        const recheck = result.recheck;
        if (!recheck) return;
        window.setTimeout(() => {
          if (!isCurrentCheckout()) return;
          void recheck().then((confirmed) => {
            if (confirmed.status === 'completed') return deliverOneTime(sku, confirmed);
          }).catch(() => undefined);
        }, 3000);
      };

      if (storeChannel === 'google_play') {
        const region = playInternationalAuth
          ? 'international'
          : await getInstalledPlayRegionMode().catch(() => 'ru' as const);
        if (!isCurrentCheckout()) return;
        if (region === 'international') {
          if (planLabel) {
            emitCheckout(profileId, 'started', { channel: 'google_play', product: planLabel, kind: 'subscription' });
            const result = await requestGooglePlayPayment(profile, planLabel);
            if (!isCurrentCheckout()) return;
            if (result.status === 'completed') {
              emitCheckout(profileId, 'succeeded', { channel: 'google_play', product: planLabel, kind: 'subscription' });
              try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
              app.setState({ account: 'plus', owned: true, introRedeemed: true });
              void onPremiumActivated?.().catch(() => undefined);
              app.paid();
            } else if (result.status === 'pending') {
              emitCheckout(profileId, 'pending', { channel: 'google_play', product: planLabel, kind: 'subscription', reason: result.reason });
              app.setState({ popup: 'payPending' });
              window.setTimeout(() => isCurrentCheckout() && void restoreGooglePlayPurchases(profileId).then((restored) => {
                if (!isCurrentCheckout()) return;
                if (restored.some((item) => item.status === 'completed')) {
                  try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
                  app.setState({ account: 'plus', owned: true, introRedeemed: true, popup: 'paidPlus' });
                  void onPremiumActivated?.().catch(() => undefined);
                }
              }).catch(() => undefined), 3000);
            } else if (result.status === 'cancelled') {
              emitCheckout(profileId, 'cancelled', { channel: 'google_play', product: planLabel, kind: 'subscription' });
            } else {
              emitCheckout(profileId, 'failed', { channel: 'google_play', product: planLabel, kind: 'subscription', reason: result.reason });
              checkoutIssue(app, readableCheckoutError(result.reason, 'Нет подтверждения оплаты. Если деньги списались, восстанови покупки.'));
            }
            return;
          }
          const oneTimeSku = product as OneTimeProductId;
          emitCheckout(profileId, 'started', { channel: 'google_play', product: oneTimeSku, kind: 'one_time' });
          const result = await buyGooglePlayOneTimeProduct(profileId, oneTimeSku);
          if (!isCurrentCheckout()) return;
          if (result.status === 'completed') {
            emitCheckout(profileId, 'succeeded', { channel: 'google_play', product: oneTimeSku, kind: 'one_time' });
            await deliverOneTime(oneTimeSku, result);
          } else if (result.status === 'pending') {
            emitCheckout(profileId, 'pending', { channel: 'google_play', product: oneTimeSku, kind: 'one_time', reason: result.reason });
            waitForOrder(oneTimeSku, result);
          } else if (result.status === 'cancelled') {
            emitCheckout(profileId, 'cancelled', { channel: 'google_play', product: oneTimeSku, kind: 'one_time' });
          } else {
            emitCheckout(profileId, 'failed', { channel: 'google_play', product: oneTimeSku, kind: 'one_time', reason: result.reason });
            checkoutIssue(app, readableCheckoutError(result.reason, 'Покупка сейчас недоступна. Попробуй позже.'));
          }
          return;
        }

        // Google Play RU account -> YooKassa (gated fail-closed by server env GOOGLE_PLAY_RU_YOOKASSA_ENABLED)
        const ykReady = await canUseYooKassaPayment();
        if (!isCurrentCheckout()) return;
        if (!ykReady) {
          checkoutIssue(app, 'Оплата временно недоступна. Попробуй позже.');
          return;
        }
        const checkout = await createYooKassaCheckout({
          kind: planLabel ? 'subscription' : 'one_time',
          productId: (planLabel ?? product) as string,
        });
        if (!isCurrentCheckout()) return;
        if (!checkout.ok) {
          checkoutIssue(app, 'Не удалось открыть оплату. Попробуй позже.');
          return;
        }
        openYooOrder = product && !planLabel
          ? { paymentId: checkout.paymentId, finish: (result) => deliverOneTime(product, result) }
          : null;
        const opened = window.open(checkout.confirmationUrl, '_blank', 'noopener');
        if (!opened) window.location.assign(checkout.confirmationUrl);
        app.setState({ popup: 'payPending', payStage: 0 });
        return;
      }

      if (!canBuyOneTimeProducts()) { handoff('pay'); return; }
      if (planLabel) {
        let sdkStartLogged = false;
        const result = await requestRuStorePayment(profile, planLabel, traceEnabled ? (phase) => {
          if (phase === 'started') sdkStartLogged = true;
          emitCheckout(profileId, phase, { channel: 'rustore', product: planLabel, kind: 'subscription' });
        } : undefined);
        if (!isCurrentCheckout()) return;
        if (!sdkStartLogged) {
          // Preflight returned before native purchase sheet opened: still record start + exact failure/pending reason.
          emitCheckout(profileId, 'started', { channel: 'rustore', product: planLabel, kind: 'subscription' });
          const phase = result.status === 'completed'
            ? 'succeeded'
            : result.status === 'cancelled'
              ? 'cancelled'
              : result.status === 'pending'
                ? 'pending'
                : 'failed';
          emitCheckout(profileId, phase, {
            channel: 'rustore',
            product: planLabel,
            kind: 'subscription',
            reason: 'reason' in result ? result.reason : undefined,
          });
        }
        if (result.status === 'completed') {
          try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
          app.setState({ account: 'plus', owned: true, introRedeemed: true });
          void onPremiumActivated?.().catch(() => undefined);
          app.paid();
        } else if (result.status === 'pending') {
          app.setState({ popup: 'payPending' });
          window.setTimeout(() => isCurrentCheckout() && void restoreRuStorePurchases(profileId).then((restored) => {
            if (!isCurrentCheckout()) return;
            if (restored.some((item) => item.status === 'completed')) {
              try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
              app.setState({ account: 'plus', owned: true, introRedeemed: true, popup: 'paidPlus' });
              void onPremiumActivated?.().catch(() => undefined);
            }
          }).catch(() => undefined), 3000);
        } else if (result.status !== 'cancelled') {
          checkoutIssue(app, readableCheckoutError(result.reason, 'Нет подтверждения оплаты. Если деньги списались, восстанови покупки.'));
        }
        return;
      }
      const oneTimeSku = product as OneTimeProductId;
      emitCheckout(profileId, 'started', { channel: 'rustore', product: oneTimeSku, kind: 'one_time' });
      const result = await buyOneTimeProduct(profileId, oneTimeSku);
      if (!isCurrentCheckout()) return;
      if (result.status === 'completed') {
        emitCheckout(profileId, 'succeeded', { channel: 'rustore', product: oneTimeSku, kind: 'one_time' });
        await deliverOneTime(oneTimeSku, result);
      } else if (result.status === 'pending') {
        emitCheckout(profileId, 'pending', { channel: 'rustore', product: oneTimeSku, kind: 'one_time', reason: result.reason });
        waitForOrder(oneTimeSku, result);
      } else if (result.status === 'cancelled') {
        emitCheckout(profileId, 'cancelled', { channel: 'rustore', product: oneTimeSku, kind: 'one_time' });
      } else {
        emitCheckout(profileId, 'failed', { channel: 'rustore', product: oneTimeSku, kind: 'one_time', reason: result.reason });
        checkoutIssue(app, readableCheckoutError(result.reason, 'Покупка сейчас недоступна. Попробуй позже.'));
      }
    };
    const checkPendingYooKassaOnReturn = () => {
      if (storeChannel !== 'google_play' || playInternationalAuth || document.visibilityState !== 'visible') return;
      const pending = readPendingYooKassaPayment();
      const app = instance.current;
      const profile = currentProfile;
      if (!pending || !app || !profile?.id || profile.isGuest || signingOut) return;
      const view = activeView;
      void pollYooKassaPaymentStatus(pending.paymentId, { intervalMs: 1_500, timeoutMs: 15_000 }).then(async (res) => {
        if (cancelled || signingOut || view !== activeView || instance.current !== app || String(currentProfile?.id) !== String(profile.id)) return;
        if (res.status === 'completed') {
          if (res.paymentId !== pending.paymentId || res.kind !== pending.kind || res.productId !== pending.productId) return;
          if (res.kind === 'subscription') {
            if (!res.entitlement?.isPremium) return;
            try { window.localStorage.setItem('nebo_premium_1rub_redeemed_v1', '1'); } catch {}
            app.setState({ account: 'plus', owned: true, introRedeemed: true, popup: 'paidPlus' });
            void onPremiumActivated?.().catch(() => undefined);
          } else if (res.snapshot) {
            const order = openYooOrder;
            if (order?.paymentId === pending.paymentId) {
              openYooOrder = null;
              await order.finish({ status: 'completed', snapshot: res.snapshot, giftCode: res.giftCode ?? null });
            } else {
              // A cold return has no current payKind. Never dispatch the default Premium action.
              setCachedPurchasesSnapshot(res.snapshot, String(profile.id));
              await refreshOwnedProducts?.();
            }
          }
        } else if (res.status === 'cancelled') {
          app.setState({ popup: null, payStage: 0 });
        }
      }).catch(() => undefined);
    };
    document.addEventListener('visibilitychange', checkPendingYooKassaOnReturn);
    // Notifications: the same native plumbing the old app uses.
    const notifyCleanup: Array<() => void> = [
      () => document.removeEventListener('visibilitychange', checkPendingYooKassaOnReturn),
    ];
    const startNotifications = (profile: UserProfile, refreshSettings: () => void, openDaily: (route: 'today' | 'day-card', app: CanvasInstance) => void) => {
      if (!nativeNotificationsAvailable()) return;
      const accountId = String(profile.id);
      void setNativeNotificationContext({
        accountId, language: getUiLanguage(), isSetup: !!profile.isSetup,
        name: profile.name, birthDate: profile.birthDate, selectedSign: profile.selectedZodiacSign, forecastProfile: profile,
      });
      setNativeNotificationForeground(true);
      const openTap = () => {
        if (!instance.current || cancelled) return;
        void consumeNativeNotificationTap(accountId).then((route) => {
          const app = instance.current;
          if (!route || !app || cancelled) return;
          if (route.startsWith('friend:')) {
            const friendId = route.slice('friend:'.length);
            void loadFriends().then((state) => {
              if (cancelled || String(currentProfile?.id) !== accountId) return;
              const friend = state.friends.find((item) => item.id === friendId);
              if (friend) {
                app.setState({ screen: 'friends', fScr: 'chat', fWho: friend.id, popup: null });
              } else app.setState({ screen: 'friends', fScr: 'list', popup: null });
            }).catch(() => app.setState({ screen: 'friends', fScr: 'list', popup: null }));
            return;
          }
          if (route === 'stories' || route === 'mood') { handoff(route); return; }
          if (route === 'today' || route === 'day-card') { openDaily(route, app); return; }
          const screen = route === 'natal' ? 'mine' : route === 'horoscope' ? 'signs' : route === 'answer' ? 'askAnswer' : 'pair';
          app.setState({ screen, popup: null });
        });
      };
      handlePendingTap = openTap;
      openTap();
      void listenNativeNotificationTap(openTap)?.then((listener) => notifyCleanup.push(() => void listener.remove()));
      const onVisibility = () => {
        const visible = document.visibilityState !== 'hidden';
        setNativeNotificationForeground(visible);
        if (visible) openTap();
      };
      document.addEventListener('visibilitychange', onVisibility);
      notifyCleanup.push(() => document.removeEventListener('visibilitychange', onVisibility));
      const tryOfferNotif = () => {
        if (cancelled) return;
        const st = instance.current?.state as { coach?: number; tour?: boolean } | undefined;
        const tourPending = journey.hasWelcome(profile);
        if (tourPending || (typeof st?.coach === 'number' && st.coach >= 0)) {
          offer = window.setTimeout(tryOfferNotif, 2000);
          return;
        }
        void offerNativeNotificationsOnce(accountId).then(refreshSettings);
      };
      let offer = window.setTimeout(tryOfferNotif, 4000);
      notifyCleanup.push(() => window.clearTimeout(offer));
    };
    const backListener = Capacitor.isNativePlatform()
      ? CapacitorApp.addListener('backButton', () => {
        const app = instance.current;
        if (!app) return;
        if (cancelPurchaseAuth && ['auth', 'email', 'code'].includes(app.state.screen || '')) {
          const cancel = cancelPurchaseAuth;
          cancelPurchaseAuth = null;
          cancel();
          return;
        }
        if (app.state.h28LightboxImg) app.setState({ h28LightboxImg: '', h28LightboxCap: '' });
        else if (app.state.astroAvatarViewerOpen) app.setState({ astroAvatarViewerOpen: false });
        else if (app.state.astroProfileOpen) app.setState({ astroProfileOpen: false });
        else if (app.state.popup === 'signin' && app.lastVals?.pop?.close) app.lastVals.pop.close();
        else if (app.state.popup) app.setState({ popup: null });
        else if (app.lastVals?.bar?.back) app.lastVals.back?.();
        else if (app.state.screen !== 'today') app.setState({ screen: 'today' });
        else void CapacitorApp.exitApp();
      })
      : null;
    const BROWSE_NO_CHART_KEY = 'nebo.canvas.browse_no_chart';
    const readBrowseNoChart = (): boolean => {
      try { return window.localStorage.getItem(BROWSE_NO_CHART_KEY) === '1'; } catch { return false; }
    };
    const writeBrowseNoChart = (on: boolean) => {
      try {
        if (on) window.localStorage.setItem(BROWSE_NO_CHART_KEY, '1');
        else window.localStorage.removeItem(BROWSE_NO_CHART_KEY);
      } catch { /* storage is optional */ }
    };
    const formatMoonSummaryForLang = (day: { phase: number; sign: number }, lang: string) => {
      const illumPct = Math.round(((1 - Math.cos((day.phase * Math.PI) / 180)) / 2) * 100);
      const signsEn = ['in Aries', 'in Taurus', 'in Gemini', 'in Cancer', 'in Leo', 'in Virgo', 'in Libra', 'in Scorpio', 'in Sagittarius', 'in Capricorn', 'in Aquarius', 'in Pisces'];
      const signsEs = ['en Aries', 'en Tauro', 'en Géminis', 'en Cáncer', 'en Leo', 'en Virgo', 'en Libra', 'en Escorpio', 'en Sagitario', 'en Capricornio', 'en Acuario', 'en Piscis'];
      const phaseEn = (ph: number) => (ph < 8 || ph > 352 ? 'New Moon' : ph < 85 ? 'Waxing Crescent' : ph < 95 ? 'First Quarter' : ph < 172 ? 'Waxing Moon' : ph < 188 ? 'Full Moon' : ph < 265 ? 'Waning Moon' : ph < 275 ? 'Last Quarter' : 'Waning Crescent');
      const phaseEs = (ph: number) => (ph < 8 || ph > 352 ? 'Luna nueva' : ph < 85 ? 'Creciente cóncava' : ph < 95 ? 'Cuarto creciente' : ph < 172 ? 'Luna creciente' : ph < 188 ? 'Luna llena' : ph < 265 ? 'Luna menguante' : ph < 275 ? 'Cuarto menguante' : 'Menguante cóncava');
      if (lang === 'en') {
        const signLine = `Moon ${signsEn[day.sign] ?? ''}`.trim();
        return { moonPhase: phaseEn(day.phase), moonSign: signLine, moonIllum: `${illumPct}% lit`, condition: signLine };
      }
      if (lang === 'es') {
        const signLine = `Luna ${signsEs[day.sign] ?? ''}`.trim();
        return { moonPhase: phaseEs(day.phase), moonSign: signLine, moonIllum: `${illumPct}% iluminada`, condition: signLine };
      }
      const signLine = `Луна ${SIGNS_IN[day.sign]}`;
      return { moonPhase: phaseName(day.phase), moonSign: signLine, moonIllum: `Освещена на ${illumPct}%`, condition: signLine };
    };
    const buildLiveMoonDays = (engine: typeof import('astronomy-engine')) => {
      const mskNow = new Date(Date.now() + 3 * 3600000);
      const y = mskNow.getUTCFullYear();
      const m = mskNow.getUTCMonth();
      const firstOfMonth = new Date(Date.UTC(y, m, 1));
      const endOfYearWindow = new Date(Date.UTC(y, m + 12, 1));
      const span = Math.round((endOfYearWindow.getTime() - firstOfMonth.getTime()) / 86400000);
      const rows = buildLunarDays(engine, firstOfMonth, span);
      const moonDays = rows.map((item) => [
        item.day, item.month, item.sign, item.phase, Math.round(((1 - Math.cos((item.phase * Math.PI) / 180)) / 2) * 100),
        item.exact ? (item.exact.q === 0 ? 1 : 2) : 0, item.eclipse ? 1 : 0, 0, item.mercuryRetrograde ? 1 : 0, '', -1, item.sign,
        Math.floor((item.phase / 360) * 29.53) + 1, -1, '', '', item.weekday, item.venusRetrograde ? 1 : 0, Number(item.dayKey.slice(0, 4)),
      ]);
      const todayRow = rows.find((item) => item.day === mskNow.getUTCDate() && item.month === m + 1) ?? rows[0];
      const moonSummary = todayRow ? formatMoonSummaryForLang(todayRow, getUiLanguage()) : undefined;
      return { moonDays, moonSummary, todayRow };
    };
    let renderBrowseNoChart: (profile: UserProfile | null, purchase?: Record<string, unknown> | null) => void = () => undefined;
    let guestProfilePromise: Promise<UserProfile | null> | null = null;
    const cameIn = () => {
      activeView = null;
      cancelPurchaseAuth = null;
      writeBrowseNoChart(false);
      window.location.replace('/');
    };
    const providerSignIn = (
      provider: NativeIdentityProvider,
      failed: (error: unknown) => void,
      app?: CanvasInstance,
    ) => {
      if (provider === 'google') {
        if (!googleSignInAvailable || app?.state.googleSignInBusy) return;
        app?.setState({ googleSignInBusy: true });
      }
      journey.beginSignIn();
      void authenticateWithProvider(provider, 'login')
        .then(result => { if (result && !cancelled) cameIn(); })
        .catch(error => {
          journey.clearSignIn();
          journey.clearPurchase();
          if (!cancelled) failed(error);
        })
        .finally(() => {
          if (provider === 'google' && !cancelled && instance.current === app) app?.setState({ googleSignInBusy: false });
        });
    };
    const renderAccess = (profile: UserProfile | null, startOverride?: 'auth' | 'entry' | 'email', initialToast?: string, cancel?: () => void) => {
      setCanvasReady(true);
      const previous = activeView;
      const isAccess = beginView();
      if (cancel) {
        const resume = cancel;
        cancel = () => {
          if (!isAccess()) return;
          activeView = previous;
          resume();
        };
      }
      cancelPurchaseAuth = cancel ?? null;
      let challengeId = '';
      const citySearch = createBirthCitySearch();
      const fail = (app: CanvasInstance, error: unknown) => {
        app.setState({ authBusy: false });
        const text = readableAuthError(error);
        if (text) app.toast(text);
      };
      const access = {
        cancel: cancel ? () => { cancelPurchaseAuth = null; cancel(); } : undefined,
        provider: (provider: NativeIdentityProvider, app: CanvasInstance) => {
          providerSignIn(provider, error => fail(app, error), app);
        },
        guest: () => {
          if (cancel) { cancelPurchaseAuth = null; cancel(); return; }
          journey.clearPurchase();
          journey.clearSignIn();
          setAuthSessionMode('guest');
          writeBrowseNoChart(true);
          if (profile?.isGuest && profile.id) {
            guestProfilePromise = Promise.resolve(profile);
          } else {
            guestProfilePromise = startGuestAccount().catch(() => null);
          }
          renderBrowseNoChart(profile);
        },
        skip: () => {
          writeBrowseNoChart(true);
          renderBrowseNoChart(profile);
        },
        submit: (mode: string, draft: { email?: string; password?: string; confirm?: string; code?: string }, app: CanvasInstance) => {
          const email = (draft.email ?? '').trim();
          const password = draft.password ?? '';
          const confirm = draft.confirm ?? '';
          if (mode !== 'reset' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) { app.toast(trI18n('Проверь почту: похоже, в ней ошибка')); return; }
          if (mode !== 'forgot' && !password) { app.toast(trI18n('Напиши пароль')); return; }
          if ((mode === 'register' || mode === 'reset') && !meetsMinimumPasswordLength(password)) { app.toast(trI18n('Пароль должен быть не короче 8 символов')); return; }
          if ((mode === 'register' || mode === 'reset') && password !== confirm) { app.toast(trI18n('Пароли не совпадают')); return; }
          if (mode === 'reset' && !/^\d{6}$/u.test((draft.code ?? '').trim())) { app.toast(trI18n('В коде из письма шесть цифр')); return; }
          app.setState({ authBusy: true });
          const done = (patch: Record<string, unknown>) => app.setState({ authBusy: false, ...patch });
          if (mode === 'login') { void loginWithEmailPassword(email, password).then(cameIn).catch((error) => fail(app, error)); return; }
          if (mode === 'register') {
            void registerEmailPassword({ email, password, passwordConfirmation: confirm })
              .then((result) => { challengeId = result.challengeId; done({ screen: 'code', codeTyped: '', codeState: 'idle' }); app.toast(trI18n('Код отправили на почту')); })
              .catch((error) => fail(app, error));
            return;
          }
          if (mode === 'forgot') {
            void requestPasswordReset(email)
              .then((result) => { challengeId = result.challengeId; done({ authMode: 'reset' }); })
              .catch((error) => fail(app, error));
            return;
          }
          void completePasswordReset({ challengeId, code: (draft.code ?? '').trim(), password, passwordConfirmation: confirm }).then(cameIn).catch((error) => fail(app, error));
        },
        verify: (code: string, app: CanvasInstance) => {
          void verifyEmailPasswordRegistration(challengeId, code).then(account => { journey.confirmNewAccount(account); cameIn(); }).catch(() => app.setState({ codeState: 'error' }));
        },
        cities: (text: string, app: CanvasInstance) => {
          citySearch.search(text, (cities) => {
            if (isAccess() && instance.current === app && app.state.screen === 'entry') {
              app.setState({ entCities: cities });
            }
          });
        },
        cancelCitySearch: citySearch.cancel,
        open: (document: 'terms' | 'consent') => {
          window.open(document === 'terms' ? STORE_RELEASE_CONFIG.termsUrl : STORE_RELEASE_CONFIG.consentUrl, '_blank');
        },
        enter: (form: { d: number; m: number; y: number; noTime: boolean; time: string; city: string; pick: BirthCity | null; consent: boolean; name: string; gender: 'male' | 'female' | null }, app: CanvasInstance) => {
          const date = new Date(Date.UTC(form.y, form.m - 1, form.d));
          const badDate = date.getUTCDate() !== form.d || date.getTime() > Date.now();
          const cleanName = form.name.trim();
          const rawTime = form.time.trim();
          const normTime = /^\d:[0-5]\d$/u.test(rawTime) ? `0${rawTime}` : rawTime;
          const badTime = !form.noTime && !/^([01]\d|2[0-3]):[0-5]\d$/u.test(normTime);
          const cleanCity = form.city.trim();
          const lang = getUiLanguage();
          const loc = (ru: string, en: string, es: string) => (lang === 'en' ? en : lang === 'es' ? es : ru);
          const requireExplicitConsent = !playInternationalAuth;
          const fields: Record<string, boolean> = {};
          const missing: string[] = [];
          if (badDate) { fields.date = true; missing.push(loc('дату рождения', 'birth date', 'fecha de nacimiento')); }
          if (!cleanName) { fields.name = true; missing.push(loc('имя', 'name', 'nombre')); }
          if (badTime) { fields.time = true; missing.push(loc('время рождения (или отметь «Не знаю время»)', 'birth time (or check "I don\'t know my birth time")', 'hora de nacimiento (o marca «No sé la hora»)')); }
          if (!cleanCity) { fields.city = true; missing.push(loc('город рождения', 'birth city', 'ciudad de nacimiento')); }
          if (requireExplicitConsent && !form.consent) { fields.consent = true; missing.push(loc('согласие на обработку данных', 'data processing consent', 'consentimiento de datos')); }
          if (missing.length > 0) {
            const msg = missing.length === 1
              ? (fields.date
                ? loc('Проверь дату рождения', 'Check your birth date', 'Revisa tu fecha de nacimiento')
                : fields.name
                  ? loc('Напиши, как тебя зовут', 'Enter your name', 'Escribe tu nombre')
                  : fields.time
                    ? loc('Укажи время в формате ЧЧ:ММ или отметь «Не знаю время»', 'Enter birth time as HH:MM or check "I don\'t know my birth time"', 'Indica la hora como HH:MM o marca «No sé la hora de nacimiento»')
                    : fields.city
                      ? loc('Укажи город рождения', 'Enter your birth city', 'Indica tu ciudad de nacimiento')
                      : loc('Отметь согласие, без него мы не можем посчитать карту', 'Confirm consent so we can calculate your chart', 'Marca el consentimiento para calcular tu carta'))
              : `${loc('Осталось заполнить: ', 'Please fill in: ', 'Falta completar: ')}${missing.join(', ')}`;
            const prevTick = Number((app.state as { entryErrTick?: number }).entryErrTick ?? 0);
            app.setState({ entryErr: msg, entryErrFields: fields, entryErrTick: prevTick + 1 });
            app.toast(msg);
            return;
          }
          citySearch.cancel();
          app.setState({ entryErr: '', entryErrFields: {}, screen: 'calc', calcStep: 0, entCities: [] });
          const steps = window.setInterval(() => app.setState({ calcStep: Math.min(4, Number((app.state as { calcStep?: number }).calcStep ?? 0) + 1) }), 900);
          const ensureAccount = guestProfilePromise
            ? guestProfilePromise.then((acc) => acc ?? profile ?? startGuestAccount())
            : (profile ? Promise.resolve(profile) : startGuestAccount());
          void ensureAccount.then((account) => completeEntry(account, {
            name: cleanName, gender: form.gender,
            birthDate: `${form.y}-${String(form.m).padStart(2, '0')}-${String(form.d).padStart(2, '0')}`,
            birthTime: form.noTime ? '' : normTime, birthPlace: cleanCity, city: form.pick,
          })).then(() => {
            window.clearInterval(steps);
            try {
              if (!window.localStorage.getItem('nebo_premium_offer_seen_v1')) {
                window.localStorage.setItem('nebo_premium_offer_pending_v1', '1');
              }
            } catch {}
            cameIn();
          }).catch((error) => {
            window.clearInterval(steps);
            const msg = readableEntryError(error);
            const prevTick = Number((app.state as { entryErrTick?: number }).entryErrTick ?? 0);
            app.setState({ screen: 'entry', entryErr: msg, entryErrTick: prevTick + 1 });
            app.toast(msg);
          });
        },
      };
      const parts = profile ? parseBirthDate(profile.birthDate) : null;
      const firstName = profile && !profile.isGuest ? (profile.name ?? '').trim().split(/\s+/u)[0] : '';
      const startScreen = startOverride ?? (profile ? 'entry' : 'auth');
      root?.render(
        <CanvasRoot
          key={`access-${startScreen}-${profile?.id ?? 'anonymous'}`}
          onTelemetryView={(snap: CanvasTraceSnapshot) => updateTrace(profile?.id==null ? null : String(profile.id),snap)}
          ref={(app: CanvasInstance | null) => {
            if (!app) citySearch.cancel();
            attachCanvas(app);
            if (app && !(app as unknown as { accessReady?: boolean }).accessReady) {
              (app as unknown as { accessReady?: boolean }).accessReady = true;
              app.setState({ uname: firstName, ...(parts ? { d: parts.day, m: parts.month, y: parts.year, prefill: 'ya' } : {}) });
              if (initialToast) {
                window.setTimeout(() => {
                  if (!cancelled) app.toast(initialToast);
                }, 120);
              }
            }
          }}
          access={access}
          start={startScreen}
          account="guest"
          theme={readPref('theme') ?? undefined}
          lang={readPref('lang') ?? getUiLanguage()}
          ctaVariant={readPref('btnStyle') ?? undefined}
          onPrefs={(prefs: { theme?: string; lang?: string; btnStyle?: string }) => {
            if (prefs.theme) { writePref('theme', prefs.theme); syncHostTheme(element, prefs.theme); }
            if (prefs.lang) { writePref('lang', prefs.lang); setUiLanguage(prefs.lang as Parameters<typeof setUiLanguage>[0]); }
            if (prefs.btnStyle) { writePref('btnStyle', prefs.btnStyle); }
          }}
        />,
      );
    };
    renderAccessRef = renderAccess;
    const signInFromScreen = (
      profile: UserProfile | null,
      method: NativeIdentityProvider | 'email' | 'auth',
      app?: CanvasInstance,
      rawPurchase?: unknown,
      cancel?: (purchase: Record<string, unknown>) => void,
    ) => {
      const purchase = purchaseReturnState(rawPurchase);
      if (purchase) journey.savePurchase(purchase);
      if (method === 'yandex' || method === 'vk' || method === 'google') {
        providerSignIn(method, error => {
          const message = readableAuthError(error);
          if (message) app?.toast(message);
        }, app);
        return;
      }
      const close = purchase && cancel ? () => {
        journey.clearSignIn();
        journey.clearPurchase();
        cancel(purchase);
      } : undefined;
      renderAccess(profile, method === 'email' ? 'email' : 'auth', undefined, close);
    };
    renderBrowseNoChart = (profile: UserProfile | null, purchase?: Record<string, unknown> | null) => {
      const isBrowse = beginView();
      setCanvasReady(true);
      currentProfile = profile;
      const isGuest = !profile?.id || profile.isGuest;
      let accountMode: 'guest' | 'free' | 'plus' = isGuest ? 'guest' : profile.isPremium ? 'plus' : 'free';
      let browsePurchases: string[][] = [];
      if (initialWinter) {
        try {
          if (window.localStorage.getItem('nebo_winter_notice_seen_v1') !== '1') {
            window.localStorage.setItem('nebo_winter_notice_seen_v1', '1');
            window.setTimeout(() => {
              if (!cancelled) instance.current?.toast('Зимнее настроение включено · отключить можно в Настройках');
            }, 1400);
          }
        } catch { /* ignore */ }
      }
      const todayKey = getMoscowTodayKey();
      const cover = pickForecastCover(todayKey);
      const coverObjectPosition = forecastCoverObjectPosition(cover);
      const browseOracle = buildCanvasOracle(() => accountMode === 'plus');
      const browseSignTexts = new Map<string, string | null>();
      let browseFeed: NeboFeedPost[] = [];
      let browseMoonDays: unknown[][] | undefined;
      let browseMoonSummary: { moonPhase: string; moonSign: string; moonIllum: string; condition: string } | undefined;
      let activeProfile: UserProfile | null = profile;
      if (isGuest && guestProfilePromise) {
        void guestProfilePromise.then((resolved) => {
          if (isBrowse() && resolved?.isGuest) { activeProfile = resolved; currentProfile = resolved; }
        }).catch(() => undefined);
      }
      let renderBrowseNow: () => void = () => undefined;
      const browseSignText = (index: number, period: string): string | null => {
        const key = `${index}:${period}`;
        if (browseSignTexts.has(key)) return browseSignTexts.get(key) ?? null;
        browseSignTexts.set(key, null);
        if (period === 'tomorrow') {
          browseSignTexts.set(key, 'Гороскоп на завтра открывается в NEBO Premium.');
          return browseSignTexts.get(key) ?? null;
        }
        if (period === 'week') {
          browseSignTexts.set(key, 'Гороскоп на неделю открывается в NEBO Premium.');
          return browseSignTexts.get(key) ?? null;
        }
        const sign = canvasSignKey(index);
        void getCachedDailySignHoroscope(sign, getMoscowTodayKey(), getUiLanguage(), true)
          .then((reading) => {
            if (cancelled) return;
            if (reading?.text) { browseSignTexts.set(key, reading.text); renderBrowseNow(); return; }
            window.setTimeout(() => browseSignTexts.delete(key), 60000);
          })
          .catch(() => { window.setTimeout(() => browseSignTexts.delete(key), 60000); });
        return null;
      };
      const browseSharePost = async (payload: { title: string; text: string }, app: CanvasInstance) => {
        try {
          if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            await navigator.share({ title: payload.title, text: payload.text });
            return;
          }
        } catch (err) {
          if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') return;
        }
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(payload.text);
            app.toast('Новость скопирована - можно вставить в любой чат');
            return;
          }
        } catch {}
        app.toast('Не получилось открыть окно отправки');
      };
      const buildBrowseReal = (): CanvasRealData & { feed?: NeboFeedPost[] } => ({
        account: accountMode === 'guest' ? 'free' : accountMode,
        signIdx: -1,
        me: { name: isGuest ? 'Гость' : activeProfile?.name || 'Мой аккаунт', sub: '', over: '',
          nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [], chartMissing: true },
        dayCard: buildCanvasDayCard(activeProfile ? String(activeProfile.id) : 'guest'),
        dayRune: buildCanvasDayRune(activeProfile ? String(activeProfile.id) : 'guest'),
        today: {
          dateLine: canvasDateLine(undefined, getUiLanguage()),
          cover: { id: cover.id, url: cover.url, altRu: cover.altRu, focus: cover.focus, objectPosition: coverObjectPosition, moods: cover.moods },
          coverUrl: cover.url,
          coverAlt: cover.altRu,
          coverObjectPosition,
          ...(browseMoonSummary ? { moon: browseMoonSummary } : {}),
        },
        moonDays: browseMoonDays,
        friends: [],
        purchases: browsePurchases,
        feed: browseFeed,
      });
      renderBrowseNow = () => isBrowse() && root?.render(
        <CanvasErrorBoundary key={`browse-${profile?.id ?? 'guest'}`}>
          <CanvasRoot
            accountId={activeProfile?.id}
            avatarStore={canvasAvatar(activeProfile?.id, !!isGuest)}
            saveDisplayName={isGuest ? undefined : (value: string, app: CanvasInstance) =>
              renameProfile(value, app, updated => {
                activeProfile = updated;
                renderBrowseNow();
              })}
            onTelemetryView={(snap: CanvasTraceSnapshot) => updateTrace(activeProfile?.id==null ? null : String(activeProfile.id),snap)}
            key="browse"
            ref={attachCanvas}
            resolveApiUrl={apiUrl}
            noChart={true}
            signIn={(method: NativeIdentityProvider | 'email' | 'auth', app?: CanvasInstance, target?: unknown) =>
              signInFromScreen(activeProfile, method, app, target, saved => renderBrowseNoChart(activeProfile, saved))
            }
            onWelcomeHome={showWelcomeOnHome}
            purchaseStart={purchase}
            guestCheckout={isGuest}
            restorePurchases={restorePurchases}
            redeem={isGuest ? undefined : redeem}
            buy={isGuest ? undefined : (kind: string, label: string, app: CanvasInstance, target: unknown) => {
              if (!activeProfile?.id || activeProfile.isGuest) return;
              // These products need the birth data for the promised result, not for account creation.
              if (['buyNatal', 'season', 'season3', 'year', 'poster'].includes(kind)) {
                journey.savePurchase(target);
                renderAccess(activeProfile, 'entry', 'Сначала добавь данные рождения, чтобы получить этот разбор или постер.');
                return;
              }
              return buy(kind, label, app, target);
            }}
            requestSetup={(reason?: string) => {
              writeBrowseNoChart(false);
              const authReasons = new Set(['signin', 'purchases', 'friends', 'chat']);
              const targetStart: 'auth' | 'entry' =
                reason && authReasons.has(reason) && (!activeProfile || activeProfile.isGuest)
                  ? 'auth'
                  : 'entry';
              renderAccess(activeProfile, targetStart);
            }}
            vr={params.get('vr') ?? 'navN4'}
            homeNov={params.get('homeNov') ?? 'true'}
            forecastCover={params.get('forecastCover') ?? 'photo'}
            natalStyle={params.get('natalStyle') ?? 'b'}
            layout={params.get('layout') ?? 'f'}
            feedStyle={params.get('feedStyle') ?? 'v2'}
            feedTransition={params.get('feedTransition') ?? 't3'}
            heroStyle={params.get('heroStyle') ?? 'default'}
            overlayRoot={shadow}
            nextPage={params.get('nextPage') ?? 'home'}
            start="today"
            account={accountMode}
            pairMode="sign"
            real={buildBrowseReal()}
            feed={browseFeed}
            kpUrl={apiUrl('/api/app/kp-weather')}
            sharePost={browseSharePost}
            feedCommunity={feedCommunity}
            canCommentOnFeed={Boolean(profile?.id && !profile.isGuest)}
            signText={browseSignText}
            ambient={{
              play: (sound: string) => {
                const groups: Record<string, SoundGroup> = { sea: 'sea', rain: 'rain', forest: 'forest', stream: 'stream' };
                const track = tracksOfGroup(groups[sound] ?? 'sea')[0];
                if (track) playSoundscape(track.id);
              },
              pause: pauseAmbient,
              resume: resumeAmbient,
              stop: stopAmbient,
              timer: (minutes: number | null) => setAmbientTimer(minutes),
            }}
            oracle={browseOracle}
            theme={readPref('theme') ?? undefined}
            lang={readPref('lang') ?? getUiLanguage()}
            ctaVariant={readPref('btnStyle') ?? undefined}
            onPrefs={(prefs: { theme?: string; lang?: string; btnStyle?: string }) => {
              if (prefs.theme) { writePref('theme', prefs.theme); syncHostTheme(element, prefs.theme); }
              if (prefs.btnStyle) { writePref('btnStyle', prefs.btnStyle); }
              if (prefs.lang) {
                writePref('lang', prefs.lang);
                setUiLanguage(prefs.lang as Parameters<typeof setUiLanguage>[0]);
                browseSignTexts.clear();
                void loadNeboFeed(14, prefs.lang as Parameters<typeof setUiLanguage>[0]).then((posts) => { if (!cancelled) { browseFeed = posts; setFeedPosts(posts); renderBrowseNow(); } }).catch(() => undefined);
              }
            }}
          />
        </CanvasErrorBoundary>,
      );
      refreshOwnedProducts = async () => {
        if (!isBrowse() || !activeProfile?.id || activeProfile.isGuest) return;
        const snapshot = await refreshPurchases(String(activeProfile.id));
        if (!isBrowse()) return;
        browsePurchases = buildCanvasPurchases(activeProfile, snapshot);
        renderBrowseNow();
      };
      afterPurchase = refreshOwnedProducts;
      onPremiumActivated = async () => {
        if (!isBrowse() || !activeProfile?.id || activeProfile.isGuest) return;
        accountMode = 'plus';
        activeProfile = { ...activeProfile, isPremium: true };
        currentProfile = activeProfile;
        renderBrowseNow();
        await refreshOwnedProducts?.();
      };
      renderBrowseNow();
      restoreRuStoreOnStart(activeProfile, isBrowse);
      if (!profile?.isPremium) {
        try {
          const offerStillActive = window.localStorage.getItem('nebo_premium_1rub_redeemed_v1') !== '1';
          const shownThisLaunch = window.sessionStorage.getItem('nebo_premium_offer_session_v1') === '1';
          if (offerStillActive && !shownThisLaunch) {
            window.setTimeout(() => {
              if (!cancelled && instance.current && !instance.current.state.popup && !['shop', 'plus', 'gift'].includes(instance.current.state.screen || '') && (instance.current.state.coach ?? -1) < 0 && !journey.hasWelcome(currentProfile) && instance.current.state.account !== 'plus') {
                try { window.sessionStorage.setItem('nebo_premium_offer_session_v1', '1'); } catch {}
                instance.current.setState({ popup: 'premiumOffer' });
              }
            }, 1400);
          }
        } catch {}
      }
      void loadNeboFeed(14, getUiLanguage()).then((posts) => {
        if (cancelled) return;
        browseFeed = posts;
        renderBrowseNow();
      }).catch(() => undefined);
      void import('astronomy-engine').then((engine) => {
        if (cancelled) return;
        const live = buildLiveMoonDays(engine);
        browseMoonDays = live.moonDays;
        browseMoonSummary = live.moonSummary;
        renderBrowseNow();
      }).catch(() => undefined);
    };
    const localPreview = process.env.NODE_ENV === 'development' && window.location.pathname === '/canvas' && params.get('preview') === 'local';
    const account = localPreview ? Promise.resolve(null) : loadAccount();
    void account.then(async (loaded) => {
      if (cancelled) return;
      const isDev = process.env.NODE_ENV !== 'production';
      const demo = isDev && window.location.pathname === '/canvas';
      const returnedPurchase = demo ? null : journey.takePurchase(loaded?.profile ?? null);
      if (!demo) void detectFirstSignIn(loaded?.profile ?? null);
      if (!demo && !loaded?.profile.isSetup) {
        if (hasTelegramMiniAppContext()) {
          window.location.replace('/?classic=auth');
          return;
        }
        if (accountLoadBroken) {
          root?.render(
            <div style={{ width: '390px', minHeight: '100vh', padding: '48px 24px', background: '#FFFFFF', color: '#0B0D12', fontFamily: 'Onest, sans-serif', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '14px' }}>
              <img src="/canvas-assets/7645b5dbb1ba45e62382209bfcab9dc2.webp" alt="NEBO" style={{ width: '64px', height: '64px', borderRadius: '18px', boxShadow: '0 8px 24px rgba(15,23,42,.12)' }} />
              <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>Нет связи с NEBO</h2>
              <p style={{ margin: 0, fontSize: '14.5px', color: '#5C6170', lineHeight: 1.48, maxWidth: '300px' }}>Проверь интернет (если включён VPN, попробуй на минуту выключить) и нажми кнопку ниже.</p>
              <button
                type="button"
                onClick={() => {
                  accountLoadBroken = false;
                  window.location.reload();
                }}
                style={{ width: '100%', maxWidth: '280px', height: '48px', marginTop: '6px', border: 0, borderRadius: '999px', background: 'linear-gradient(180deg,#F4CD74 0%,#E2AC43 100%)', boxShadow: '0 14px 28px -16px rgba(170,110,20,.55)', color: '#2A1C02', fontSize: '15px', fontWeight: 700, cursor: 'pointer' }}
              >
                Попробовать снова
              </button>
            </div>,
          );
          return;
        }
        if (returnedPurchase || readBrowseNoChart()) {
          if (returnedPurchase) writeBrowseNoChart(true);
          renderBrowseNoChart(loaded?.profile ?? null, returnedPurchase);
          return;
        }
        // A silent guest made by the first launch still gets to choose how to come in.
        const chooseFirst = !loaded || (loaded.profile.isGuest && getAuthSessionMode() !== 'guest');
        renderAccess(chooseFirst ? null : loaded.profile);
        return;
      }
      const snapshot = localPreview ? await fetch('/api/content/forecast/calendar?preview=local&period=snapshot&sample=' + encodeURIComponent(params.get('sample') || ''))
        .then(response => response.ok ? response.json() : null).catch(() => null) : null;
      if (cancelled) return;
      if (localPreview && !snapshot) {
        root?.render(<p>Для локального просмотра нужна сохранённая карта.</p>);
        return;
      }
      if (snapshot?.today) {
        const cover = pickForecastCover(getMoscowTodayKey(), [snapshot.today.theme, snapshot.today.dayTitle].filter(Boolean).join(' '));
        Object.assign(snapshot.today, { coverUrl: cover.url, coverAlt: cover.altRu, coverObjectPosition: forecastCoverObjectPosition(cover) });
      }
      const isApp = beginView();
      // Saved sign horoscopes only: reading them never starts a generation.
      const signTexts = new Map<string, string | null>();
      let renderNow: () => void = () => undefined;
      const signText = (index: number, period: string): string | null => {
        const key = `${index}:${period}`;
        if (signTexts.has(key)) return signTexts.get(key) ?? null;
        signTexts.set(key, null);
        const sign = canvasSignKey(index);
        const today = getMoscowTodayKey();
        if (!loaded) return null;
        if (period === 'tomorrow' && !loaded.profile.isPremium) {
          signTexts.set(key, 'Гороскоп на завтра открывается в NEBO Premium.');
          return signTexts.get(key) ?? null;
        }
        const tomorrow = new Date(Date.parse(`${today}T12:00:00Z`) + 86400000).toISOString().slice(0, 10);
        const activeLang = getUiLanguage();
        const request: Promise<{ text?: string } | null> = period === 'week'
          ? getCachedWeeklySignHoroscope(sign, getMoscowIsoWeekKey(), activeLang, true)
          : period === 'tomorrow'
            ? getCachedDailySignHoroscope(sign, tomorrow, activeLang, true)
            : getCachedDailySignHoroscope(sign, today, activeLang, true);
        void request
          .then((reading) => {
            if (cancelled) return;
            if (reading?.text) { signTexts.set(key, reading.text); renderNow(); return; }
            window.setTimeout(() => signTexts.delete(key), 60000);
          })
          .catch(() => { window.setTimeout(() => signTexts.delete(key), 60000); });
        return null;
      };
      // A point of the chart explained from this person's own chart.
      const pointKeys: Record<string, string> = { asc: 'ascendant', dsc: 'descendant', node: 'northNode', snode: 'southNode' };
      const chartsByKey = new Map<string, NatalChartData>();
      let primaryChartId: number | null = null;
      const explainPoint = (whoKey: string, point: string): string | null => {
        const chart = whoKey === 'me' ? loaded?.chart : chartsByKey.get(whoKey);
        if (!chart) return null;
        try {
          const explanation = explainMapSelection(chart as never, { kind: 'point', id: pointKeys[point] ?? point }) as { meaning?: string } | null;
          return explanation?.meaning || null;
        } catch {
          return null;
        }
      };
      // Theme and language chosen on the profile stay after a restart.
      syncHostTheme(element, readPref('theme') ?? (loaded?.profile.theme === 'dark' ? 'dark' : undefined));
      const onPrefs = (prefs: { theme?: string; lang?: string; winter?: boolean; btnStyle?: string }) => {
        if (prefs.theme) { writePref('theme', prefs.theme); syncHostTheme(element, prefs.theme); }
        if (prefs.btnStyle) { writePref('btnStyle', prefs.btnStyle); }
        if (prefs.lang) {
          const nextLang = prefs.lang as Parameters<typeof setUiLanguage>[0];
          writePref('lang', nextLang);
          setUiLanguage(nextLang);
          signTexts.clear();
          if (loaded) {
            loaded.real = buildCanvasRealData(loaded.profile, loaded.chart, nextLang);
            today = { ...today, dateLine: canvasDateLine(undefined, nextLang) };
            clearPersonalForecastSessionCache();
            clearNatalUnifiedReadingCache();
            if (nativeNotificationsAvailable()) {
              void setNativeNotificationContext({
                accountId: String(loaded.profile.id),
                language: nextLang,
                isSetup: !!loaded.profile.isSetup,
                name: loaded.profile.name,
                birthDate: loaded.profile.birthDate,
                selectedSign: loaded.profile.selectedZodiacSign,
                forecastProfile: loaded.profile,
              });
            }
          }
          void loadNeboFeed(14, nextLang).then((posts) => {
            if (!cancelled) { feed = posts; setFeedPosts(posts); renderNow(); }
          }).catch(() => undefined);
          if (todayMoonDay) moon = formatMoonSummaryForLang(todayMoonDay, nextLang);
          triggerRefreshToday?.();
          renderNow();
        }
        if (typeof prefs.winter === 'boolean') {
          writePref('winter', prefs.winter ? 'on' : 'off');
          setWinterMode(prefs.winter);
          mount.classList.toggle('nb-winter-on', prefs.winter);
        }
      };
      // Compatibility of two real charts: calculated on the server, no AI.
      const pairResults = new Map<string, { status: 'loading' | 'ready' | 'error'; preview?: CompatibilityPreview }>();
      const contextOf: Record<string, RelationshipContext> = { general: 'relationship', romance: 'romance', relationship: 'relationship', ex: 'ex', friendship: 'friendship', family: 'family', work: 'work', boss: 'work', business: 'work' };
      const personOf = (key: string): CompatibilityPreviewPerson | null => {
        if (key === 'me') return primaryChartId != null ? { source: 'saved', chartId: primaryChartId } : { source: 'birth', name: loaded?.profile.name, date: loaded?.profile.birthDate, place: loaded?.profile.birthPlace };
        if (!people.some(person => person.key === key)) return null;
        return { source: 'saved', chartId: Number(key.slice('chart'.length)) };
      };
      const pairPreview = (a: string, b: string, context: string) => {
        const key = `${a}|${b}|${context}`;
        const known = pairResults.get(key);
        if (known) return known;
        const first = personOf(a);
        const second = b ? personOf(b) : null;
        if (!first || !second || !loaded) return { status: 'error' as const };
        const entry = { status: 'loading' as const };
        pairResults.set(key, entry);
        void getCompatibilityPreview(loaded.profile, first, second, contextOf[context] ?? 'relationship')
          .then((preview) => { if (isApp() && pairResults.get(key) === entry) pairResults.set(key, { status: 'ready', preview }); })
          .catch(() => { if (isApp() && pairResults.get(key) === entry) pairResults.set(key, { status: 'error' }); })
          .finally(() => { if (isApp()) renderNow(); });
        return entry;
      };
      // Friends and messages: the same service as the old screen.
      let friends: NonNullable<CanvasRealData['friends']> = [];
      let friendCode = '';
      let soundFailed = false;
      notifyCleanup.push(subscribeAmbient(() => {
        const failed = getAmbientState().error;
        if (failed && !soundFailed) instance.current?.toast('Не получилось включить звук. Проверь интернет и попробуй ещё раз.');
        soundFailed = failed;
      }));
      notifyCleanup.push(stopAmbient);
      const ambient = {
        play: (sound: string) => {
          const groups: Record<string, SoundGroup> = { sea: 'sea', rain: 'rain', forest: 'forest', stream: 'stream' };
          const track = tracksOfGroup(groups[sound] ?? 'sea')[0];
          if (track) playSoundscape(track.id);
        },
        pause: pauseAmbient,
        resume: resumeAmbient,
        stop: stopAmbient,
        timer: (minutes: number | null) => setAmbientTimer(minutes),
      };
      const copyText = (text: string, app: CanvasInstance) => {
        void navigator.clipboard?.writeText(text).then(() => app.toast('Скопировано')).catch(() => app.toast(text));
      };
      const applyFriends = (state: FriendsState) => {
        friendCode = state.code;
        const mySign = sunSignFromDate(loaded?.profile.birthDate);
        friends = state.friends.map((friend) => {
          const sign = friend.birthDate ? sunSignFromDate(friend.birthDate) : null;
          return {
            id: friend.id, name: friend.name, sign: sign ? (SIGN_NOMINATIVE_RU[sign] ?? '') : '', last: friend.lastMessage?.body ?? '',
            match: mySign && sign ? `${getCompatScore(mySign, sign).overall}%` : '', unread: friend.unread,
          };
        });
      };
      let peopleRequest = 0;
      const reloadPeople = async (initial?: ChartListItem[]) => {
        if (!loaded || !isApp()) return;
        const request = ++peopleRequest;
        const charts = initial ?? (await getCharts(String(loaded.profile.id), { repairPrimary: false })).charts;
        if (!isApp() || request !== peopleRequest) return;
        primaryChartId = getSelfChart(charts)?.id ?? null;
        people = buildCanvasPeople(charts);
        chartsByKey.clear();
        pairResults.clear();
        charts.forEach(chart => { if (chart.chart_data) chartsByKey.set(`chart${chart.id}`, chart.chart_data); });
        renderNow();
      };
      const chartAdd = (draft: { name?: string; date?: string; time?: string; place?: string }, app: CanvasInstance) => {
        const name = (draft.name ?? '').trim();
        const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(draft.date ?? '');
        const birth = match ? new Date(Date.UTC(+match[3], +match[2] - 1, +match[1])) : null;
        const validDate = !!match && !!birth && birth.getUTCDate() === +match[1] && birth.getUTCMonth() === +match[2] - 1 && birth.getTime() <= Date.now();
        const time = (draft.time ?? '').trim();
        const place = (draft.place ?? '').trim();
        if (!name) { app.toast('Напиши имя человека'); return; }
        if (!validDate) { app.toast('Проверь дату: день, месяц и год'); return; }
        if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { app.toast('Проверь время: часы и минуты, например 14:30'); return; }
        if (!place) { app.toast('Напиши город рождения'); return; }
        if (!loaded) return;
        app.setState({ addBusy: true });
        void createChart(String(loaded.profile.id), {
          name, birthDate: `${match![3]}-${match![2]}-${match![1]}`, birthTime: time, birthTimeMode: time ? 'exact' : 'unknown',
          birthTimeUncertaintyMinutes: null, birthPlace: place, language: 'ru', relationLabel: null,
        }).then(async (chart) => {
          await reloadPeople();
          (app as unknown as { addDraft?: unknown }).addDraft = {};
          app.setState({ addBusy: false, popup: null, screen: 'mine', seg: 'natal', chartOf: `chart${chart.id}` });
          app.toast('Карта добавлена');
        }).catch((error: Error) => {
          app.setState({ addBusy: false });
          const fallbackMsg = 'Не получилось посчитать карту. Проверь город и попробуй ещё раз.';
          const raw = /[а-яё]/i.test(error.message) ? error.message : fallbackMsg;
          const localized = getUiLanguage() === 'ru' ? raw : (trI18n(raw) !== raw ? trI18n(raw) : trI18n(fallbackMsg));
          app.toast(localized);
        });
      };
      const chartDelete = (key: string, app: CanvasInstance) => {
        const id = Number(String(key).replace('chart', ''));
        if (!loaded || !Number.isSafeInteger(id) || id <= 0) return;
        void deleteChart(id, String(loaded.profile.id)).then(async () => {
          await reloadPeople();
          app.setState({ popup: null, chartOf: 'me' });
          app.toast('Карта удалена');
        }).catch(() => { app.setState({ popup: null }); app.toast('Не получилось удалить карту. Попробуй ещё раз.'); });
      };
      const friendAdd = (code: string, app: CanvasInstance) => {
        if (!code.trim()) { app.toast('Введи код друга'); return; }
        void addFriend(code.trim())
          .then((state) => { applyFriends(state); app.setState({ fScr: 'list' }); app.toast('Друг добавлен'); if (!cancelled) renderNow(); })
          .catch((error: Error) => app.toast(friendErrorText(error.message)));
      };
      const chats = new Map<string, FriendMessage[]>();
      let activeChat = '';
      const refreshChat = (id: string) => {
        void loadMessages(id).then(({ messages }) => { chats.set(id, messages); if (!cancelled) renderNow(); }).catch(() => undefined);
      };
      const chatPoll = window.setInterval(() => { if (activeChat && document.visibilityState !== 'hidden') refreshChat(activeChat); }, 6000);
      notifyCleanup.push(() => window.clearInterval(chatPoll));
      const clock = (at: string) => new Date(at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const friendMessages = (id: string, open: boolean) => {
        const nextActive = open ? id : '';
        if (nextActive && nextActive !== activeChat) refreshChat(nextActive);
        activeChat = nextActive;
        return (chats.get(id) ?? []).map((message) => [message.mine ? 'out' : 'in', message.kind === 'card' ? '' : message.body, clock(message.at), message.kind === 'card' ? [message.payload?.kicker ?? '', message.payload?.title ?? message.body] : undefined]);
      };
      const friendSend = (id: string, body: string) => {
        void postMessage(id, body)
          .then(({ message }) => { chats.set(id, [...(chats.get(id) ?? []), message]); if (!cancelled) renderNow(); })
          .catch((error: Error) => instance.current?.toast(friendErrorText(error.message)));
      };
      let notif: CanvasRealData['notif'] = null;
      let purchases: string[][] = [];
      let year: CanvasRealData['year'];
      let yearError = false;
      let yearAiLoaded = false;
      let yearAiRequested = false;
      const applyYearAiData = (aiData: { year?: number; rows?: string[][]; best?: string[][] } | null) => {
        if (cancelled || !aiData || !Array.isArray(aiData.rows) || aiData.rows.length < 12) return;
        yearAiLoaded = true;
        const prevYear = year;
        const aiView = {
          rows: aiData.rows,
          best: Array.isArray(aiData.best) && aiData.best.length ? aiData.best : (prevYear?.best || []),
          forCalendarYear: (calYear: number) => {
            if (calYear === (aiData.year || 2027)) {
              return {
                rows: aiData.rows!,
                best: Array.isArray(aiData.best) && aiData.best.length ? aiData.best! : (prevYear?.best || []),
              };
            }
            return prevYear?.forCalendarYear ? prevYear.forCalendarYear(calYear) : { rows: aiData.rows!, best: aiData.best || [] };
          },
        };
        year = aiView as CanvasRealData['year'];
        renderNow();
      };
      const ensureYearAiGenerated = () => {
        if (cancelled || yearAiLoaded || yearAiRequested || localPreview || !loaded || loaded.profile.isGuest) return;
        yearAiRequested = true;
        void apiFetch('/api/content/forecast/year?year=2027', { method: 'GET' })
          .then((r) => (r.ok ? r.json() : null))
          .then(applyYearAiData)
          .catch(() => { yearAiRequested = false; });
      };
      const prepareYear = (engine: typeof import('astronomy-engine')) => {
        if (cancelled) return;
        try {
          year = buildCanvasYear(engine, loaded?.profile ?? {}, loaded?.chart ?? snapshot?.chart);
        } catch { yearError = true; }
        renderNow();
        // On startup only read cached 2027 AI text (fast); full generation runs lazily when opening «Год вперёд».
        if (!localPreview && (!loaded || loaded.profile.isGuest)) return;
        const yearReq = localPreview
          ? fetch('/api/content/forecast/year?preview=local&year=2027', { credentials: 'include' })
          : apiFetch('/api/content/forecast/year?year=2027&cacheOnly=1', { method: 'GET' });
        void yearReq
          .then((r) => (r.ok ? r.json() : null))
          .then(applyYearAiData)
          .catch(() => undefined);
      };
      let productState: Partial<CanvasRealData> = {};
      let natalOwned = false;
      const reloadPurchases = async () => {
        if (!loaded?.profile.id || !isApp()) return;
        const snapshot = await refreshPurchases(String(loaded.profile.id));
        if (!isApp()) return;
        esoAccess = hasEsoAccess(snapshot);
        natalOwned = Boolean(snapshot.natalFull);
        productState = { natalFull: natalOwned, yearAhead: Boolean(snapshot.yearAhead), seasonAheadUntil: snapshot.seasonAheadUntil, astroUntil: snapshot.astroUntil ?? null, spreadCredits: snapshot.spreadCredits ?? 0, pendingSpreadKind: readOracleCreditOperation(String(loaded.profile.id))?.kind, questionCredits: snapshot.questionCredits ?? 0, personCredits: snapshot.personCredits ?? 0, posterCredits: snapshot.posterCredits ?? 0, posterPreview: posterSample(), posterPreviews: posterSamples() };
        purchases = buildCanvasPurchases(loaded.profile, snapshot);
        if (!cancelled) renderNow();
      };
      const canonicalChart = () => (loaded?.chart && isCanonicalNatalChart(loaded.chart) ? (loaded.chart as unknown as NatalChartDataV2) : null);
      const posterLines = () => ({ name: loaded?.profile.name || '', birth: String(loaded?.real.me.sub ?? '') });
      let posterCache: Record<PosterStyle, string> | undefined;
      const posterSamples = (): Record<PosterStyle, string> | undefined => {
        const chart = canonicalChart();
        if (!chart) return undefined;
        if (!posterCache) {
          try {
            const out = {} as Record<PosterStyle, string>;
            for (const st of POSTER_STYLES) {
              out[st.id] = drawPoster(chart, posterLines(), 640, true, st.id).toDataURL('image/jpeg', 0.82);
            }
            posterCache = out;
          } catch {
            posterCache = undefined;
          }
        }
        return posterCache;
      };
      const posterSample = (): string | undefined => posterSamples()?.light;
      const downloadPoster = async (rawStyle: string, app: CanvasInstance) => {
        const chart = canonicalChart();
        if (!chart) {
          app.toast('Сначала заполни дату рождения в профиле');
          return;
        }
        const style: PosterStyle = (rawStyle === 'night' || rawStyle === 'gold' || rawStyle === 'graphite') ? rawStyle : 'light';
        try {
          await savePoster(drawPoster(chart, posterLines(), 2480, false, style), `nebo-poster-${style}.png`);
          await apiFetch('/api/me/purchases', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'use_poster' }) }).catch(() => undefined);
          await reloadPurchases().catch(() => undefined);
          app.setState({ popup: 'paid', paidWhat: 'poster' });
        } catch {
          app.toast('Не получилось сохранить файл постера. Попробуй ещё раз.');
        }
      };

      const useOracleCredit = async (kind: OracleCreditKind, spreadId: string, app: CanvasInstance) => {
        const userId = String(loaded?.profile.id || '');
        if (!userId || loaded?.profile.isGuest || app !== instance.current) return false;
        const pending = startOracleCreditOperation(userId, kind, spreadId);
        if (pending.kind !== kind) {
          app.toast(pending.kind === 'tarot' ? 'Сначала продолжи расклад Таро.' : 'Сначала продолжи расклад рун.');
          return false;
        }
        try {
          const used = await spendSpreadCredit(userId, pending.id);
          if (cancelled || app !== instance.current || String(loaded?.profile.id) !== userId) return false;
          if (!used) {
            clearOracleCreditOperation(userId, pending.id);
            await reloadPurchases().catch(() => undefined);
            renderNow();
            app.toast('Расклады закончились. Проверь остаток в магазине.');
            return false;
          }
          productState = { ...productState, pendingSpreadKind: pending.kind };
          renderNow();
          return { spreadId: pending.spreadId, done: () => {
            clearOracleCreditOperation(userId, pending.id);
            void reloadPurchases().then(renderNow).catch(() => undefined);
          }};
        } catch {
          if (!cancelled) {
            productState = { ...productState, pendingSpreadKind: pending.kind };
            renderNow();
          }
          throw new Error('SPREAD_CREDIT_STATUS_UNKNOWN');
        }
      };
      refreshOwnedProducts = reloadPurchases;
      onPremiumActivated = async () => {
        if (!loaded || !isApp()) return;
        const ownerId = String(loaded.profile.id);
        const fresh = await getProfile({ maxAttempts: 2 }).catch(() => null);
        if (!isApp() || String(currentProfile?.id) !== ownerId || (fresh && String(fresh.id) !== ownerId)) return;
        if (fresh) {
          loaded.profile = fresh;
          currentProfile = fresh;
          loaded.real = buildCanvasRealData(fresh, loaded.chart, getUiLanguage());
        } else {
          loaded.profile = { ...loaded.profile, isPremium: true };
          currentProfile = loaded.profile;
        }
        await reloadPurchases().catch(() => undefined);
      };
      afterPurchase = async (product) => {
        await reloadPurchases().catch(() => undefined);
        if (!isApp()) return;
        if (product === 'natal_full') {
          const value = await ensureNatalUnifiedReading({ userId: String(loaded?.profile.id), chartData: loaded?.chart as NatalChartData, language: getUiLanguage(), tier: 'premium' }).catch(() => null);
          if (value) reading = value;
        }
        if (product === 'poster_sky') {
          const chart = canonicalChart();
          if (!chart) throw new Error('POSTER_CHART_MISSING');
          const rawTheme = (instance.current?.state as { posterTheme?: string } | undefined)?.posterTheme;
          const style: PosterStyle = (rawTheme === 'night' || rawTheme === 'gold' || rawTheme === 'graphite') ? rawTheme : 'light';
          await savePoster(drawPoster(chart, posterLines(), 2480, false, style), `nebo-poster-${style}.png`);
          await apiFetch('/api/me/purchases', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'use_poster' }) }).catch(() => undefined);
          await reloadPurchases().catch(() => undefined);
        }
        renderNow();
      };
      // The full reading of a pair: the same paid reading as the old screen.
      const pairFull = (a: string, b: string, context: string, app: CanvasInstance) => {
        const first = personOf(a);
        const second = b ? personOf(b) : null;
        if (!loaded || !first || !second) return;
        app.toast('Готовим полный разбор, это займёт до минуты');
        void calculateExtendedSynastry(
          loaded.profile, second.name ?? '', second.date ?? '', undefined, second.place,
          BACKEND_CONTEXT[contextOf[context] ?? 'relationship'], second.chartId, first.chartId,
          { name: first.name ?? '', date: first.date ?? '', place: first.place, source: first.source },
        ).then((result) => {
          const typed = result as unknown as { storyParagraphs?: Array<{ text: string }>; summary?: string };
          const paragraphs = typed.storyParagraphs?.map((paragraph) => paragraph.text).filter(Boolean) ?? String(typed.summary ?? '').split(/\n\s*\n/u).filter(Boolean);
          app.setState({ screen: 'chapter', chOpen: { title: 'Полный разбор пары', sub: 'По вашим двум картам', paras: paragraphs, locked: false } });
          void reloadPurchases().catch(() => undefined);
        }).catch(() => app.toast('Сейчас не получилось подготовить разбор. Покупка сохранена, попробуй ещё раз позже.'));
      };
      const refreshNotif = () => {
        if (!loaded?.profile.id || !nativeNotificationsAvailable()) return;
        void getNativeNotificationSettings(String(loaded.profile.id)).then((value) => {
          if (!cancelled) { notif = value; renderNow(); }
        }).catch(() => undefined);
      };
      const saveNotif = async (_key: string, enabled: boolean, app: CanvasInstance) => {
        if (!loaded?.profile.id || !nativeNotificationsAvailable()) return;
        try {
          if (enabled && notif?.permission === 'denied') await openNativeNotificationSettings();
          else await saveNativeNotificationSettings(String(loaded.profile.id), { enabled }, enabled);
        } catch {
          app.toast('Не получилось включить уведомления. Проверь настройки Android.');
        }
        refreshNotif();
      };
      const testPush = async (app: CanvasInstance) => {
        const ok = await sendNativeTestNotification();
        app.toast(ok ? 'Тестовый пуш отправлен. Смотри шторку уведомлений.' : 'Android не показал пуш. Включи уведомления NEBO в настройках телефона.');
      };
      const openBackground = async (app: CanvasInstance) => {
        const ok = await openNativeBackgroundSettings();
        if (!ok) app.toast('Открой настройки телефона: Приложения, NEBO, Автозапуск и Батарея без ограничений.');
      };
      const refreshNotifOnReturn = () => { if (document.visibilityState === 'visible') refreshNotif(); };
      document.addEventListener('visibilitychange', refreshNotifOnReturn);
      notifyCleanup.push(() => document.removeEventListener('visibilitychange', refreshNotifOnReturn));
      // Questions about the chart: the same service and limits as the old screen.
      const ask: { question: string; answer: string; error: string; sending: boolean; remaining: number | null } = { question: '', answer: '', error: '', sending: false, remaining: null };
      const askState = () => ask;
      const applySnapshot = (snapshot: NatalQuestionSnapshot) => {
        const lastQuestion = snapshot.messages.filter((message) => message.role === 'user').at(-1);
        const lastAnswer = snapshot.messages.filter((message) => message.role === 'assistant').at(-1);
        ask.question = lastQuestion?.text ?? '';
        ask.answer = lastAnswer?.text ?? '';
        ask.remaining = snapshot.usage.remaining;
      };
      const askQuestion = (question: string) => {
        if (!loaded?.profile.id) return;
        if (!loaded.profile.isPremium && !productState.questionCredits) { instance.current?.setState({ popup: 'packs' }); return; }
        if (ask.sending) return;
        Object.assign(ask, { question, answer: '', error: '', sending: true });
        renderNow();
        const accountId = String(loaded.profile.id);
        void askNatalQuestion(accountId, question)
          .then((snapshot) => {
            applySnapshot(snapshot);
            const answer = snapshot.messages.findLast((message) => message.role === 'assistant');
            if (answer) notifyNativeResultReady(accountId, 'answer', String(answer.id), true);
          })
          .catch(() => { ask.error = 'Сейчас не получилось ответить. Попробуй ещё раз чуть позже.'; })
          .finally(() => { ask.sending = false; if (!cancelled) renderNow(); });
      };
      if (loaded?.profile.id && loaded.profile.isPremium) void loadNatalQuestionSnapshot(String(loaded.profile.id)).then((snapshot) => { applySnapshot(snapshot); if (!cancelled) renderNow(); }).catch(() => undefined);
      // Canvas messages that stand for a real action.
      const toastAction = (text: string, app: CanvasInstance): boolean => {
        if (text === 'Откроем подписки в Google Play') {
          void openGooglePlaySubscriptionManagement().then((opened) => {
            if (!opened) window.open('https://play.google.com/store/account/subscriptions?package=ru.tvoygoroskop.app', '_blank', 'noopener');
          }).catch(() => app.toast('Подписками можно управлять в Google Play.'));
          return true;
        }
        if (text === 'Откроем подписки в RuStore') { void openRuStoreSubscriptionManagement().catch(() => app.toast('Подписками можно управлять в приложении RuStore.')); return true; }
        if (text === 'Откроем чат поддержки') {
          const supportEmail = STORE_RELEASE_CONFIG.supportEmail;
          if (supportEmail && !supportEmail.includes('[')) {
            window.open(`mailto:${supportEmail}?subject=NEBO%20%D0%9F%D0%BE%D0%B4%D0%B4%D0%B5%D1%80%D0%B6%D0%BA%D0%B0`, '_blank');
          } else {
            window.open(STORE_RELEASE_CONFIG.termsUrl, '_blank', 'noopener');
          }
          return true;
        }
        if (text === 'Спасибо, прочитаем') { return false; }
        if (text === 'Спасибо! Отчёт ушёл разработчикам') reportClientError('canvas_error_screen', new Error('reported by user'));
        return false;
      };
      // «Как посчитана карта» for the chart that is open.
      const proofFor = (whoKey: string) => {
        const chart = whoKey === 'me' ? loaded?.chart : chartsByKey.get(whoKey);
        if (!chart) return null;
        try {
          const uiLang = getUiLanguage();
          const proof = buildCalculationProof(chart as never, whoKey === 'me' ? (loaded?.profile.name ?? '') : '', uiLang === 'ru' ? 'ru' : 'en');
          const noTimeLabel = uiLang === 'en' ? 'no birth time' : uiLang === 'es' ? 'sin hora' : 'без времени';
          const lbl = uiLang === 'en'
            ? ['Date', 'Time', 'Place', 'Coordinates', 'Zodiac & houses']
            : uiLang === 'es'
              ? ['Fecha', 'Hora', 'Lugar', 'Coordenadas', 'Zodíaco y casas']
              : ['Дата', 'Время', 'Место', 'Координаты', 'Зодиак и дома'];
          const rows = [
            [lbl[0], proof.localDate],
            [lbl[1], [proof.localTime ?? noTimeLabel, proof.utcOffsetText ? `(${proof.utcOffsetText})` : ''].filter(Boolean).join(' ')],
            [lbl[2], proof.place],
            [lbl[3], `${proof.latitude.toFixed(2)}°, ${proof.longitude.toFixed(2)}°`],
            [lbl[4], [proof.zodiac, proof.houseSystem].filter(Boolean).join(', ')],
          ];
          return { rows, text: rows.map(([label, value]) => `${label}: ${value}`).join('\n') };
        } catch {
          return null;
        }
      };
      const proofCopy = (text: string, app: CanvasInstance) => {
        if (navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(text).then(() => app.toast('Данные скопированы')).catch(() => app.toast('Данные скопированы'));
        } else {
          app.toast('Данные скопированы');
        }
      };
      const proofOpen = () => { window.open('https://www.astro.com/horoscope', '_blank', 'noopener'); };
      let esoAccess = false;
      const oracle = buildCanvasOracle(() => Boolean(loaded?.profile.isPremium) || esoAccess);
      void reloadPurchases().catch(() => undefined);
      restoreRuStoreOnStart(loaded?.profile ?? null, isApp);
      refreshNotif();
      const sharePost = async (payload: { title: string; text: string }, app: CanvasInstance) => {
        try {
          if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            await navigator.share({ title: payload.title, text: payload.text });
            return;
          }
        } catch (err) {
          if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
            return;
          }
        }
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(payload.text);
            app.toast('Новость скопирована - можно вставить в любой чат');
            return;
          }
        } catch {}
        app.toast('Не получилось открыть окно отправки');
      };
      let purchaseStart = returnedPurchase;
      const render = (real: (CanvasRealData & { feed?: NeboFeedPost[] }) | null) => isApp() && root?.render(
        <CanvasErrorBoundary key={`account-${loaded?.profile.id ?? 'preview'}`}>
        <CanvasRoot
          key="app"
          accountId={loaded?.profile.id}
          avatarStore={canvasAvatar(loaded?.profile.id, !loaded || !!loaded.profile.isGuest)}
          saveDisplayName={loaded && !loaded.profile.isGuest ? (value: string, app: CanvasInstance) =>
            renameProfile(value, app, updated => {
              loaded.profile = updated;
              loaded.real = buildCanvasRealData(updated, loaded.chart, getUiLanguage());
              renderNow();
            }) : undefined}
          onTelemetryView={real ? (snap: CanvasTraceSnapshot) => {
            updateTrace(loaded?.profile.id==null ? null : String(loaded.profile.id),snap);
            if (snap.screen === 'year') ensureYearAiGenerated();
          } : undefined}
          ref={attachCanvas}
          resolveApiUrl={apiUrl}
          signIn={real ? ((method: NativeIdentityProvider | 'email' | 'auth', app?: CanvasInstance, target?: unknown) =>
            signInFromScreen(loaded?.profile ?? null, method, app, target, saved => {
              purchaseStart = saved;
              renderNow();
            })) : undefined}
          purchaseStart={purchaseStart}
          onWelcomeHome={showWelcomeOnHome}
          guestCheckout={Boolean(loaded?.profile.isGuest)}
          handoff={real ? handoff : undefined}
          buy={real ? buy : undefined}
          useOracleCredit={real ? useOracleCredit : undefined}
          vr={params.get('vr') ?? 'navN4'}
          homeNov={params.get('homeNov') ?? 'true'}
          forecastCover={params.get('forecastCover') ?? 'photo'}
          natalStyle={params.get('natalStyle') ?? 'b'}
          layout={params.get('layout') ?? 'f'}
          feedStyle={params.get('feedStyle') ?? 'v2'}
          feedTransition={params.get('feedTransition') ?? 't3'}
          heroStyle={params.get('heroStyle') ?? 'default'}
          nextPage={params.get('nextPage') ?? 'home'}
          start={params.get('start') ?? (real?.me.chartMissing && !loaded?.initialCharts ? 'error' : 'today')}
          noChart={!!real?.me.chartMissing}
          profileSetup={loaded?.profile.isSetup}
          requestSetup={loaded && real?.me.chartMissing ? () => renderAccess(loaded.profile, 'entry') : undefined}
          popup={params.get('popup') ?? undefined}
          account={real?.account ?? (demo ? params.get('account') ?? undefined : undefined)}
          real={real}
          feed={feed}
          kpUrl={apiUrl('/api/app/kp-weather')}
          sharePost={sharePost}
          feedCommunity={feedCommunity}
          canCommentOnFeed={Boolean(currentProfile?.id && !currentProfile.isGuest)}
          signText={signText}
          overlayRoot={shadow}
          localCalendar={localPreview}
          editorialView={localPreview && params.get('review') === 'editor'}
          previewDay={localPreview ? params.get('asOf') : null}
          previewBanner={localPreview ? params.get('banner') : null}
          yearPicker={params.get('yearPicker') ?? 'seasons'}
          localToday={snapshot?.today}
          bannerUserId={loaded?.profile.id}
          localYear={localPreview ? year : undefined}
          yearError={yearError}
          ambient={real ? ambient : undefined}
          friendAdd={real ? friendAdd : undefined}
          chartAdd={real ? chartAdd : undefined}
          chartDelete={real ? chartDelete : undefined}
          copyText={real ? copyText : undefined}
          pairFull={real ? pairFull : undefined}
          toastAction={real ? toastAction : undefined}
          requestReview={real ? (() => {
            if (storeChannel === 'google_play') {
              window.open('https://play.google.com/store/apps/details?id=ru.tvoygoroskop.app', '_blank', 'noopener');
              return;
            }
            void requestStoreReviewNow();
          }) : undefined}
          proofFor={real ? proofFor : undefined}
          proofCopy={real ? proofCopy : undefined}
          proofOpen={real ? proofOpen : undefined}
          askQuestion={real ? askQuestion : undefined}
          askState={real ? askState : undefined}
          redeem={real ? redeem : undefined}
          restorePurchases={real ? restorePurchases : undefined}
          saveNotif={real ? saveNotif : undefined}
          testPush={real ? testPush : undefined}
          openBackground={real ? openBackground : undefined}
          oracle={real ? oracle : undefined}
          friendMessages={real ? friendMessages : undefined}
          friendSend={real ? friendSend : undefined}
          pairPreview={real ? pairPreview : undefined}
          theme={readPref('theme') ?? (loaded?.profile.theme === 'dark' ? 'dark' : undefined)}
          lang={readPref('lang') ?? getUiLanguage()}
          winter={readPref('winter') ? readPref('winter') === 'on' : isWinterSeason()}
          ctaVariant={readPref('btnStyle') ?? undefined}
          onPrefs={onPrefs}
          explainPoint={real ? explainPoint : undefined}
          openFreeTarotTable={openFreeTarotTable}
          downloadPoster={real ? downloadPoster : undefined}
        />
        </CanvasErrorBoundary>,
      );
      currentProfile = loaded?.profile ?? null;
      if (loaded?.profile?.isPremium) setFreeTablePremium(true);
      if (params.get('freeTable') === '1') {
        setFreeTablePremium(params.get('account') === 'plus' || Boolean(loaded?.profile?.isPremium));
        setFreeTableOpen(true);
      }
      setCanvasReady(true);
      if (initialWinter) {
        try {
          if (window.localStorage.getItem('nebo_winter_notice_seen_v1') !== '1') {
            window.localStorage.setItem('nebo_winter_notice_seen_v1', '1');
            window.setTimeout(() => {
              if (!cancelled) instance.current?.toast('Зимнее настроение включено · отключить можно в Настройках');
            }, 1400);
          }
        } catch { /* ignore */ }
      }
      let people: NonNullable<CanvasRealData['people']> = [];
      let reading: NatalUnifiedReading | null = null;
      let today: Record<string, unknown> = { dateLine: canvasDateLine(undefined, getUiLanguage()), loading: true };
      let requestedDay = '';
      let triggerRefreshToday: (() => void) | null = null;
      let todayMoonDay: { phase: number; sign: number } | null = null;
      let moon: Record<string, string> | undefined;
      let mood: CanvasRealData['mood'];
      let retro: CanvasRealData['retro'];
      let moonDays: unknown[][] | undefined;
      let period: CanvasRealData['period'];
      let feed: NeboFeedPost[] = [];
      const compose = (): (CanvasRealData & { feed?: NeboFeedPost[] }) | null => (loaded
        ? { ...loaded.real, ...productState, feed, friendCode, friendLink: friendCode ? inviteLink(friendCode) : '', year, mood, retro, period, moonDays, friends, notif, purchases, today: { ...today, moon }, people, me: { ...loaded.real.me, chReal: buildCanvasChapters(loaded.chart, reading, loaded.profile.isPremium || natalOwned) ?? undefined } }
        : null);
      renderNow = () => render(compose());
      render(compose());
      if (loaded || snapshot?.chart) {
        void import('astronomy-engine').then(engine => {
          if (!cancelled) window.setTimeout(() => prepareYear(engine), 300);
        }).catch(() => {
          if (!cancelled) { yearError = true; renderNow(); }
        });
      }
      if (loaded && !loaded.profile.isPremium) {
        try {
          const offerStillActive = window.localStorage.getItem('nebo_premium_1rub_redeemed_v1') !== '1';
          const shownThisLaunch = window.sessionStorage.getItem('nebo_premium_offer_session_v1') === '1';
          if (offerStillActive && !shownThisLaunch) {
            window.localStorage.removeItem('nebo_premium_offer_pending_v1');
            window.setTimeout(() => {
              if (!cancelled && instance.current && !instance.current.state.popup && !['shop', 'plus', 'gift'].includes(instance.current.state.screen || '') && (instance.current.state.coach ?? -1) < 0 && !journey.hasWelcome(currentProfile) && instance.current.state.account !== 'plus') {
                try { window.sessionStorage.setItem('nebo_premium_offer_session_v1', '1'); } catch {}
                instance.current.setState({ popup: 'premiumOffer' });
              }
            }, 1400);
          }
        } catch {}
      }
      void loadNeboFeed(14, getUiLanguage()).then((posts) => {
        if (cancelled) return;
        feed = posts;
        setFeedPosts(posts);
        if (posts[0]?.id) markFeedSeen(posts[0].id);
        renderNow();
      }).catch(() => undefined);
      if (loaded) {
        const refreshToday = (force = false) => {
          if (!isApp() || !loaded.profile.isSetup || !loaded.chart) return;
          const activeLang = getUiLanguage();
          const periodKey = getPersonalForecastPeriodKey('day');
          const requestKey = `${periodKey}:${activeLang}`;
          if (!force && requestedDay === requestKey) return;
          requestedDay = requestKey;
          today = { dateLine: canvasDateLine(undefined, activeLang), loading: true };
          renderNow();
          let attempt = 0;
          const explain = (error: unknown): string => {
            const status = Number((error as { status?: number })?.status) || 0;
            if (status === 401 || status === 403) return 'Нужно войти в аккаунт заново.';
            if (status === 429) return 'Сервер сейчас занят, пробуем ещё раз.';
            if (!navigator.onLine) return 'Нет интернета. Продолжим, когда появится связь.';
            if (status === 408 || status === 504) return 'Сервер долго не отвечает. Пробуем ещё раз.';
            if (status >= 500) return 'На сервере произошла ошибка. Пробуем ещё раз.';
            return 'Составляем твой гороскоп. Это занимает чуть больше времени, чем обычно.';
          };
          const load = () => {
            void loadPersonalForecast({ profile: loaded.profile, period: 'day', periodKey })
              .then((result) => {
                if (cancelled || requestedDay !== requestKey) return;
                today = buildCanvasToday(result.forecast, activeLang);
                renderNow();
                notifyNativeResultReady(String(loaded.profile.id), 'today', result.forecast.periodKey, false, result.forecast);
              })
              .catch((error) => {
                if (cancelled || requestedDay !== requestKey) return;
                attempt += 1;
                today = { dateLine: canvasDateLine(undefined, activeLang), loading: true, loadNote: explain(error) };
                renderNow();
                window.setTimeout(() => { if (!cancelled && requestedDay === requestKey) load(); }, Math.min(30000, 4000 * attempt));
              });
          };
          load();
        };
        triggerRefreshToday = () => refreshToday(true);
        startNotifications(loaded.profile, refreshNotif, (route, app) => {
          if (route === 'today') {
            refreshToday();
            app.setState({ screen: 'today', period: 'day', card: -1, popup: null });
            return;
          }
          loaded.real.dayCard = buildCanvasDayCard(String(loaded.profile.id));
          loaded.real.dayRune = buildCanvasDayRune(String(loaded.profile.id));
          const cardDone = readPref('dayCardOpen') === new Date().toDateString();
          renderNow();
          app.setState({ screen: 'today', period: 'day', card: cardDone ? 2 : 0, cardDone, popup: null });
        });
        refreshToday();
        const dateTimer = window.setInterval(refreshToday, 30000);
        const resumeToday = () => { if (!document.hidden) refreshToday(); };
        document.addEventListener('visibilitychange', resumeToday);
        notifyCleanup.push(() => {
          window.clearInterval(dateTimer);
          document.removeEventListener('visibilitychange', resumeToday);
        });
        void import('astronomy-engine').then((engine) => {
          const dayMs = 86400000;
          const live = buildLiveMoonDays(engine);
          period = buildCanvasPeriod(engine, loaded.profile, loaded.chart) ?? undefined;
          mood = buildCanvasMood(engine, loaded.chart) ?? undefined;
          moonDays = live.moonDays;
          const days = buildLunarDays(engine, new Date(Date.now() - 40 * dayMs), 90);
          const todayIndex = 40;
          const day = days[todayIndex];
          if (day?.mercuryRetrograde) {
            let first = todayIndex; while (first > 0 && days[first - 1].mercuryRetrograde) first -= 1;
            let last = todayIndex; while (last < days.length - 1 && days[last + 1].mercuryRetrograde) last += 1;
            const retroLocale = getUiLanguage() === 'en' ? 'en-US' : getUiLanguage() === 'es' ? 'es-ES' : 'ru-RU';
            const label = (index: number) => new Date(Date.now() + (index - todayIndex) * dayMs).toLocaleDateString(retroLocale, { day: 'numeric', month: 'long' });
            retro = { active: true, from: label(first), to: label(last) };
          } else retro = { active: false };
          if (cancelled || !day) return;
          todayMoonDay = day;
          moon = formatMoonSummaryForLang(day, getUiLanguage());
          render(compose());
        }).catch(() => undefined);
        void loadFriends().then((state) => {
          if (cancelled) return;
          applyFriends(state);
          render(compose());
        }).catch(() => undefined);
        void reloadPeople(loaded.initialCharts).catch(() => undefined);
        void loadReading(loaded).then((value) => { if (!cancelled && value) { reading = value; render(compose()); } });
      }
    });
    return () => {
      cancelled = true;
      unsubUiLang();
      window.clearTimeout(scrollIdle);
      window.clearTimeout(welcomeTimer);
      shadow.removeEventListener('scroll', onScroll, { capture: true });
      notifyCleanup.forEach((stop) => stop());
      void backListener?.then((listener) => listener.remove());
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      window.removeEventListener('online', onStoreOnline);
      window.setTimeout(() => root?.unmount(), 0);
      links.forEach((link) => link.remove());
    };
  }, []);
  return (
    <>
      <div ref={host} />
      {canvasTrace && <CanvasTrace account={canvasTrace.account} view={feedOpen ? {screen:'dashboard',detail:'feed'} : freeTableOpen ? {screen:'tarot',detail:'table'} : canvasTrace.view} />}
      <WinterAtmosphere active={winterMode} />
      <NeboFeedSheet
        open={feedOpen}
        posts={feedPosts}
        unreadCount={feedSnapshotUnread}
        loading={feedLoading}
        onClose={closeFeed}
        onNavigate={handleFeedNavigate}
      />
      <AppPromoPopup popup={promoPopup} onAction={handlePromoAction} onClose={closePromoPopup} />
      <AndroidUpdatePrompt
        open={androidUpdate.promptOpen}
        required={androidUpdate.required}
        versionName={androidUpdate.policy?.versionName}
        onClose={androidUpdate.dismiss}
      />
      <TarotFreeTable
        open={freeTableOpen}
        isPremium={freeTablePremium}
        aiReadingsLeft={freeTableQuota.left}
        aiReadingsTotal={freeTableQuota.total}
        userContext={freeTableUserCtx}
        initialQuestion={freeTableQuestion}
        onClose={closeFreeTarotTable}
        onOpenPremium={openPremiumFromTable}
        onConsumeAiSpread={consumeAiSpreadFromTable}
      />
    </>
  );
}
