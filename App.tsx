
import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { forgetAvatar } from './lib/avatar';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import {
    clearNativeNotifications, consumeNativeNotificationTap, listenNativeNotificationTap,
    markNativeTodayRead, nativeNotificationsAvailable, notifyNativeResultReady, offerNativeNotificationsOnce,
    setNativeNotificationContext, setNativeNotificationForeground,
} from './services/nativeNotifications';
import { UserProfile, NatalChartData, ViewState } from './types';
import { ServiceScreen } from './views/v2/ServiceScreen';
import { AntistressRoom } from './views/v2/AntistressRoom';
import { useCardShadows } from './components/lumia-ui/useCardShadows';
import type { ServiceTab } from './views/v2/ServiceScreen';
import { Settings } from './views/Settings';
import { LumiaBottomTabBar } from './components/lumia-ui/LumiaBottomTabBar';
import { MyCharts } from './views/MyCharts';
import {
    LegalAcknowledgementGate,
    legalAcknowledgementGateContract,
} from './views/LegalAcknowledgementGate';
import {
    getProfile,
    saveProfile,
    runReferralFromStartParam,
    deleteCurrentAccount,
    logoutCurrentAccount,
    startGuestAccount,
    isProfileAuthenticationError,
    isProfileBlockedError,
    type ChartListItem,
} from './services/storageService';
import {
    APP_SESSION_INVALIDATED_EVENT,
    clearAppSessionAndLocalData,
    hasNativeAppSession,
    isNativeAppRuntime,
    type AppSessionInvalidatedDetail,
} from './services/apiClient';
import { getChartFromDB, getOrCalculateChart, getPrimaryChartId, natalChartMatchesProfile } from './services/chartService';
import { buildNatalChartCacheKey, clearLocalNatalChart, readLocalNatalChartCache, writeLocalNatalChart } from './lib/localNatalChartCache';
import { createPrimaryChartRequestGuard } from './lib/primaryChartRequestGuard';
import { resolveStartParamRoute } from './lib/notificationDeepLink';
import { Dashboard } from './views/Dashboard';
import { PromoBanner } from './components/PromoBanner';
import { AppEntryAnnouncement } from './components/AppEntryAnnouncement';
import { AppPromoPopup } from './components/AppPromoPopup';
import { CoachMarks } from './components/nebo/CoachMarks';
import { AppErrorBoundary } from './components/nebo/AppErrorBoundary';
import { applyTheme, watchSystemTheme } from './lib/theme';
import { PlusWelcome } from './components/nebo/PlusWelcome';
import { OfflineNotice } from './components/nebo/SoftPops';
import { addFriend, rememberInviteFromUrl, takePendingInvite } from './services/friendsService';
import { AndroidUpdatePrompt } from './components/AndroidUpdatePrompt';
import { useAndroidUpdateGate } from './services/useAndroidUpdateGate';
import { AndroidVpnWarning } from './components/AndroidVpnWarning';
import { useAndroidVpnWarning } from './services/useAndroidVpnWarning';
import { AppTopBar, AppTopBarSettingsProvider } from './components/lumia-ui/AppTopBar';
import { resolveNotificationSign } from './lib/nativeNotificationPolicy';
import { ACTION_FEEDBACK, ActionFeedbackHost, showActionFeedback } from './components/lumia-ui/ActionFeedback';
import { NeboLogo } from './components/brand/NeboLogo';
import {
    LumiaNavigationSheet,
    shouldShowLumiaBottomNavigation,
    type LumiaNavigationSheetId,
} from './components/lumia-ui/LumiaBottomTabBar';
import {
    getPersonalForecastPeriodKey,
    normalizeForecastTimezone,
    type PersonalForecastPeriod,
} from './lib/personalForecastContract';
import { Loading } from './components/ui/Loading';
import { getText } from './constants';
import {
    getPaymentProvider,
    type PaymentResult,
    type PurchaseRestoreStatus,
} from './services/paymentProvider';
import {
    openRuStoreSubscriptionManagement,
    restoreRuStorePurchases,
} from './services/rustorePayService';
import type { PremiumPlanId } from './lib/premiumPricing';
import { getAdminStatus } from './services/adminService';
import { openAdmin } from './services/openAdmin';
import { useProductActivity } from './services/useProductActivity';
import { useAppTelemetry, useTelemetrySection } from './services/useAppTelemetry';
import { reportClientError } from './services/clientErrorReport';
import {
    clearQueuedUserAppEvents,
    recordNotificationAttribution,
    recordUserAppEvent,
    recordUserSession,
    waitForTelegramInitData,
} from './services/sessionService';
import {
    hasSeenAppEntryAnnouncement,
    loadAppEntryAnnouncement,
    markAppEntryAnnouncementSeen,
} from './services/appEntryAnnouncementService';
import type { AppEntryAnnouncement as AppEntryAnnouncementData } from './lib/appEntryAnnouncement';
import {
    loadAppPromoPopup,
    markAppPromoPopupSeen,
    shouldShowAppPromoPopup,
} from './services/appPromoPopupService';
import { DEMO_PROMO_POPUP, type AppPromoPopup as AppPromoPopupData } from './lib/appPromoPopup';
import { installTelegramFullscreenGuard } from './lib/telegramFullscreen';
import { applyTelegramSafeAreaCssVars, subscribeTelegramContentSafeAreaChanges } from './lib/telegramSafeAreaInsets';
import { useSwipeBack } from './lib/useSwipeBack';
import { isValidUserId } from './lib/userId';
import {
    canAccessFeature,
    getProfilePremiumUntil,
    hasActivePremium,
    type FeatureKey,
} from './lib/accessMatrix';
import { captureAppHomeLayout, installAppDebugGlobal, appDebugLog } from './lib/appDebug';
import { clearNatalUnifiedReadingCache } from './services/natalUnifiedReadingService';
import {
    clearPersonalForecastSessionCache,
} from './services/personalForecastService';
import { NATIVE_BACK_EVENT, type NativeBackEventDetail } from './lib/nativeBack';
import {
    clearNativeProviderCredentialState,
    loginWithTelegram,
} from './services/accountAuthService';
import {
    getAuthSessionMode,
    hasTelegramMiniAppContext,
    requiresExplicitAuthentication,
    setAuthSessionMode,
    shouldUseTelegramSession,
    type AuthSessionMode,
} from './services/authSessionIntent';
import {
    createPaywallContextFromRequest,
    isCurrentPaywallInstance,
    resolvePaywallOutcome,
    type PaywallContext,
    type PaywallOutcome,
} from './lib/paywallContext';
import type { PaywallPurchaseStatus } from './views/Paywall';
import { paymentFailureCopy } from './lib/paymentFailureCopy';
import {
    mergePaymentProfilePatch,
    paymentProfilePatchFromEntitlement,
    paymentProfilePatchFromProfile,
    type PaymentProfilePatch,
} from './lib/paymentProfile';
import { pollForPaymentEntitlement } from './lib/paymentEntitlementPolling';
import { isReadableNatalChart } from './lib/readableNatalChart';
import { noteCompatibilityOpened } from './lib/interestSignals';
import { TestsRoom } from './views/v2/TestsRoom';
import { MoodWeekRoom } from './views/v2/MoodWeekRoom';
import { SoundsRoom } from './views/v2/SoundsRoom';
import { StoriesRoom } from './views/v2/StoriesRoom';
import { startMediaSessionBridge } from './services/mediaSessionBridge';
import { useAmbientState } from './services/ambientPlayer';
import { AmbientMiniPlayer } from './components/audio/AmbientMiniPlayer';
import {
    canRestorePaywallFocus,
    getPaywallFocusableElements,
    trapPaywallTabKey,
} from './lib/paywallDialogFocus';
import { adoptAccountLanguage, initUiLanguage, tr, trf } from './lib/i18n';
import { useUiLanguage } from './lib/i18n/useUiLanguage';
const Onboarding = dynamic(() => import('./views/Onboarding').then((module) => module.Onboarding), {
    ssr: false,
});
const NatalMagazine = dynamic(() => import('./views/v2/NatalMagazine').then((module) => module.NatalMagazine), { ssr: false });
const PersonalityReport = dynamic(() => import('./views/PersonalityReport').then((module) => module.PersonalityReport), { ssr: false });
const HoroscopeReader = dynamic(() => import('./views/v2/HoroscopeReader').then((module) => module.HoroscopeReader), { ssr: false });
const Paywall = dynamic(() => import('./views/Paywall').then((module) => module.Paywall), { ssr: false });
const UnionRoom = dynamic(() => import('./views/v2/UnionRoom').then((module) => module.UnionRoom), { ssr: false });
const MatrixRoom = dynamic(() => import('./views/v2/MatrixRoom').then((module) => module.MatrixRoom), { ssr: false });
/** Lets a home tile open a room on a given place (the card of the day, the Chinese horoscope). */
function openOnNextEntry(key: string, value: string) {
    try { window.sessionStorage.setItem(key, value); } catch { /* storage may be unavailable */ }
}

const NumerologyRoom = dynamic(() => import('./views/v2/NumerologyRoom').then((module) => module.NumerologyRoom), { ssr: false });
const FriendsRoom = dynamic(() => import('./views/v2/FriendsRoom').then((module) => module.FriendsRoom), { ssr: false });
const MoonRoom = dynamic(() => import('./views/v2/MoonRoom').then((module) => module.MoonRoom), { ssr: false });
const TarotRoom = dynamic(() => import('./views/v2/OracleRoom').then((module) => module.TarotRoom), { ssr: false });
const RunesRoom = dynamic(() => import('./views/v2/OracleRoom').then((module) => module.RunesRoom), { ssr: false });
const AstrologyEncyclopedia = dynamic(
    () => import('./views/v2/AstrologyEncyclopedia').then((module) => module.AstrologyEncyclopedia),
    { ssr: false },
);
const AuthGate = dynamic(() => import('./views/AuthGate').then((module) => module.AuthGate), { ssr: false });

// Get owner ID from environment variables for security
const OWNER_ID = process.env.NEXT_PUBLIC_OWNER_ID || '';
const STARTUP_SAFETY_TIMEOUT_MS = process.env.NODE_ENV === 'development' ? 120_000 : 12_000;
const STARTUP_PROFILE_FETCH_TIMEOUT_MS = process.env.NODE_ENV === 'development' ? 60_000 : 8_000;

function useDisableAppZoom(): void {
    useEffect(() => {
        const preventGestureZoom = (event: Event) => event.preventDefault();
        const options: AddEventListenerOptions = { passive: false };
        document.addEventListener('gesturestart', preventGestureZoom, options);
        document.addEventListener('gesturechange', preventGestureZoom, options);
        return () => {
            document.removeEventListener('gesturestart', preventGestureZoom);
            document.removeEventListener('gesturechange', preventGestureZoom);
        };
    }, []);
}

function firstValueStorageKey(userId: string | number): string {
    return `lumia.firstValue.today.${String(userId)}`;
}

function readFirstValueReached(userId: string | number): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return window.localStorage.getItem(firstValueStorageKey(userId)) === '1';
    } catch {
        return false;
    }
}

function persistFirstValueReached(userId: string | number): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(firstValueStorageKey(userId), '1');
    } catch {
        // The in-memory gate remains authoritative for the current session.
    }
}

if (!OWNER_ID) {
    console.warn('[App] OWNER_ID not configured. Admin features will not be available.');
}

type SynastryPrefill = {
    source: 'saved-chart' | 'manual';
    partnerChartId?: number;
    partnerName?: string;
    partnerDate?: string;
    partnerTime?: string;
    partnerPlace?: string;
} | null;

type ChartLoadState = 'idle' | 'loading' | 'ready' | 'error';
type TelegramWebAppUser = {
    id?: string | number;
    first_name?: string;
    last_name?: string;
    username?: string;
};

function getTelegramDisplayName(tgUser?: TelegramWebAppUser | null): string {
    const fullName = [tgUser?.first_name, tgUser?.last_name]
        .map((part) => String(part || '').trim())
        .filter(Boolean)
        .join(' ')
        .trim();
    if (fullName) return fullName;
    const username = String(tgUser?.username || '').trim();
    return username;
}

function normalizeStartupProfile(
    storedProfile: UserProfile,
    accountId: string | number,
    tgUser: TelegramWebAppUser | null | undefined,
    isAdmin: boolean
): UserProfile {
    const premiumUntil = getProfilePremiumUntil(storedProfile);
    const accessProfile = { ...storedProfile, premiumUntil, isAdmin };
    return {
        ...storedProfile,
        id: String(accountId),
        name: storedProfile.name?.trim() || getTelegramDisplayName(tgUser),
        birthDate: storedProfile.birthDate || '',
        birthTime: storedProfile.birthTime || '',
        birthPlace: storedProfile.birthPlace || '',
        isSetup: !!storedProfile.isSetup,
        language: storedProfile.language || 'ru',
        theme: storedProfile.theme || 'light',
        isPremium: hasActivePremium(accessProfile),
        premiumUntil,
        isAdmin,
    };
}

function needsStartupProfileNormalizationSave(storedProfile: UserProfile): boolean {
    return !storedProfile.language || !storedProfile.theme;
}

const NOTIFICATION_QUERY_VIEWS = new Set<ViewState>([
    'dashboard',
    'horoscope',
    'synastry',
    'settings',
    'charts',
]);

const PRIMARY_CHART_NAVIGATION_VIEWS = new Set<ViewState>([
    'dashboard',
    'horoscope',
    'synastry',
    'chart',
    'personality',
]);

const LEGACY_NOTIFICATION_VIEW_ALIASES: Record<string, ViewState> = {
    daily_love: 'dashboard',
    daily_money: 'dashboard',
    daily_work: 'dashboard',
    daily_goals: 'dashboard',
    personal_forecast: 'dashboard',
};

/**
 * start_param из ссылки пуша (t.me/<bot>?startapp=<code>). Берём из Telegram WebApp,
 * с запасными вариантами из query/hash — на случай, если SDK ещё не инициализировался.
 */
function getStartParamRaw(): string | null {
    if (typeof window === 'undefined') return null;
    const fromTg = (window as any).Telegram?.WebApp?.initDataUnsafe?.start_param;
    if (fromTg) return String(fromTg);
    const search = new URLSearchParams(window.location.search);
    const fromSearch = search.get('startapp') || search.get('tgWebAppStartParam');
    if (fromSearch) return fromSearch;
    const hash = window.location.hash.replace(/^#/, '');
    return new URLSearchParams(hash).get('tgWebAppStartParam') || null;
}

function getStartParamView(): ViewState | null {
    const resolved = resolveStartParamRoute(getStartParamRaw());
    if (!resolved) return null;
    const v = resolved.route.view as ViewState;
    return NOTIFICATION_QUERY_VIEWS.has(v) || v === 'chart' ? v : null;
}

function getRequestedViewFromQuery(): ViewState | null {
    if (typeof window === 'undefined') return null;
    const requested = new URLSearchParams(window.location.search).get('view');
    if (requested) {
        if (LEGACY_NOTIFICATION_VIEW_ALIASES[requested]) return LEGACY_NOTIFICATION_VIEW_ALIASES[requested];
        if (NOTIFICATION_QUERY_VIEWS.has(requested as ViewState)) return requested as ViewState;
    }
    return getStartParamView();
}

type NotificationLaunchParams = {
    source: string | null;
    scenario: string | null;
    nl: string | null;
    section: string | null;
};

function getNotificationLaunchParams(): NotificationLaunchParams | null {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const source = params.get('source');
    if (source !== 'tg_notification') return null;
    return {
        source,
        scenario: params.get('scenario'),
        nl: params.get('nl'),
        section: params.get('todaySection') || null,
    };
}

function millisecondsUntilNextForecastDay(now: Date, timezone: string): number {
    const start = now.getTime();
    const currentKey = getPersonalForecastPeriodKey('day', now, timezone);
    let lower = start;
    let upper = start + (36 * 60 * 60 * 1000);

    if (getPersonalForecastPeriodKey('day', new Date(upper), timezone) === currentKey) {
        return 60 * 60 * 1000;
    }

    while (upper - lower > 250) {
        const midpoint = Math.floor((lower + upper) / 2);
        if (getPersonalForecastPeriodKey('day', new Date(midpoint), timezone) === currentKey) {
            lower = midpoint;
        } else {
            upper = midpoint;
        }
    }

    return Math.max(250, (upper - start) + 50);
}

initUiLanguage();

const AppContent: React.FC<{ androidUpdate: ReturnType<typeof useAndroidUpdateGate> }> = ({ androidUpdate }) => {
    useCardShadows();
    useDisableAppZoom();
    const [accountProfile, setProfile] = useState<UserProfile | null>(null);
    // Interface language is a device setting. Screens pick Russian or not through profile.language; Spanish is handled inside tr().
    const [uiLanguage] = useUiLanguage();
    const profile = useMemo<UserProfile | null>(() => (accountProfile
        ? { ...accountProfile, language: uiLanguage === 'ru' ? 'ru' : 'en' }
        : null), [accountProfile, uiLanguage]);
    useEffect(() => { adoptAccountLanguage(accountProfile?.language); }, [accountProfile?.language]);
    const [nativeActive, setNativeActive] = useState(true);
    const [nativeTapVersion, setNativeTapVersion] = useState(0);
    const [nativeDayCardVersion, setNativeDayCardVersion] = useState(0);
    const [nativeReadyDay, setNativeReadyDay] = useState<{ accountId: string; periodKey: string } | null>(null);
    const [chartData, setChartData] = useState<NatalChartData | null>(null);
    const [chartLoadState, setChartLoadState] = useState<ChartLoadState>('idle');
    const [activeChartId, setActiveChartId] = useState<number | undefined>(undefined);
    const [activeChartSubject, setActiveChartSubject] = useState<ChartListItem | null>(null);
    const [primaryChartId, setPrimaryChartId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [loadingMessage, setLoadingMessage] = useState<string | undefined>(undefined);
    const [startupError, setStartupError] = useState<string | null>(null);
    const [startupRetryNonce, setStartupRetryNonce] = useState(0);
    const [authSessionMode, setAuthSessionModeState] = useState<AuthSessionMode>('automatic');
    const [authGateMessage, setAuthGateMessage] = useState<string | null>(null);
    const [pushFriendId, setPushFriendId] = useState<string | null>(null);
    const [view, setViewState] = useState<ViewState>('onboarding');
    const ambient = useAmbientState();
    const setView = useCallback((nextView: ViewState) => {
        if (androidUpdate.allowNavigation(nextView)) setViewState(nextView);
        else setViewState('dashboard');
    }, [androidUpdate.allowNavigation]);
    useProductActivity({ enabled: Boolean(profile?.id), accountKey: profile?.id, screen: view });
    const [onboardingInitialStep, setOnboardingInitialStep] = useState<'stories' | 'birth'>('stories');
    /** «Продолжить тест» from home opens this test inside «Тесты о себе». */
    const [testsInitialId, setTestsInitialId] = useState<string | null>(null);
    /** «Уточни время рождения»: the birth form opens with the saved details filled in. */
    const [onboardingPrefillSaved, setOnboardingPrefillSaved] = useState(false);
    const [dashboardPeriod, setDashboardPeriod] = useState<PersonalForecastPeriod>('day');
    const [navigationSheet, setNavigationSheetState] = useState<LumiaNavigationSheetId | null>(null);
    const setNavigationSheet = useCallback((sheet: LumiaNavigationSheetId | null) => {
        if (!sheet || androidUpdate.allowNavigation('menu')) setNavigationSheetState(sheet);
    }, [androidUpdate.allowNavigation]);
    const [serviceTab, setServiceTab] = useState<ServiceTab>('knowledge');
    const [serviceStoreContext] = useState<PaywallContext>(() => createPaywallContextFromRequest({
        source: 'settings',
        currentView: 'services',
    }));
    const [natalQuestionRequest, setNatalQuestionRequest] = useState(0);
    const [paywallContext, setPaywallContextState] = useState<PaywallContext | null>(null);
    const paywallContextRef = useRef<PaywallContext | null>(null);
    const setPaywallContext = useCallback((nextContext: PaywallContext | null) => {
        if (nextContext && !androidUpdate.allowNavigation('paywall')) return;
        paywallContextRef.current = nextContext;
        setPaywallContextState(nextContext);
    }, [androidUpdate.allowNavigation]);
    paywallContextRef.current = paywallContext;
    useAppTelemetry(profile?.id, loading ? 'startup' : requiresExplicitAuthentication(authSessionMode) || !profile ? 'auth'
        : !legalAcknowledgementGateContract.hasAcceptedEveryDocument(profile.legalAcknowledgements || null) ? 'legal'
        : paywallContext ? 'paywall' : view, nativeActive);
    useTelemetrySection(view, `navigation:${navigationSheet || ''}`, Boolean(navigationSheet));
    const [premiumContinuation, setPremiumContinuation] = useState<PaywallContext | null>(null);
    const [pendingPremiumRecovery, setPendingPremiumRecovery] = useState<{
        context: PaywallContext;
        planId: PremiumPlanId;
    } | null>(null);
    const [paywallInitialPlanId, setPaywallInitialPlanId] = useState<PremiumPlanId>('premium_quarter');
    const [paywallResumeNotice, setPaywallResumeNotice] = useState<string | null>(null);
    const [firstValueReached, setFirstValueReached] = useState(false);
    const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
    const [plusWelcomeOpen, setPlusWelcomeOpen] = useState(false);
    const [offline, setOffline] = useState(false);
    useEffect(() => {
        const goOffline = () => setOffline(true);
        window.addEventListener('offline', goOffline);
        return () => window.removeEventListener('offline', goOffline);
    }, []);
    // An invite link (?friend=NEBO-XXXX) adds the friend as soon as the person is in the app.
    useEffect(() => { rememberInviteFromUrl(); }, []);
    useEffect(() => watchSystemTheme(), []);
    useEffect(() => {
        if (!profile?.id) return;
        const code = takePendingInvite();
        if (!code) return;
        void addFriend(code).then(() => { navigateTo('friends'); }).catch(() => undefined);
    }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps
    const [appEntryAnnouncement, setAppEntryAnnouncement] = useState<AppEntryAnnouncementData | null>(null);
    const [appPromoPopup, setAppPromoPopup] = useState<AppPromoPopupData | null>(null);
    const [synastryPrefill, setSynastryPrefill] = useState<SynastryPrefill>(null);
    const [chartsReturnView, setChartsReturnView] = useState<ViewState>('settings');
    const [chartReturnView, setChartReturnView] = useState<ViewState>('dashboard');
    const [currentDateKey, setCurrentDateKey] = useState(() => (
        getPersonalForecastPeriodKey('day', new Date(), 'Europe/Moscow')
    ));
    const lastSessionPingRef = useRef(0);
    const primaryChartSessionRef = useRef<{
        key: string;
        data: NatalChartData | null;
        promise: Promise<NatalChartData | null> | null;
    }>({ key: '', data: null, promise: null });
    const primaryChartDataRef = useRef<NatalChartData | null>(null);
    const primaryChartRequestGuardRef = useRef(createPrimaryChartRequestGuard());
    const requestedViewRef = useRef<ViewState | null>(null);
    const notificationLaunchRef = useRef<NotificationLaunchParams | null>(null);
    const notificationAttributionSentRef = useRef(false);
    const dashboardScrollRef = useRef<HTMLDivElement | null>(null);
    const appScrollRef = useRef<HTMLDivElement | null>(null);
    const paywallHostRef = useRef<HTMLDivElement | null>(null);
    const paywallTriggerRef = useRef<HTMLElement | null>(null);
    const paywallDismissRef = useRef<(context: PaywallContext) => void>(() => undefined);
    const currentDateTimezone = normalizeForecastTimezone(
        primaryChartDataRef.current?.timezone || profile?.birthTimezone || chartData?.timezone,
    );
    const viewRef = useRef<ViewState>('onboarding');
    const onboardingTargetViewRef = useRef<ViewState>('dashboard');
    const onboardingCompletionRef = useRef(false);
    const restoredRuStoreUserRef = useRef<string | null>(null);
    const activeProfileUserIdRef = useRef('');
    const firstValueReachedRef = useRef(false);
    const navigationHistoryRef = useRef<ViewState[]>([]);
    activeProfileUserIdRef.current = profile?.id ? String(profile.id) : '';

    useEffect(() => {
        if (!androidUpdate.required) return;
        setNavigationSheetState(null);
        setPaywallContext(null);
        navigationHistoryRef.current = [];
        if (view !== 'onboarding') setViewState('dashboard');
    }, [androidUpdate.required, view, setPaywallContext]);

    useEffect(() => {
        const accountKey = profile?.id ? String(profile.id) : '';
        if (accountKey) {
            primaryChartRequestGuardRef.current.activateAccount(accountKey);
        } else {
            primaryChartRequestGuardRef.current.invalidate();
        }
    }, [profile?.id]);

    useEffect(() => {
        const reached = !!profile?.id
            && (hasActivePremium(profile) || readFirstValueReached(profile.id));
        firstValueReachedRef.current = reached;
        setFirstValueReached(reached);
        setPremiumContinuation(null);
    }, [profile?.id]);

    useEffect(() => {
        if (loading || !profile?.id || view !== 'dashboard') return;
        let cancelled = false;
        void loadAppEntryAnnouncement()
            .then((announcement) => {
                if (cancelled || !announcement || hasSeenAppEntryAnnouncement(announcement)) return;
                setAppEntryAnnouncement(announcement);
            })
            .catch(() => undefined);
        return () => { cancelled = true; };
    }, [loading, profile?.id, view]);

    const closeAppEntryAnnouncement = useCallback(() => {
        if (appEntryAnnouncement) markAppEntryAnnouncementSeen(appEntryAnnouncement);
        setAppEntryAnnouncement(null);
    }, [appEntryAnnouncement]);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const params = new URLSearchParams(window.location.search);
        if (params.get('promoPreview') === '1') {
            setAppPromoPopup(DEMO_PROMO_POPUP);
            return undefined;
        }
        if (loading || !profile?.id || view !== 'dashboard') return undefined;
        let cancelled = false;
        void loadAppPromoPopup()
            .then((popup) => {
                if (cancelled || !popup || !shouldShowAppPromoPopup(popup)) return;
                setAppPromoPopup(popup);
            })
            .catch(() => undefined);
        return () => { cancelled = true; };
    }, [loading, profile?.id, view]);

    const closeAppPromoPopup = useCallback(() => {
        if (appPromoPopup && appPromoPopup.id !== DEMO_PROMO_POPUP.id) markAppPromoPopupSeen(appPromoPopup);
        setAppPromoPopup(null);
    }, [appPromoPopup]);

    const handleAppPromoAction = useCallback((popup: AppPromoPopupData) => {
        if (popup.id !== DEMO_PROMO_POPUP.id) markAppPromoPopupSeen(popup);
        setAppPromoPopup(null);
        if (popup.ctaAction === 'shop' || popup.ctaAction === 'plus') {
            setPaywallContext(createPaywallContextFromRequest({
                source: popup.ctaAction === 'shop' ? 'promo_popup_shop' : 'promo_popup_plus',
                currentView: viewRef.current,
            }));
        }
    }, [setPaywallContext]);

    useEffect(() => {
        const userId = profile?.id ? String(profile.id) : '';
        const endsAt = getProfilePremiumUntil(profile);
        const endsAtMs = endsAt ? new Date(endsAt).getTime() : Number.NaN;
        if (!userId || !hasActivePremium(profile) || !Number.isFinite(endsAtMs)) return;

        let disposed = false;
        let timer = 0;
        const refreshEntitlementAtBoundary = async () => {
            const remaining = endsAtMs - Date.now() + 50;
            if (remaining > 0) {
                timer = window.setTimeout(
                    () => void refreshEntitlementAtBoundary(),
                    Math.min(2_147_000_000, Math.max(1, remaining)),
                );
                return;
            }

            let refreshed: UserProfile | null = null;
            try {
                refreshed = await getProfile();
            } catch {
                // The local canonical end still closes access if refresh is offline.
            }
            if (disposed) return;
            if (refreshed && String(refreshed.id) === userId) {
                if (!hasActivePremium(refreshed)) setDashboardPeriod('day');
                setProfile(refreshed);
                return;
            }
            setDashboardPeriod('day');
            setProfile((current) => (
                current && String(current.id) === userId ? { ...current } : current
            ));
        };

        void refreshEntitlementAtBoundary();
        return () => {
            disposed = true;
            window.clearTimeout(timer);
        };
    }, [
        profile?.id,
        profile?.premiumEntitlement?.state,
        profile?.premiumEntitlement?.endsAt,
        profile?.premiumUntil,
    ]);

    const markFirstValueReached = useCallback(() => {
        if (!profile?.id || firstValueReachedRef.current) return;
        firstValueReachedRef.current = true;
        setFirstValueReached(true);
        persistFirstValueReached(profile.id);
    }, [profile?.id]);

    const completePremiumContinuation = useCallback((paywallInstanceId: string) => {
        setPremiumContinuation((current) => (
            current?.paywallInstanceId === paywallInstanceId ? null : current
        ));
    }, []);

    const getFallbackAdminStatus = useCallback((userId?: string | number, storedIsAdmin?: boolean) => {
        // The server profile is authoritative. A stale public owner ID must not
        // downgrade an account that is already marked as an administrator.
        if (storedIsAdmin) return true;
        return !!(OWNER_ID && userId && String(userId) === String(OWNER_ID));
    }, []);

    const ADMIN_STATUS_TIMEOUT_MS = 4500;

    const resolveAuthoritativeAdminStatus = useCallback(async (userId?: string | number, storedIsAdmin?: boolean) => {
        const fallbackIsAdmin = getFallbackAdminStatus(userId, storedIsAdmin);

        try {
            const result = await Promise.race([
                getAdminStatus(),
                new Promise<{ isAdmin: boolean }>((_, reject) =>
                    setTimeout(() => reject(new Error('admin-status-timeout')), ADMIN_STATUS_TIMEOUT_MS)
                ),
            ]);
            // A failed or slow check must not downgrade the server profile or
            // the configured owner fallback.
            return fallbackIsAdmin || result.isAdmin;
        } catch (error: any) {
            console.warn('[App] Failed to fetch authoritative admin status:', error?.message || error);
            return fallbackIsAdmin;
        }
    }, [getFallbackAdminStatus]);


    const loadPrimaryChartOnce = useCallback(async (targetProfile: UserProfile): Promise<NatalChartData | null> => {
        const accountKey = String(targetProfile.id || '');
        if (!primaryChartRequestGuardRef.current.isActiveAccount(accountKey)) return null;
        const key = buildNatalChartCacheKey(targetProfile);
        const current = primaryChartSessionRef.current;

        if (current.key === key && isReadableNatalChart(current.data)) {
            setChartData(current.data);
            setChartLoadState('ready');
            return current.data;
        }

        if (current.key === key && current.promise) {
            return current.promise;
        }

        const requestToken = primaryChartRequestGuardRef.current.begin(accountKey);
        if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return null;
        const localEntry = readLocalNatalChartCache(targetProfile);
        if (localEntry) {
            const cachedChart = localEntry.chartData;
            primaryChartSessionRef.current = { key, data: cachedChart, promise: null };
            primaryChartDataRef.current = cachedChart;
            setChartData(cachedChart);
            setChartLoadState('ready');
            if (localEntry.chartId != null) {
                setPrimaryChartId(localEntry.chartId);
            }

            // DB remains source of truth, but a temporary DB error must not replace a usable local chart.
            void getChartFromDB(String(targetProfile.id))
                .then((freshChart) => {
                    if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
                    if (!freshChart || !natalChartMatchesProfile(freshChart, targetProfile)) return;
                    // Do not recalculate a DB miss/stale row while a valid local chart exists.
                    primaryChartSessionRef.current = { key, data: freshChart, promise: null };
                    primaryChartDataRef.current = freshChart;
                    writeLocalNatalChart(targetProfile, freshChart, localEntry.chartId);
                    setChartData(freshChart);
                    setChartLoadState('ready');
                })
                .catch((error: any) => {
                    if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
                    console.warn('[App] Background primary chart refresh failed; keeping local cache:', error?.message || error);
                });

            return cachedChart;
        }

        setChartLoadState('loading');
        const promise = getOrCalculateChart(
            targetProfile,
            () => primaryChartRequestGuardRef.current.isCurrent(requestToken),
        )
            .then((chart) => {
                if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return null;
                if (isReadableNatalChart(chart)) {
                    primaryChartSessionRef.current = { key, data: chart, promise: null };
                    primaryChartDataRef.current = chart;
                    writeLocalNatalChart(targetProfile, chart);
                    setChartData(chart);
                    setChartLoadState('ready');
                    return chart;
                }

                primaryChartSessionRef.current = { key, data: null, promise: null };
                primaryChartDataRef.current = null;
                setChartData(null);
                setChartLoadState('error');
                return null;
            })
            .catch((error: any) => {
                if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return null;
                console.error('[App] Primary chart load failed:', error?.message || error);
                primaryChartSessionRef.current = { key, data: null, promise: null };
                primaryChartDataRef.current = null;
                setChartData(null);
                setChartLoadState('error');
                return null;
            });

        primaryChartSessionRef.current = { key, data: null, promise };
        return promise;
    }, []);

    const resetPrimaryChartState = useCallback(() => {
        primaryChartRequestGuardRef.current.invalidate();
        primaryChartSessionRef.current = { key: '', data: null, promise: null };
        primaryChartDataRef.current = null;
        setChartData(null);
        setChartLoadState('idle');
        setPrimaryChartId(null);
        setActiveChartId(undefined);
        setActiveChartSubject(null);
    }, []);

    useEffect(() => {
        installAppDebugGlobal();
        viewRef.current = view;
        appDebugLog('navigation', {
            action: 'view_state',
            view,
            historyDepth: navigationHistoryRef.current.length,
            profileState: profile
                ? {
                    hasProfile: true,
                    isPremium: hasActivePremium(profile),
                    language: profile.language || 'ru',
                    isSetup: !!profile.isSetup,
                }
                : { hasProfile: false },
        });
        if (view === 'dashboard') {
            window.setTimeout(() => captureAppHomeLayout('view_dashboard'), 180);
        }
    }, [profile?.isPremium, profile?.premiumUntil, profile?.isAdmin, profile?.isSetup, profile?.language, view]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const resetScroll = () => {
            const scrollContainer =
                view === 'dashboard' ? dashboardScrollRef.current : appScrollRef.current;
            scrollContainer?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        };

        const frame = window.requestAnimationFrame(resetScroll);
        let nestedFrame: number | null = null;
        const lateFrame = window.requestAnimationFrame(() => {
            nestedFrame = window.requestAnimationFrame(resetScroll);
        });

        return () => {
            window.cancelAnimationFrame(frame);
            window.cancelAnimationFrame(lateFrame);
            if (nestedFrame != null) window.cancelAnimationFrame(nestedFrame);
        };
    }, [loading, view]);

    const trackSessionActivity = useCallback(async (force = false) => {
        if (!profile?.id || typeof window === 'undefined') return;

        const now = Date.now();
        if (!force && now - lastSessionPingRef.current < 30000) {
            return;
        }

        lastSessionPingRef.current = now;

        try {
            const tg = (window as any).Telegram?.WebApp;
            await recordUserSession(tg?.platform || null);
        } catch (error: any) {
            console.warn('[App] Failed to track user session:', error?.message || error);
        }
    }, [profile?.id]);

    // The canvas interface hands these flows to the working old screens: /?classic=auth|pay|logout|delete
    const classicHandoffDone = useRef(false);
    const classicReturnArmed = useRef(false);
    useEffect(() => {
        const flow = new URLSearchParams(window.location.search).get('classic');
        if (!flow) return;
        if (flow === 'auth') {
            if (profile?.isSetup) window.location.replace('/');
            return;
        }
        if (!profile || classicHandoffDone.current) return;
        classicHandoffDone.current = true;
        if (flow === 'pay') void requestPremium('canvas');
        if (flow === 'synastry') openSynastryFromHome();
        if (flow === 'ask') openBottomNatal();
        if (['friends', 'moon', 'tarot', 'runes', 'services', 'settings', 'charts', 'stories', 'mood'].includes(flow)) navigateTo(flow as ViewState);
        if (flow === 'week' || flow === 'month') setDashboardPeriod(flow);
        window.setTimeout(() => { classicReturnArmed.current = true; }, 1500);
        if (flow === 'logout' || flow === 'delete') {
            void (flow === 'logout' ? handleLogout() : handleDeleteAccount()).finally(() => window.location.replace('/'));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile?.id, profile?.isSetup]);

    // Coming back to «Сегодня» from a handed-off screen returns to the new interface.
    useEffect(() => {
        const flow = new URLSearchParams(window.location.search).get('classic');
        if (!flow || flow === 'auth' || !classicReturnArmed.current) return;
        if (view === 'dashboard' && !paywallContext) window.location.replace('/');
    }, [view, paywallContext]);

    useEffect(() => {
        const tg = (window as any).Telegram?.WebApp;
        tg?.ready?.();
        tg?.expand?.();
        tg?.setHeaderColor?.('#FFFFFF');
        tg?.setBackgroundColor?.('#FFFFFF');
        tg?.setBottomBarColor?.('#FFFFFF');
        tg?.enableClosingConfirmation?.();

        // Apply tg-desktop class ASAP so CSS overrides take effect before layout
        if (['tdesktop', 'macos', 'web', 'weba', 'webk'].includes(tg?.platform || '')) {
            document.documentElement.classList.add('tg-desktop');
        }

        appDebugLog('telegram_init', {
            platform: tg?.platform,
            version: tg?.version,
            viewportHeight: tg?.viewportHeight,
            viewportStableHeight: tg?.viewportStableHeight,
            safeAreaInset: tg?.safeAreaInset,
            contentSafeAreaInset: tg?.contentSafeAreaInset,
        });

        const cleanupFullscreenGuard = installTelegramFullscreenGuard();
        return cleanupFullscreenGuard;
    }, []);

    useEffect(() => {
        applyTelegramSafeAreaCssVars();
        return subscribeTelegramContentSafeAreaChanges(applyTelegramSafeAreaCssVars);
    }, []);

    const lumiaAirShell =
        !!profile &&
        !loading &&
        view !== 'onboarding' &&
        view !== 'paywall';

    useEffect(() => {
        const body = document.body;
        body.classList.toggle('theme-lumia-air', lumiaAirShell);

        const theme = profile?.theme || 'dark';
        if (theme === 'light') body.classList.add('theme-light');
        else body.classList.remove('theme-light');

        applyTheme();

        return () => {
            body.classList.remove('theme-lumia-air');
        };
    }, [profile?.theme, lumiaAirShell]);

    useEffect(() => {
        let cancelled = false;
        let safetyCleared = false;
        let startupVisible = false;
        const startupStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const startupElapsedMs = () => Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startupStartedAt);
        const logStartupMetric = (name: string, value: number | boolean) => {
            console.info(`[App][Startup] ${name}`, value);
        };
        const safetyTimer = window.setTimeout(() => {
            if (cancelled || safetyCleared) return;
            console.error('[App] Startup exceeded safety budget - unlocking loading UI');
            reportClientError('startup', { code: 'STARTUP_TIMEOUT' });
            startupVisible = true;
            safetyCleared = true;
            setStartupError('Не удалось подготовить данные NEBO. Попробуй ещё раз.');
            setLoadingProgress(100);
            setLoadingMessage(undefined);
            setLoading(false);
        }, STARTUP_SAFETY_TIMEOUT_MS);

        const clearSafety = () => {
            if (safetyCleared) return;
            safetyCleared = true;
            window.clearTimeout(safetyTimer);
        };

        const showStartupDashboard = (targetView: ViewState = 'dashboard') => {
            if (cancelled || startupVisible) return;
            startupVisible = true;
            clearSafety();
            setLoadingProgress(100);
            setLoadingMessage(undefined);
            setView(targetView);
            setLoading(false);
            logStartupMetric('startup_dashboard_visible_ms', startupElapsedMs());
        };

        const scheduleStartupBackgroundWork = (
            targetProfile: UserProfile,
            initialChart: NatalChartData,
            initialChartId: number | null,
            refreshChartFromDb: boolean,
        ) => {
            const userId = String(targetProfile.id);
            const requestToken = primaryChartRequestGuardRef.current.begin(userId);
            if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;

            void (async () => {
                let chart = initialChart;
                let chartId = initialChartId;

                const chartRefresh = refreshChartFromDb
                    ? getChartFromDB(String(targetProfile.id))
                        .then((freshChart) => {
                            if (cancelled || !primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
                            if (!isReadableNatalChart(freshChart)
                                || !natalChartMatchesProfile(freshChart, targetProfile)) return;
                            chart = freshChart;
                            const key = buildNatalChartCacheKey(targetProfile);
                            primaryChartSessionRef.current = { key, data: freshChart, promise: null };
                            primaryChartDataRef.current = freshChart;
                            writeLocalNatalChart(targetProfile, freshChart, chartId ?? undefined);
                            setChartData(freshChart);
                            setChartLoadState('ready');
                        })
                        .catch((error: any) => {
                            console.warn('[App] Background primary chart refresh failed; keeping local cache:', error?.message || error);
                        })
                    : Promise.resolve();

                const chartIdRefresh = getPrimaryChartId(String(targetProfile.id))
                    .then((freshPrimaryChartId) => {
                        if (cancelled || !primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
                        if (freshPrimaryChartId == null) return;
                        chartId = freshPrimaryChartId;
                        writeLocalNatalChart(targetProfile, chart, freshPrimaryChartId);
                        setPrimaryChartId(freshPrimaryChartId);
                    })
                    .catch((error: any) => {
                        console.warn('[App] Background primary chart ID refresh failed:', error?.message || error);
                    });

                await Promise.all([chartRefresh, chartIdRefresh]);

            })();
        };

        const loadData = async () => {
            console.log('[App] === LOADING USER DATA ===');
            setLoadingProgress(10);
            requestedViewRef.current = getRequestedViewFromQuery();
            notificationLaunchRef.current = getNotificationLaunchParams();

            const sessionMode = getAuthSessionMode();
            setAuthSessionModeState(sessionMode);
            const telegramWebApp = (window as any).Telegram?.WebApp;
            if (telegramWebApp) {
                const initData = await waitForTelegramInitData({ maxAttempts: 8, delayMs: 250 });
                if (!initData) {
                    console.warn('[App] Telegram initData not available after bounded wait');
                    logStartupMetric('startup_init_data_missing', true);
                }
                applyTelegramSafeAreaCssVars();
            }
            if (cancelled) return;

            if (requiresExplicitAuthentication(sessionMode)) {
                startupVisible = true;
                clearSafety();
                setProfile(null);
                resetPrimaryChartState();
                setStartupError(null);
                setLoadingProgress(100);
                setLoadingMessage(undefined);
                setLoading(false);
                return;
            }

            if (
                isNativeAppRuntime()
                && sessionMode === 'automatic'
                && !(await hasNativeAppSession())
            ) {
                if (cancelled) return;
                startupVisible = true;
                clearSafety();
                setProfile(null);
                resetPrimaryChartState();
                setAuthSessionMode('signed_out');
                setAuthSessionModeState('signed_out');
                setAuthGateMessage(null);
                setStartupError(null);
                setLoadingProgress(100);
                setLoadingMessage(undefined);
                setLoading(false);
                return;
            }

            try {
                setStartupError(null);
                const tg = (window as any).Telegram?.WebApp;
                const tgUser = tg?.initDataUnsafe?.user as TelegramWebAppUser | undefined;
                const shouldAuthenticateTelegram =
                    shouldUseTelegramSession(sessionMode) && hasTelegramMiniAppContext();

                setLoadingProgress(30);
                let storedProfile: UserProfile | null = null;
                if (shouldAuthenticateTelegram) {
                    // A stale guest cookie must not win over a verified Telegram
                    // launch. The login endpoint resolves account_identities by
                    // Telegram user id and replaces that cookie with the canonical
                    // account session.
                    storedProfile = await loginWithTelegram();
                } else {
                    try {
                        storedProfile = await getProfile({
                            maxAttempts: 1,
                            timeoutMs: STARTUP_PROFILE_FETCH_TIMEOUT_MS,
                        });
                    } catch (profileError) {
                        if (!isProfileAuthenticationError(profileError)) throw profileError;

                        if (sessionMode === 'guest' || (!isNativeAppRuntime() && sessionMode === 'automatic')) {
                            setAuthSessionMode('guest');
                            storedProfile = await startGuestAccount();
                        } else {
                            throw profileError;
                        }
                    }
                }

                if (!storedProfile || !isValidUserId(storedProfile.id)) {
                    if (sessionMode === 'guest' || (!isNativeAppRuntime() && sessionMode === 'automatic')) {
                        setAuthSessionMode('guest');
                        storedProfile = await startGuestAccount();
                    }
                }
                if (!storedProfile || !isValidUserId(storedProfile.id)) {
                    throw new Error('PROFILE_NOT_FOUND');
                }
                if (cancelled) return;

                const canonicalUserId = String(storedProfile.id);
                primaryChartRequestGuardRef.current.activateAccount(canonicalUserId);
                const activeMode: AuthSessionMode = storedProfile.isGuest
                    ? 'guest'
                    : getAuthSessionMode() === 'telegram'
                        ? 'telegram'
                        : 'account';
                setAuthSessionMode(activeMode);
                setAuthSessionModeState(activeMode);
                setAuthGateMessage(null);

                console.log('[App] Profile state loaded:', {
                    hasProfile: true,
                    isSetup: storedProfile.isSetup,
                });

                const isAdmin = storedProfile.isGuest
                    ? false
                    : getFallbackAdminStatus(canonicalUserId, storedProfile.isAdmin);
                const updatedProfile = normalizeStartupProfile(
                    storedProfile,
                    canonicalUserId,
                    tgUser,
                    isAdmin,
                );
                if (needsStartupProfileNormalizationSave(storedProfile)) {
                    void saveProfile(updatedProfile).catch((saveError: any) => {
                        console.warn('[App] Startup profile normalization save failed:', saveError?.message || saveError);
                    });
                }

                setProfile(updatedProfile);
                if (!updatedProfile.isGuest) {
                    void resolveAuthoritativeAdminStatus(canonicalUserId, updatedProfile.isAdmin)
                        .then((isAdmin) => {
                            if (cancelled) return;
                            setProfile((current) => current && String(current.id) === canonicalUserId
                                ? { ...current, isAdmin }
                                : current);
                        });
                }
                logStartupMetric('startup_profile_loaded_ms', startupElapsedMs());

                runReferralFromStartParam(canonicalUserId, (r) => {
                    if (r.ok) {
                        setProfile((p) => (p ? { ...p, referralApplied: true } : p));
                    } else if (r.status === 409) {
                        setProfile((p) => (p ? { ...p, referralApplied: true } : p));
                    }
                });

                if (!updatedProfile.isSetup) {
                    console.log('[App] Profile is not setup; opening birth data without chart/prewarm');
                    logStartupMetric('startup_local_chart_hit', false);
                    resetPrimaryChartState();
                    primaryChartRequestGuardRef.current.activateAccount(canonicalUserId);
                    showStartupDashboard('onboarding');
                    return;
                }

                const localEntry = readLocalNatalChartCache(updatedProfile);
                logStartupMetric('startup_local_chart_hit', !!localEntry);
                if (localEntry) {
                    const key = buildNatalChartCacheKey(updatedProfile);
                    primaryChartSessionRef.current = { key, data: localEntry.chartData, promise: null };
                    primaryChartDataRef.current = localEntry.chartData;
                    setChartData(localEntry.chartData);
                    setChartLoadState('ready');
                    const startupChartId = localEntry.chartId ?? null;
                    if (startupChartId != null) {
                        setPrimaryChartId(startupChartId);
                        writeLocalNatalChart(updatedProfile, localEntry.chartData, startupChartId);
                    }
                    logStartupMetric('startup_chart_ready_ms', startupElapsedMs());
                    if (cancelled) return;
                    showStartupDashboard(requestedViewRef.current || 'dashboard');
                    scheduleStartupBackgroundWork(updatedProfile, localEntry.chartData, startupChartId, true);
                    return;
                }

                showStartupDashboard(requestedViewRef.current || 'dashboard');
                void loadPrimaryChartOnce(updatedProfile).then((chart) => {
                    if (cancelled || !chart?.sun || !chart?.moon) return;
                    logStartupMetric('startup_chart_ready_ms', startupElapsedMs());
                    scheduleStartupBackgroundWork(updatedProfile, chart, null, false);
                }).catch((error: any) => {
                    console.warn('[App] Background primary chart load failed:', error?.message || error);
                });
            } catch (error: any) {
                console.error('[App] Error loading user data:', error);
                resetPrimaryChartState();
                startupVisible = true;
                if (isProfileBlockedError(error)) {
                    clearQueuedUserAppEvents();
                    void clearNativeNotifications();
                    await Promise.all([
                        clearAppSessionAndLocalData().catch(() => undefined),
                        clearNativeProviderCredentialState().catch(() => undefined),
                    ]);
                    setAuthSessionMode('signed_out');
                    setAuthSessionModeState('signed_out');
                    setAuthGateMessage('Этот аккаунт заблокирован. Войди в другой аккаунт или обратись в поддержку.');
                    setStartupError(null);
                } else if (isProfileAuthenticationError(error)) {
                    const isFreshNativeLaunch = sessionMode === 'automatic' && isNativeAppRuntime();
                    setAuthSessionMode('signed_out');
                    setAuthSessionModeState('signed_out');
                    setAuthGateMessage(isFreshNativeLaunch
                        ? null
                        : 'Сессия завершена. Войди снова, старый аккаунт и его данные никуда не пропали.');
                    setStartupError(null);
                } else {
                    reportClientError('startup', error);
                    setStartupError(
                        error?.message === 'PERSONAL_FORECAST_STARTUP_FAILED'
                            ? 'Не удалось подготовить личный гороскоп. Попробуй ещё раз.'
                            : error?.message === 'PROFILE_NOT_FOUND'
                            ? 'Аккаунт для этой сессии не найден. Выйди на экран входа и авторизуйся снова.'
                            : 'Не удалось загрузить профиль. Проверь соединение и попробуй ещё раз.'
                    );
                }
                setLoadingProgress(100);
                setLoadingMessage(undefined);
                setLoading(false);
            } finally {
                clearSafety();
            }
        };
        
        void loadData();
        return () => {
            cancelled = true;
            clearSafety();
        };
    }, [loadPrimaryChartOnce, resetPrimaryChartState, resolveAuthoritativeAdminStatus, getFallbackAdminStatus, startupRetryNonce]);

    const openOnboardingResult = () => {
        const targetView = onboardingTargetViewRef.current || 'dashboard';
        if (targetView === 'chart' || targetView === 'personality') {
            setActiveChartId(undefined);
            setActiveChartSubject(null);
            setChartReturnView('dashboard');
        }
        setDashboardPeriod('day');
        setView(targetView);
        onboardingTargetViewRef.current = 'dashboard';
    };

    const handleOnboardingComplete = async (
        newProfile: UserProfile,
        onPhaseChange: (phase: 'chart' | 'reading') => void,
    ): Promise<boolean> => {
        if (onboardingCompletionRef.current) return false;
        onboardingCompletionRef.current = true;
        console.log('[App] Onboarding completed');

        const currentProfileId = profile?.id;
        if (!isValidUserId(currentProfileId)) {
            console.error('[App] Cannot complete onboarding without an authenticated account');
            onboardingCompletionRef.current = false;
            throw new Error('Сессия завершена. Войди снова и повтори создание карты.');
        }
        // The server profile is the canonical account. Telegram launch data is
        // only login proof and must never replace a linked guest users.id.
        const safeUserId = String(currentProfileId);
        const onboardingChartToken = primaryChartRequestGuardRef.current.begin(safeUserId);
        if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) {
            onboardingCompletionRef.current = false;
            return false;
        }
        const isGuestOnboarding = profile?.isGuest === true;
        const isAdmin = isGuestOnboarding ? false : getFallbackAdminStatus(safeUserId, profile?.isAdmin);
        const retainedPremiumUntil = isGuestOnboarding
            ? null
            : getProfilePremiumUntil(profile) ?? getProfilePremiumUntil(newProfile);
        const pendingProfile = {
            ...newProfile,
            isSetup: false,
            id: safeUserId,
            isAdmin,
            isPremium: isGuestOnboarding
                ? false
                : hasActivePremium({ ...newProfile, premiumUntil: retainedPremiumUntil, isAdmin }),
            premiumUntil: retainedPremiumUntil,
            premiumEntitlement: isGuestOnboarding ? null : profile?.premiumEntitlement ?? null,
            trialStartedAt: isGuestOnboarding ? null : profile?.trialStartedAt ?? newProfile.trialStartedAt,
            loginStreak: profile?.loginStreak ?? newProfile.loginStreak,
            chartSlots: profile?.chartSlots ?? newProfile.chartSlots,
            refCode: profile?.refCode ?? newProfile.refCode,
            referralApplied: profile?.referralApplied ?? newProfile.referralApplied,
            notificationFrequency: newProfile.notificationFrequency ?? profile?.notificationFrequency,
            legalAcknowledgements: profile?.legalAcknowledgements ?? newProfile.legalAcknowledgements ?? null,
        };
        const fullProfile = { ...pendingProfile, isSetup: true };
        setLoadingProgress(10);

        try {
            // Шаг 1: сохраняем данные без флага завершения. isSetup станет true
            // только после успешного canonical-расчёта карты.
            setLoadingProgress(20);
            let pendingSaveError: any = null;
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    await saveProfile(pendingProfile);
                    pendingSaveError = null;
                    console.log('[App] Pending onboarding profile saved successfully');
                    break;
                } catch (saveError: any) {
                    pendingSaveError = saveError;
                    console.warn(`[App] Profile save attempt ${attempt}/2 failed:`, saveError.message);
                    if (attempt < 2) {
                        await new Promise(r => setTimeout(r, 500));
                    }
                }
            }
            if (pendingSaveError) throw pendingSaveError;
            if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) return false;

            runReferralFromStartParam(safeUserId, (r) => {
                if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) return;
                if (r.ok) {
                    setProfile((p) => (p && String(p.id) === safeUserId ? { ...p, referralApplied: true } : p));
                } else if (r.status === 409) {
                    setProfile((p) => (p && String(p.id) === safeUserId ? { ...p, referralApplied: true } : p));
                }
            });

            // Шаг 2: Рассчитываем карту через chartService
            // API сам сохранит результат в БД (если БД доступна)
            setLoadingProgress(40);
            console.log('[App] Calculating natal chart...');
            
            const generatedChart = await getOrCalculateChart(
                pendingProfile,
                () => primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken),
            );
            if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) return false;
            
            if (!isReadableNatalChart(generatedChart)) {
                throw new Error('Не удалось получить данные карты. Попробуйте ещё раз.');
            }

            const canonicalBirth = generatedChart.birth;
            const canonicalLatitude = canonicalBirth?.latitude ?? generatedChart.latitude;
            const canonicalLongitude = canonicalBirth?.longitude ?? generatedChart.longitude;
            const canonicalFullProfile: UserProfile = {
                ...fullProfile,
                birthTime: canonicalBirth?.time?.localTime ?? fullProfile.birthTime,
                birthTimeMode: canonicalBirth?.time?.mode ?? fullProfile.birthTimeMode,
                birthTimeUncertaintyMinutes: canonicalBirth?.time?.uncertaintyMinutes
                    ?? fullProfile.birthTimeUncertaintyMinutes
                    ?? null,
                birthTimeRangeStart: canonicalBirth?.time?.rangeStart
                    ?? fullProfile.birthTimeRangeStart
                    ?? null,
                birthTimeRangeEnd: canonicalBirth?.time?.rangeEnd
                    ?? fullProfile.birthTimeRangeEnd
                    ?? null,
                birthPlace: canonicalBirth?.place || fullProfile.birthPlace,
                birthTimezone: canonicalBirth?.timezone || generatedChart.timezone || fullProfile.birthTimezone || null,
                birthLatitude: Number.isFinite(canonicalLatitude) ? canonicalLatitude : fullProfile.birthLatitude,
                birthLongitude: Number.isFinite(canonicalLongitude) ? canonicalLongitude : fullProfile.birthLongitude,
            };
            
            console.log('[App] Chart calculated');
            onPhaseChange('reading');
            clearNatalUnifiedReadingCache(safeUserId);
            // A saved, readable natal chart completes onboarding. The AI reading is
            // prepared separately by the server and must never block the first entry.
            // A failed or slow writer cannot make the already saved chart unusable.

            // Повтор после сбоя безопасен: профиль обновляется по тому же ID,
            // а chartService читает уже созданную primary chart без нового расчёта.
            if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) return false;
            await saveProfile(canonicalFullProfile);
            if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) return false;
            setProfile(canonicalFullProfile);
            if (!isGuestOnboarding) {
                void resolveAuthoritativeAdminStatus(safeUserId, canonicalFullProfile.isAdmin)
                    .then((authoritativeIsAdmin) => {
                        setProfile((current) => current && String(current.id) === safeUserId
                            ? { ...current, isAdmin: authoritativeIsAdmin }
                            : current);
                    });
            }

            const primaryKey = buildNatalChartCacheKey(canonicalFullProfile);
            primaryChartSessionRef.current = { key: primaryKey, data: generatedChart, promise: null };
            primaryChartDataRef.current = generatedChart;
            setChartLoadState('ready');
            setChartData(generatedChart);
            writeLocalNatalChart(canonicalFullProfile, generatedChart);
            notifyNativeResultReady(String(canonicalFullProfile.id), 'natal', primaryKey, true);
            setLoadingMessage(
                canonicalFullProfile.language === 'en'
                    ? tr('Preparing your horoscope') : 'Готовим твой гороскоп',
            );
            setLoadingProgress(82);
            void getPrimaryChartId(String(canonicalFullProfile.id))
                .then((primaryChartId) => {
                    const isCurrentOnboardingChart = () => (
                        primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)
                        && primaryChartDataRef.current === generatedChart
                    );
                    if (!isCurrentOnboardingChart()) return;
                    if (primaryChartId != null) {
                        setPrimaryChartId(primaryChartId);
                        writeLocalNatalChart(canonicalFullProfile, generatedChart, primaryChartId);
                    }
                    return undefined;
                })
                .catch((prewarmError: any) => {
                    console.warn('[App] Onboarding background content flow failed:', prewarmError?.message || prewarmError);
                });
            setLoadingProgress(90);

            setLoadingProgress(100);
            setLoadingMessage(undefined);
            // Onboarding opens Today for a waiting user, or offers it without
            // interrupting someone who chose to read their sign horoscope.
            return true;
            
        } catch (error: any) {
            if (!primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) return false;
            console.error('[App] Error during onboarding:', error);
            const originalMessage = error?.message || 'Неизвестная ошибка';
            const lowerMessage = originalMessage.toLowerCase();
            const errorMessage = lowerMessage.includes('location')
                || lowerMessage.includes('coordinates')
                || lowerMessage.includes('not found')
                ? 'Не удалось найти место рождения. Проверь написание и попробуй ещё раз.'
                : lowerMessage.includes('network')
                    || lowerMessage.includes('fetch')
                    || lowerMessage.includes('timeout')
                    ? 'Не удалось связаться с сервисом. Проверь интернет и попробуй ещё раз.'
                    : lowerMessage.includes('validation') || lowerMessage.includes('invalid')
                        ? 'Проверь введённые данные и попробуй ещё раз.'
                        : 'Не удалось сохранить данные и рассчитать карту. Попробуй ещё раз.';
            throw new Error(errorMessage);
        } finally {
            if (primaryChartRequestGuardRef.current.isCurrent(onboardingChartToken)) {
                setLoadingProgress(100);
                setLoadingMessage(undefined);
                setLoading(false);
            }
            onboardingCompletionRef.current = false;
        }
    };

    const handleProfileUpdate = useCallback((updatedProfile: UserProfile) => {
        const nextProfile = profile
            && String(profile.id) === String(updatedProfile.id)
            && !updatedProfile.legalAcknowledgements
            ? { ...updatedProfile, legalAcknowledgements: profile.legalAcknowledgements }
            : updatedProfile;
        const nextAccountKey = String(nextProfile.id || '');
        if (profile && String(profile.id) !== String(nextProfile.id)) {
            clearQueuedUserAppEvents();
            void clearNativeNotifications();
            clearLocalNatalChart(profile);
            clearNatalUnifiedReadingCache(String(profile.id));
            clearPersonalForecastSessionCache();
            resetPrimaryChartState();
            primaryChartRequestGuardRef.current.activateAccount(nextAccountKey);
            const nextMode: AuthSessionMode = nextProfile.isGuest ? 'guest' : 'account';
            setAuthSessionMode(nextMode);
            setAuthSessionModeState(nextMode);
            setProfile(nextProfile);
            setLoadingProgress(0);
            setLoading(true);
            setStartupRetryNonce((value) => value + 1);
            return;
        }
        primaryChartRequestGuardRef.current.activateAccount(nextAccountKey);
        if (profile && buildNatalChartCacheKey(profile) !== buildNatalChartCacheKey(nextProfile)) {
        }
        setProfile(nextProfile);
    }, [profile, resetPrimaryChartState]);

    const resetLocalAccountState = useCallback(async (
        nextMode: 'signed_out' | 'deleted',
        message: string,
    ) => {
        clearQueuedUserAppEvents();
        void clearNativeNotifications();
        if (profile) {
            if (nextMode === 'deleted') forgetAvatar(String(profile.id));
            clearLocalNatalChart(profile);
            clearNatalUnifiedReadingCache(String(profile.id));
        }
        clearPersonalForecastSessionCache();
        await Promise.allSettled([
            clearAppSessionAndLocalData(),
            clearNativeProviderCredentialState(),
        ]);
        setAuthSessionMode(nextMode);
        setAuthSessionModeState(nextMode);
        setAuthGateMessage(message);
        setProfile(null);
        setPendingPremiumRecovery(null);
        setPaywallContext(null);
        setPaywallResumeNotice(null);
        resetPrimaryChartState();
        restoredRuStoreUserRef.current = null;
        navigationHistoryRef.current = [];
        setStartupError(null);
        setLoadingMessage(undefined);
        setLoadingProgress(100);
        setView('onboarding');
        setLoading(false);
    }, [profile, resetPrimaryChartState]);

    const handleDeleteAccount = useCallback(async () => {
        await deleteCurrentAccount();
        await resetLocalAccountState(
            'deleted',
            'Аккаунт и связанные данные удалены. Можно создать новый аккаунт или войти в существующий.',
        );
    }, [resetLocalAccountState]);

    const handleLogout = useCallback(async () => {
        await logoutCurrentAccount();
        await resetLocalAccountState(
            'signed_out',
            'Ты вышел с этого устройства. Войди снова, чтобы вернуть карту, историю и Premium.',
        );
    }, [resetLocalAccountState]);

    useEffect(() => {
        const handleInvalidatedSession = (event: Event) => {
            const detail = (event as CustomEvent<AppSessionInvalidatedDetail>).detail;
            const blocked = detail?.code === 'ACCOUNT_BLOCKED';
            void resetLocalAccountState(
                'signed_out',
                blocked
                    ? 'Этот аккаунт заблокирован. Войди в другой аккаунт или обратись в поддержку.'
                    : 'Сессия завершена. Войди снова, чтобы вернуть карту, историю и Premium.',
            );
        };
        window.addEventListener(APP_SESSION_INVALIDATED_EVENT, handleInvalidatedSession);
        return () => window.removeEventListener(APP_SESSION_INVALIDATED_EVENT, handleInvalidatedSession);
    }, [resetLocalAccountState]);

    const resumeAuthenticatedStartup = useCallback((
        nextProfile: UserProfile,
        nextMode: 'telegram' | 'guest' | 'account',
    ) => {
        if (profile && String(profile.id) !== String(nextProfile.id)) {
            clearQueuedUserAppEvents();
            void clearNativeNotifications();
            clearLocalNatalChart(profile);
            clearNatalUnifiedReadingCache(String(profile.id));
            clearPersonalForecastSessionCache();
            resetPrimaryChartState();
            restoredRuStoreUserRef.current = null;
        }
        primaryChartRequestGuardRef.current.activateAccount(String(nextProfile.id || ''));
        setAuthSessionMode(nextMode);
        setAuthSessionModeState(nextMode);
        setAuthGateMessage(null);
        setStartupError(null);
        setProfile(nextProfile);
        setLoadingMessage(undefined);
        setLoadingProgress(0);
        setLoading(true);
        setStartupRetryNonce((value) => value + 1);
    }, [profile, resetPrimaryChartState]);

    const handleAccountLogin = useCallback((nextProfile: UserProfile) => {
        resumeAuthenticatedStartup(nextProfile, 'account');
    }, [resumeAuthenticatedStartup]);

    const handleGuestStart = useCallback(async () => {
        const previousMode = getAuthSessionMode();
        setAuthSessionMode('guest');
        setAuthSessionModeState('guest');
        try {
            const guestProfile = await startGuestAccount();
            resumeAuthenticatedStartup(guestProfile, 'guest');
        } catch (error) {
            setAuthSessionMode(previousMode);
            setAuthSessionModeState(previousMode);
            throw error;
        }
    }, [resumeAuthenticatedStartup]);

    useEffect(() => {
        const userId = profile?.id ? String(profile.id) : '';
        if (!userId || restoredRuStoreUserRef.current === userId) return;
        restoredRuStoreUserRef.current = userId;

        // The bridge is a no-op outside the explicit RuStore Android channel.
        // Apply only the backend-owned entitlement fields so a long restore
        // cannot roll back profile edits made in the meantime.
        void restoreRuStorePurchases(userId).then(async (results) => {
            if (activeProfileUserIdRef.current !== userId) return;
            const authoritative = results.find((result) => result.status === 'completed')
                || results.find((result) => result.status === 'inactive');
            if (!authoritative) return;
            let patch: PaymentProfilePatch | null = authoritative.entitlement
                ? paymentProfilePatchFromEntitlement(authoritative.entitlement)
                : null;
            if (!patch && authoritative.status === 'completed') {
                const refreshed = await getProfile().catch(() => null);
                if (!refreshed || String(refreshed.id) !== userId) return;
                patch = paymentProfilePatchFromProfile(refreshed);
            }
            if (!patch || activeProfileUserIdRef.current !== userId) return;
            setProfile((current) => mergePaymentProfilePatch(current, userId, patch));
            clearPersonalForecastSessionCache();
        }).catch(() => undefined);
    }, [profile?.id]);

    useEffect(() => {
        if (!profile?.id || notificationAttributionSentRef.current) return;
        const launch = notificationLaunchRef.current;
        if (!launch?.source) return;
        notificationAttributionSentRef.current = true;
        void recordNotificationAttribution({
            source: launch.source,
            scenario: launch.scenario,
            nl: launch.nl,
            section: launch.section,
            eventType: 'click',
        });
    }, [profile?.id]);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        let timer: number | null = null;

        const refreshDateKey = () => {
            if (timer !== null) window.clearTimeout(timer);
            const now = new Date();
            const nextDateKey = getPersonalForecastPeriodKey('day', now, currentDateTimezone);
            setCurrentDateKey((current) => current === nextDateKey ? current : nextDateKey);
            timer = window.setTimeout(
                refreshDateKey,
                millisecondsUntilNextForecastDay(now, currentDateTimezone),
            );
        };
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') refreshDateKey();
        };

        refreshDateKey();
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            if (timer !== null) window.clearTimeout(timer);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [currentDateTimezone]);

    useEffect(() => {
        if (!profile?.id || typeof document === 'undefined') return;

        void trackSessionActivity(true);

        // Foreground duration and subsequent visits are measured by useProductActivity.
    }, [profile?.id, trackSessionActivity]);

    useEffect(() => {
        if (!paywallContext || typeof window === 'undefined') return;
        const context = paywallContext;
        const host = paywallHostRef.current;
        if (!host) return;
        const activeElement = document.activeElement;
        if (
            activeElement instanceof HTMLElement
            && activeElement !== document.body
            && !host.contains(activeElement)
        ) {
            paywallTriggerRef.current = activeElement;
        }
        const trigger = paywallTriggerRef.current;
        host.focus({ preventScroll: true });
        const frame = window.requestAnimationFrame(() => {
            const closeButton = host.querySelector<HTMLButtonElement>(
                '.pw2-close, .pw2 .app-top-bar-side--start .app-top-bar-action',
            );
            const initialFocus = closeButton || getPaywallFocusableElements(host)[0] || host;
            initialFocus.focus({ preventScroll: true });
        });

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                paywallDismissRef.current(context);
                return;
            }
            trapPaywallTabKey(host, event);
        };

        document.addEventListener('keydown', handleKeyDown, true);
        return () => {
            window.cancelAnimationFrame(frame);
            document.removeEventListener('keydown', handleKeyDown, true);
            if (paywallTriggerRef.current !== trigger) return;
            window.requestAnimationFrame(() => {
                if (canRestorePaywallFocus(trigger)) {
                    trigger.focus({ preventScroll: true });
                }
            });
        };
    }, [paywallContext]);

    const paywallEventPayload = (
        context: PaywallContext,
        extra?: Record<string, unknown>,
    ) => ({
        entryPoint: context.entryPoint,
        placement: context.placement,
        featureKey: context.featureKey,
        triggerType: context.triggerType,
        returnView: context.returnView,
        returnAction: context.returnAction || undefined,
        returnEntityId: context.featureKey === 'natal_deep'
            ? context.returnEntityId || undefined
            : undefined,
        returnScrollAnchor: context.returnScrollAnchor || undefined,
        paywallInstanceId: context.paywallInstanceId,
        ...(extra || {}),
    });

    const paywallEventSource = (context: PaywallContext) => (
        context.entryPoint || context.placement
    );

    const restoreScrollAnchor = (
        anchor: string | null,
        options?: { focus?: boolean; restoreFocusTo?: HTMLElement | null },
    ) => {
        if ((!anchor && !options?.restoreFocusTo) || typeof window === 'undefined') return;
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                const target = anchor ? document.getElementById(anchor) : null;
                if (canRestorePaywallFocus(options?.restoreFocusTo)) {
                    options.restoreFocusTo.focus({ preventScroll: true });
                } else if (options?.focus) {
                    target?.focus({ preventScroll: true });
                }
                target?.scrollIntoView({ block: 'center' });
            });
        });
    };

    const returnFromPaywall = (
        context: PaywallContext,
        outcome: PaywallOutcome,
        notice?: string,
    ) => {
        const destination = resolvePaywallOutcome(context, outcome);
        const trigger = paywallTriggerRef.current;
        paywallTriggerRef.current = null;
        if (context.placement === 'today') setDashboardPeriod('day');
        if (outcome === 'purchase_succeeded' && context.placement === 'week') setDashboardPeriod('week');
        if (outcome === 'purchase_succeeded' && context.placement === 'month') setDashboardPeriod('month');
        setPaywallContext(null);
        setPaywallResumeNotice(null);
        setPremiumContinuation(destination.shouldOpenFeature ? context : null);
        setView(destination.view);
        if (notice) setCheckoutNotice(notice);
        restoreScrollAnchor(destination.scrollAnchor, {
            focus: !destination.shouldOpenFeature,
            restoreFocusTo: destination.shouldOpenFeature ? null : trigger,
        });
    };
    paywallDismissRef.current = (context) => returnFromPaywall(context, 'close');

    const paymentPatchFromServer = async (
        expectedUserId: string,
    ): Promise<PaymentProfilePatch | null> => {
        const fresh = await pollForPaymentEntitlement({
            load: () => getProfile({ maxAttempts: 1, timeoutMs: 5_000 }),
            isEntitled: (candidate) => (
                String(candidate.id) === expectedUserId && hasActivePremium(candidate)
            ),
        });
        return fresh
            ? paymentProfilePatchFromProfile(fresh)
            : null;
    };

    const paymentPatchFromValidatedPayment = async (
        result: Extract<PaymentResult, { status: 'completed' }>,
        expectedUserId: string,
    ): Promise<PaymentProfilePatch | null> => (
        result.entitlement
            ? paymentProfilePatchFromEntitlement(result.entitlement)
            : paymentPatchFromServer(expectedUserId)
    );

    const purchasePremiumPlan = async (
        planId: PremiumPlanId,
        contextOverride?: PaywallContext,
    ): Promise<PaywallPurchaseStatus> => {
        const context = paywallContext || contextOverride;
        if (!profile || !context) return 'unavailable';
        const paymentUserId = String(profile.id);
        const startedFromFullscreenPaywall = isCurrentPaywallInstance(paywallContextRef.current, context);
        const finishPurchase = (outcome: PaywallOutcome, notice: string) => {
            const activeContext = paywallContextRef.current;
            if (activeContext && isCurrentPaywallInstance(activeContext, context)) {
                returnFromPaywall(activeContext, outcome, notice);
            }
            setCheckoutNotice(notice);
        };
        const applyCompletedPurchase = (validatedPatch: PaymentProfilePatch) => {
            setProfile((current) => mergePaymentProfilePatch(current, paymentUserId, validatedPatch));
            firstValueReachedRef.current = true;
            setFirstValueReached(true);
            clearPersonalForecastSessionCache();
            void recordUserAppEvent({
                eventType: 'purchase_succeeded',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, {
                    planId,
                    entitlementState: validatedPatch.premiumEntitlement?.state || 'paid',
                    entitlementEndsAt: validatedPatch.premiumEntitlement?.endsAt || undefined,
                }),
            });
            finishPurchase('purchase_succeeded', 'Plus открыт. Возвращаем туда, где ты остановился.');
            showActionFeedback(ACTION_FEEDBACK.premiumActive);
            setPlusWelcomeOpen(true);
            return 'completed' as const;
        };
        void recordUserAppEvent({
            eventType: 'checkout_started',
            section: 'premium',
            source: paywallEventSource(context),
            eventPayload: paywallEventPayload(context, { planId }),
        });

        const paymentResult = await getPaymentProvider().purchase(profile, planId);
        if (activeProfileUserIdRef.current !== paymentUserId) return 'failed';
        if (
            (paymentResult.status === 'unavailable' || paymentResult.status === 'failed')
            && paymentResult.reason === 'RECOVERY_IDENTITY_REQUIRED'
        ) {
            void recordUserAppEvent({
                eventType: 'purchase_failed',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, { planId, reasonCode: paymentResult.reason }),
            });
            setPendingPremiumRecovery({ context, planId });
            setPaywallInitialPlanId(planId);
            setPaywallResumeNotice(null);
            const canOpenRecovery = startedFromFullscreenPaywall
                ? isCurrentPaywallInstance(paywallContextRef.current, context)
                : !paywallContextRef.current && viewRef.current === context.returnView;
            if (!canOpenRecovery) {
                setCheckoutNotice(paymentFailureCopy(paymentResult.reason, 'ru'));
                return 'recovery_required';
            }
            setPaywallContext(null);
            setNavigationSheet(null);
            setView('settings');
            if (typeof window !== 'undefined') {
                window.requestAnimationFrame(() => {
                    window.requestAnimationFrame(() => {
                        const recoveryIdentity = document.getElementById('recovery-identity');
                        recoveryIdentity?.focus({ preventScroll: true });
                        recoveryIdentity?.scrollIntoView({ block: 'start' });
                    });
                });
            }
            return 'recovery_required';
        }
        if (paymentResult.status === 'pending') {
            if (paymentResult.reason.startsWith('TELEGRAM_')) {
                const validatedPatch = await paymentPatchFromServer(paymentUserId);
                if (activeProfileUserIdRef.current !== paymentUserId) return 'failed';
                if (validatedPatch && hasActivePremium(validatedPatch)) {
                    return applyCompletedPurchase(validatedPatch);
                }
            }
            setCheckoutNotice(paymentResult.reason.startsWith('TELEGRAM_')
                ? 'Telegram ещё подтверждает оплату. Не открывай новый счёт, Premium включится после подтверждения.'
                : 'Оплата ещё обрабатывается в RuStore. Дождись результата или нажми «Восстановить покупку».');
            return 'pending';
        }
        if (paymentResult.status === 'inactive') {
            const inactivePatch = paymentProfilePatchFromEntitlement(paymentResult.entitlement);
            setProfile((current) => mergePaymentProfilePatch(current, paymentUserId, inactivePatch));
            clearPersonalForecastSessionCache();
            void recordUserAppEvent({
                eventType: 'purchase_failed',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, { planId, reasonCode: paymentResult.reason }),
            });
            finishPurchase(
                'checkout_failed',
                paymentFailureCopy(paymentResult.reason, 'ru')
                    || 'Подписка сейчас не активна. Проверь её статус в RuStore, повторно покупать не нужно.',
            );
            return 'failed';
        }
        if (paymentResult.status === 'cancelled') {
            void recordUserAppEvent({
                eventType: 'purchase_cancelled',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, { planId, reasonCode: 'CHECKOUT_CANCELLED' }),
            });
            finishPurchase('checkout_cancelled', 'Оплата не завершена. Деньги не списаны.');
            return 'cancelled';
        }
        if (paymentResult.status === 'unavailable') {
            void recordUserAppEvent({
                eventType: 'purchase_failed',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, { planId, reasonCode: paymentResult.reason }),
            });
            finishPurchase('checkout_unavailable', 'Покупка сейчас недоступна. Уже действующий Premium продолжит работать.');
            return 'unavailable';
        }
        if (paymentResult.status === 'failed') {
            void recordUserAppEvent({
                eventType: 'purchase_failed',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, { planId, reasonCode: paymentResult.reason }),
            });
            finishPurchase(
                'checkout_failed',
                paymentFailureCopy(paymentResult.reason, 'ru')
                    || 'Не удалось открыть оплату. Проверь RuStore и подключение к интернету.',
            );
            return 'failed';
        }

        const validatedPatch = await paymentPatchFromValidatedPayment(paymentResult, paymentUserId);
        if (activeProfileUserIdRef.current !== paymentUserId) return 'failed';
        if (!validatedPatch || !hasActivePremium(validatedPatch)) {
            if (!paymentResult.entitlement) {
                setCheckoutNotice('Оплата завершена, но сервер ещё подтверждает Premium. Новый счёт не откроется, проверь статус этой же кнопкой.');
                return 'pending';
            }
            void recordUserAppEvent({
                eventType: 'purchase_failed',
                section: 'premium',
                source: paywallEventSource(context),
                eventPayload: paywallEventPayload(context, { planId, reasonCode: 'BACKEND_ENTITLEMENT_MISSING' }),
            });
            finishPurchase('checkout_failed', 'Не удалось открыть оплату. Проверь RuStore и подключение к интернету.');
            return 'failed';
        }

        return applyCompletedPurchase(validatedPatch);
    };

    const restorePremiumPurchases = async (
        context?: PaywallContext,
    ): Promise<PurchaseRestoreStatus> => {
        const restoreUserId = profile?.id ? String(profile.id) : '';
        if (!restoreUserId) throw new Error('RUSTORE_RESTORE_ACCOUNT_REQUIRED');
        const analyticsContext = context || createPaywallContextFromRequest({
            source: 'settings',
            currentView: viewRef.current,
        });
        void recordUserAppEvent({
            eventType: 'restore_started',
            section: 'premium',
            source: paywallEventSource(analyticsContext),
            eventPayload: paywallEventPayload(analyticsContext),
        });
        const results = await restoreRuStorePurchases(restoreUserId);
        if (activeProfileUserIdRef.current !== restoreUserId) {
            throw new Error('RUSTORE_RESTORE_ACCOUNT_CHANGED');
        }
        const completed = results.find((result): result is Extract<PaymentResult, { status: 'completed' }> => (
            result.status === 'completed'
        ));
        const inactive = results.find((result): result is Extract<PaymentResult, { status: 'inactive' }> => (
            result.status === 'inactive'
        ));
        const pending = results.find((result): result is Extract<PaymentResult, { status: 'pending' }> => (
            result.status === 'pending'
        ));
        const validatedPatch = completed
            ? await paymentPatchFromValidatedPayment(completed, restoreUserId)
            : (inactive ? paymentProfilePatchFromEntitlement(inactive.entitlement) : null);
        if (activeProfileUserIdRef.current !== restoreUserId) {
            throw new Error('RUSTORE_RESTORE_ACCOUNT_CHANGED');
        }
        if (inactive && !completed && validatedPatch) {
            setProfile((current) => mergePaymentProfilePatch(current, restoreUserId, validatedPatch));
            clearPersonalForecastSessionCache();
            void recordUserAppEvent({
                eventType: 'restore_failed',
                section: 'premium',
                source: paywallEventSource(analyticsContext),
                eventPayload: paywallEventPayload(analyticsContext, {
                    reasonCode: inactive.reason,
                }),
            });
            throw new Error(inactive.reason);
        }
        if (!validatedPatch || !hasActivePremium(validatedPatch)) {
            if (!completed && !inactive && pending) return 'pending';
            const reason = results.find((result) => (
                result.status === 'inactive'
                || result.status === 'failed'
                || result.status === 'unavailable'
            ));
            const reasonCode = reason && 'reason' in reason ? reason.reason : 'NO_VALID_PURCHASE';
            void recordUserAppEvent({
                eventType: 'restore_failed',
                section: 'premium',
                source: paywallEventSource(analyticsContext),
                eventPayload: paywallEventPayload(analyticsContext, {
                    reasonCode,
                }),
            });
            throw new Error(reasonCode);
        }
        setProfile((current) => mergePaymentProfilePatch(current, restoreUserId, validatedPatch));
        firstValueReachedRef.current = true;
        setFirstValueReached(true);
        clearPersonalForecastSessionCache();
        showActionFeedback(ACTION_FEEDBACK.premiumRestored);
        void recordUserAppEvent({
            eventType: 'restore_succeeded',
            section: 'premium',
            source: paywallEventSource(analyticsContext),
            eventPayload: paywallEventPayload(analyticsContext, {
                entitlementState: validatedPatch.premiumEntitlement?.state || 'paid',
                entitlementEndsAt: validatedPatch.premiumEntitlement?.endsAt || undefined,
            }),
        });
        if (context && isCurrentPaywallInstance(paywallContextRef.current, context)) {
            returnFromPaywall(
                paywallContextRef.current!,
                'purchase_succeeded',
                'Premium открыт. Возвращаем туда, где ты остановился.',
            );
        } else if (context) {
            setCheckoutNotice('Premium открыт. Текущий экран оставлен без изменений.');
        }
        return 'completed';
    };

    const requestPremium = async (
        source = 'app',
        eventPayload?: Record<string, unknown>,
        planId?: PremiumPlanId,
        options?: { bypassFirstValueGate?: boolean },
    ) => {
        if (!profile) return;
        if (planId) {
            await purchasePremiumPlan(planId);
            return;
        }
        const context = createPaywallContextFromRequest({
            source,
            payload: eventPayload,
            currentView: viewRef.current,
        });
        const isExplicitPaidFeatureRequest = context.triggerType === 'locked_feature';
        setPaywallInitialPlanId('premium_quarter');
        setPaywallResumeNotice(null);
        setPremiumContinuation(null);
        if (isExplicitPaidFeatureRequest) {
            void recordUserAppEvent({
                eventType: 'locked_feature_tapped',
                section: 'premium',
                source,
                eventPayload: paywallEventPayload(context),
            });
        }
        if (
            !hasActivePremium(profile)
            && !firstValueReachedRef.current
            && !isExplicitPaidFeatureRequest
            && !options?.bypassFirstValueGate
        ) {
            setPaywallContext(null);
            setDashboardPeriod('day');
            setView('dashboard');
            setCheckoutNotice(profile.language === 'en'
                ? tr('Your personal Today comes first. Read the open part, then Premium options will appear.') : 'Сначала, твой личный Today. Прочитай открытую часть, и затем появятся возможности Premium.');
            return;
        }
        // A controlled Week/Month request can leave Today mounted behind the
        // paywall. Disarm it now so close/cancel cannot immediately retrigger;
        // purchase success restores the requested period in returnFromPaywall.
        if (!hasActivePremium(profile) && (context.placement === 'week' || context.placement === 'month')) {
            setDashboardPeriod('day');
        }
        setPaywallContext(context);
        void recordUserAppEvent({
            eventType: 'paywall_impression',
            section: 'premium',
            source,
            eventPayload: paywallEventPayload(context, { defaultPlanId: 'premium_quarter' }),
        });
    };

    // Navigation logic: user-facing screens should return to the screen they were opened from.
    const pushReturnView = useCallback((fromView: ViewState) => {
        if (fromView === 'onboarding' || fromView === 'paywall') return;
        const stack = navigationHistoryRef.current;
        if (stack[stack.length - 1] !== fromView) {
            navigationHistoryRef.current = [...stack, fromView].slice(-12);
            appDebugLog('navigation', {
                action: 'push_return',
                from: fromView,
                history: navigationHistoryRef.current,
            });
        }
    }, []);

    const openNatalSetupOnboarding = useCallback((returnView?: ViewState, targetView: ViewState = 'chart') => {
        if (!androidUpdate.allowNavigation(targetView)) return;
        const currentView = viewRef.current;
        const safeReturnView =
            returnView && returnView !== 'onboarding' && returnView !== 'paywall'
                ? returnView
                : 'dashboard';

        appDebugLog('navigation', {
            action: 'open_natal_setup',
            from: currentView,
            to: 'onboarding',
            returnView: safeReturnView,
            targetView,
            historyBeforeSet: navigationHistoryRef.current,
        });

        onboardingTargetViewRef.current = targetView;
        setChartReturnView(safeReturnView === 'chart' ? 'dashboard' : safeReturnView);
        setOnboardingInitialStep('birth');
        setView('onboarding');
    }, [androidUpdate.allowNavigation]);

    const getFeatureAccess = useCallback((featureKey: FeatureKey) => (
        canAccessFeature(featureKey, profile, {
            chartData: chartData ?? primaryChartDataRef.current,
            primaryChartId: primaryChartId ?? activeChartId ?? null,
        })
    ), [activeChartId, chartData, primaryChartId, profile]);

    const gateFeatureAccess = useCallback((featureKey: FeatureKey, targetView: ViewState) => {
        if (!androidUpdate.allowNavigation(targetView)) return false;
        const access = getFeatureAccess(featureKey);
        if (access.allowed) return true;

        appDebugLog('navigation', {
            action: 'feature_gate',
            featureKey,
            status: access.status,
            targetView,
            hasPremium: access.hasPremium,
            hasChart: access.hasChart,
        });

        if (access.status === 'needs_chart') {
            openNatalSetupOnboarding(viewRef.current, targetView);
            return false;
        }

        if (access.status === 'needs_premium') {
            void requestPremium('feature_gate', {
                placement: featureKey === 'synastry_by_charts'
                    ? 'compatibility_by_charts'
                    : 'deep_natal',
                featureKey,
                triggerType: 'locked_feature',
                returnView: viewRef.current,
            });
            return false;
        }

        return false;
    }, [androidUpdate.allowNavigation, getFeatureAccess, openNatalSetupOnboarding]);

    const navigateTo = useCallback((newView: ViewState, options?: { replace?: boolean }) => {
        if (!profile) return;
        if (!androidUpdate.allowNavigation(newView)) return;
        const currentView = viewRef.current;

        if (PRIMARY_CHART_NAVIGATION_VIEWS.has(newView)) {
            setActiveChartId(undefined);
            setActiveChartSubject(null);
            if (primaryChartDataRef.current) {
                setChartData(primaryChartDataRef.current);
            }
        }

        if (newView === currentView) return;

        if (!options?.replace) {
            pushReturnView(currentView);
        }

        appDebugLog('navigation', {
            action: 'navigate_to',
            from: currentView,
            to: newView,
            replace: !!options?.replace,
            historyBeforeSet: navigationHistoryRef.current,
        });

        if (newView === 'chart') {
            setChartReturnView(currentView === 'chart' ? 'dashboard' : currentView);
        }

        setView(newView);
    }, [androidUpdate.allowNavigation, getFeatureAccess, openNatalSetupOnboarding, profile, pushReturnView]);

    const refreshPrimaryChartState = useCallback(async () => {
        if (!profile?.id) return;
        const targetProfile = profile;
        const accountKey = String(targetProfile.id);
        const requestToken = primaryChartRequestGuardRef.current.begin(accountKey);
        if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
        try {
            let [freshChart, freshPrimaryChartId] = await Promise.all([
                getChartFromDB(accountKey),
                getPrimaryChartId(accountKey),
            ]);
            if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
            if (!freshChart || !natalChartMatchesProfile(freshChart, targetProfile)) {
                freshChart = await getOrCalculateChart(
                    targetProfile,
                    () => primaryChartRequestGuardRef.current.isCurrent(requestToken),
                );
                if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
                freshPrimaryChartId = await getPrimaryChartId(accountKey);
                if (!primaryChartRequestGuardRef.current.isCurrent(requestToken)) return;
            }
            const key = buildNatalChartCacheKey(targetProfile);
            primaryChartSessionRef.current = { key, data: freshChart, promise: null };
            primaryChartDataRef.current = freshChart;
            clearNatalUnifiedReadingCache(accountKey);
            if (freshChart) {
                writeLocalNatalChart(targetProfile, freshChart, freshPrimaryChartId ?? undefined);
            } else {
                clearLocalNatalChart(targetProfile);
            }
            setPrimaryChartId(freshPrimaryChartId);
            setChartLoadState(freshChart?.sun && freshChart?.moon ? 'ready' : 'error');
            setChartData(freshChart);
            setActiveChartId(undefined);
            setActiveChartSubject(null);
        } catch (error) {
            console.error('[App] Failed to refresh primary chart state:', error);
            // Keep the existing local/session chart on transient DB errors.
        }
    }, [primaryChartId, profile]);

    const handleBack = useCallback(async () => {
        if (navigationSheet) {
            setNavigationSheet(null);
            return;
        }
        if (paywallContext) {
            returnFromPaywall(paywallContext, 'close');
            return;
        }
        const currentView = viewRef.current;
        const fallbackView =
            currentView === 'charts'
                  ? chartsReturnView
                  : currentView === 'personality'
                    ? 'chart'
                  : currentView === 'chart'
                      ? chartReturnView
                      : 'dashboard';
        const returnView = navigationHistoryRef.current.pop() || fallbackView;

        appDebugLog('navigation', {
            action: 'go_back',
            from: currentView,
            to: returnView,
            fallbackView,
            chartReturnView,
            chartsReturnView,
            historyAfterPop: navigationHistoryRef.current,
            activeChartId: !!activeChartId,
        });

        // Keep screen-specific return paths explicit for management flows.
        if (currentView === 'chart') {
            if (activeChartId) {
                if (primaryChartDataRef.current) {
                    setChartData(primaryChartDataRef.current);
                }
                setActiveChartId(undefined);
                setActiveChartSubject(null);
            } else {
                setActiveChartId(undefined);
                setActiveChartSubject(null);
            }

            setChartReturnView('dashboard');
            setView(returnView);
            return;
        }
        setView(returnView);
    }, [activeChartId, chartReturnView, chartsReturnView, navigationSheet, paywallContext]);

    const handleSurfaceBack = useCallback(() => {
        if (navigationSheet || paywallContext) {
            void handleBack();
            return;
        }
        const detail: NativeBackEventDetail = { handled: false };
        window.dispatchEvent(new CustomEvent<NativeBackEventDetail>(NATIVE_BACK_EVENT, { detail }));
        if (!detail.handled) void handleBack();
    }, [handleBack, navigationSheet, paywallContext]);

    useEffect(() => {
        setNavigationSheet(null);
    }, [view]);

    // Нативная кнопка «назад» Telegram заменяет нижний таб-бар:
    // на главной скрыта, на остальных экранах показывается и ведёт назад.
    useEffect(() => {
        const tg = (window as any).Telegram?.WebApp;
        const backButton = tg?.BackButton;
        if (!backButton) return;
        const handler = handleSurfaceBack;
        const isRoot = !paywallContext
            && !navigationSheet
            && (view === 'onboarding' || (view === 'dashboard' && navigationHistoryRef.current.length === 0));
        if (isRoot) {
            backButton.hide?.();
            return;
        }
        backButton.onClick?.(handler);
        backButton.show?.();
        return () => { backButton.offClick?.(handler); };
    }, [handleSurfaceBack, navigationSheet, paywallContext, view]);

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        let disposed = false;
        let backHandle: { remove: () => Promise<void> } | undefined;
        let appStateHandle: { remove: () => Promise<void> } | undefined;
        let lastRootBackAt = 0;

        void CapacitorApp.addListener('backButton', () => {
            if (navigationSheet || paywallContext) {
                void handleBack();
                return;
            }
            const detail: NativeBackEventDetail = { handled: false };
            window.dispatchEvent(new CustomEvent<NativeBackEventDetail>(NATIVE_BACK_EVENT, { detail }));
            if (detail.handled) return;

            const currentView = viewRef.current;
            if (currentView !== 'onboarding' && (currentView !== 'dashboard' || navigationHistoryRef.current.length > 0)) {
                void handleBack();
                return;
            }

            const now = Date.now();
            if (now - lastRootBackAt <= 1_800) {
                void CapacitorApp.exitApp();
                return;
            }
            lastRootBackAt = now;
        }).then((handle) => {
            if (disposed) void handle.remove();
            else backHandle = handle;
        });

        void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
            setNativeNotificationForeground(isActive);
            setNativeActive(isActive);
            if (isActive) setNativeTapVersion((value) => value + 1);
            if (!isActive) return;
            const nextDateKey = getPersonalForecastPeriodKey(
                'day',
                new Date(),
                currentDateTimezone,
            );
            setCurrentDateKey((current) => current === nextDateKey ? current : nextDateKey);
        }).then((handle) => {
            if (disposed) void handle.remove();
            else appStateHandle = handle;
        });

        return () => {
            disposed = true;
            void backHandle?.remove();
            void appStateHandle?.remove();
        };
    }, [currentDateTimezone, handleBack, navigationSheet, paywallContext]);

    const openCharts = useCallback((returnView: ViewState) => {
        setChartsReturnView(returnView);
        navigateTo('charts');
    }, [navigateTo]);

    const openSynastryWithPrefill = useCallback((prefill: SynastryPrefill) => {
        if (!gateFeatureAccess('synastry_by_charts', 'synastry')) return;
        if (profile?.id) noteCompatibilityOpened(String(profile.id), prefill?.partnerChartId ?? null);
        setSynastryPrefill(prefill);
        navigateTo('synastry');
    }, [gateFeatureAccess, navigateTo, profile?.id]);

    const openPersonalityReport = useCallback(() => {
        if (!chartData) {
            openNatalSetupOnboarding(viewRef.current, 'personality');
            return;
        }
        navigateTo('personality');
    }, [chartData, navigateTo, openNatalSetupOnboarding]);

    const openBottomToday = useCallback(() => {
        setDashboardPeriod('day');
        navigateTo('dashboard');
    }, [navigateTo]);

    const openBottomZodiac = useCallback(() => {
        navigateTo('horoscope');
    }, [navigateTo]);

    const openBottomNatal = useCallback(() => {
        navigateTo('chart');
    }, [navigateTo]);

    const openSynastryFromHome = useCallback(() => {
        if (profile?.id) noteCompatibilityOpened(String(profile.id));
        setSynastryPrefill(null);
        navigateTo('synastry');
    }, [navigateTo, profile?.id]);

    // Lock-screen controls for forecasts, stories and calm sounds (Android media notification / browser Media Session).
    const mediaLanguageRef = useRef<'ru' | 'en'>('ru');
    mediaLanguageRef.current = profile?.language === 'en' ? 'en' : 'ru';
    useEffect(() => startMediaSessionBridge(() => mediaLanguageRef.current), []);

    const openBirthTimeEdit = useCallback(() => {
        setOnboardingPrefillSaved(true);
        openNatalSetupOnboarding('dashboard', 'dashboard');
    }, [openNatalSetupOnboarding]);

    useEffect(() => {
        if (view !== 'onboarding') setOnboardingPrefillSaved(false);
    }, [view]);

    const openProfileSheet = useCallback(() => {
        setNavigationSheet('profile');
    }, []);
    // «Отдых» opens the calm part of the services: sounds first, then stories, tests and anti-stress.
    // «Моя карта» parts: Карта, Матрица, Числа, Таро, Руны.
    const openMyChartSegment = useCallback((segment: 'natal' | 'matrix' | 'numbers' | 'tarot' | 'runes') => {
        navigateTo(segment === 'natal' ? 'chart' : segment, { replace: true });
    }, [navigateTo]);
    const openNavigationServices = useCallback(() => {
        setNavigationSheet(null);
        setServiceTab('sounds');
        navigateTo('services');
    }, [navigateTo]);
    const openNavigationCompatibility = useCallback(() => {
        setNavigationSheet(null);
        openSynastryFromHome();
    }, [openSynastryFromHome]);
    const openNavigationNatal = useCallback(() => {
        setNavigationSheet(null);
        openBottomNatal();
    }, [openBottomNatal]);
    const openProfileCharts = useCallback(() => {
        const returnView = viewRef.current === 'charts' ? 'dashboard' : viewRef.current;
        setNavigationSheet(null);
        openCharts(returnView);
    }, [openCharts]);
    const openServiceStore = useCallback(() => {
        setServiceTab('store');
        setNavigationSheet(null);
        if (viewRef.current !== 'services') navigateTo('services');
    }, [navigateTo]);
    const managePremiumSubscription = useCallback(async () => {
        const opened = await openRuStoreSubscriptionManagement();
        if (!opened) {
            setCheckoutNotice('Не удалось открыть управление подпиской. Открой раздел подписок в RuStore.');
        }
        return opened;
    }, []);
    const completePremiumRecoveryIdentity = useCallback(() => {
        if (!pendingPremiumRecovery) return;
        const pending = pendingPremiumRecovery;
        setPendingPremiumRecovery(null);
        setPaywallInitialPlanId(pending.planId);
        setPaywallResumeNotice('Способ восстановления привязан. Выбранный тариф сохранён, можно продолжить покупку.');
        setView(pending.context.returnView);
        setPaywallContext(pending.context);
    }, [pendingPremiumRecovery]);

    // Today is a root only when there is no previous screen; overlays close first.
    const canSwipeBack =
        view !== 'onboarding' &&
        view !== 'paywall' &&
        (view !== 'dashboard' || navigationHistoryRef.current.length > 0 || Boolean(navigationSheet || paywallContext));
    useSwipeBack({
        onSwipeBack: handleSurfaceBack,
        enabled: canSwipeBack,
        threshold: 70,
        edgeWidth: 30,
    });

    const retryStartup = () => {
        setStartupError(null);
        setLoadingMessage(undefined);
        setLoadingProgress(0);
        setLoading(true);
        setStartupRetryNonce((value) => value + 1);
    };

    const handleLegalAcknowledgementsAccepted = useCallback((legalAcknowledgements: NonNullable<UserProfile['legalAcknowledgements']>) => {
        setProfile((current) => current ? { ...current, legalAcknowledgements } : current);
    }, []);

    useEffect(() => {
        if (!nativeNotificationsAvailable() || loading) return;
        if (!profile || requiresExplicitAuthentication(authSessionMode)) {
            void clearNativeNotifications();
            return;
        }
        void setNativeNotificationContext({
            accountId: String(profile.id), language: profile.language === 'en' ? 'en' : 'ru', isSetup: !!profile.isSetup,
            name: profile.name, birthDate: profile.birthDate, selectedSign: profile.selectedZodiacSign, forecastProfile: profile,
        });
    }, [loading, profile?.id, profile?.language, profile?.isSetup, profile?.name, profile?.birthDate, profile?.selectedZodiacSign, authSessionMode]);

    useEffect(() => {
        if (!nativeNotificationsAvailable()) return;
        let disposed = false;
        let remove: (() => Promise<void>) | undefined;
        void listenNativeNotificationTap(() => setNativeTapVersion((value) => value + 1))?.then((handle) => {
            if (disposed) void handle.remove();
            else remove = () => handle.remove();
        }).catch(() => undefined);
        const onVisibility = () => {
            if (document.visibilityState === 'hidden') {
                setNativeNotificationForeground(false);
                setNativeActive(false);
            } else {
                // Consult Android: a WebView visibility event alone does not prove the activity resumed.
                void CapacitorApp.getState().then(({ isActive }) => {
                    if (disposed) return;
                    setNativeNotificationForeground(isActive);
                    setNativeActive(isActive);
                    if (isActive) setNativeTapVersion((value) => value + 1);
                }).catch(() => undefined);
            }
        };
        document.addEventListener('visibilitychange', onVisibility);
        onVisibility();
        return () => { disposed = true; document.removeEventListener('visibilitychange', onVisibility); void remove?.(); };
    }, []);

    useEffect(() => {
        if (loading || !profile || !nativeActive || requiresExplicitAuthentication(authSessionMode)
            || !legalAcknowledgementGateContract.hasAcceptedEveryDocument(profile.legalAcknowledgements || null)) return;
        void consumeNativeNotificationTap(String(profile.id)).then((route) => {
            if (!route) return;
            setNavigationSheet(null);
            setPaywallContext(null);
            if (route === 'today') openBottomToday();
            else if (route === 'natal') openBottomNatal();
            else if (route === 'horoscope') openBottomZodiac();
            else if (route === 'mood') navigateTo('mood');
            else if (route === 'stories') navigateTo('stories');
            else if (route === 'day-card') {
                openOnNextEntry('nebo.open.tarot', 'day');
                setNativeDayCardVersion((version) => version + 1);
                navigateTo('tarot');
            }
            else if (route === 'answer') { openBottomNatal(); setNatalQuestionRequest(Date.now()); }
            else if (route.startsWith('friend:')) { setPushFriendId(route.slice('friend:'.length)); navigateTo('friends'); }
            else openSynastryFromHome();
        });
    }, [loading, profile?.id, profile?.legalAcknowledgements, authSessionMode, nativeActive, nativeTapVersion, openBottomToday, openBottomNatal, openBottomZodiac, openSynastryFromHome, setPaywallContext, navigateTo]);

    // Один раз после онбординга — системный запрос на уведомления, когда человек уже на главной.
    useEffect(() => {
        if (loading || !profile?.isSetup || !nativeActive || view !== 'dashboard' || paywallContext || navigationSheet
            || requiresExplicitAuthentication(authSessionMode)
            || !legalAcknowledgementGateContract.hasAcceptedEveryDocument(profile.legalAcknowledgements || null)) return;
        const accountId = String(profile.id);
        const timer = window.setTimeout(() => void offerNativeNotificationsOnce(accountId), 4000);
        return () => window.clearTimeout(timer);
    }, [loading, profile?.id, profile?.isSetup, profile?.legalAcknowledgements, nativeActive, view, paywallContext, navigationSheet, authSessionMode]);

    useEffect(() => {
        if (!loading && profile && nativeActive && view === 'dashboard' && dashboardPeriod === 'day'
            && !requiresExplicitAuthentication(authSessionMode)
            && legalAcknowledgementGateContract.hasAcceptedEveryDocument(profile.legalAcknowledgements || null)
            && !paywallContext && !navigationSheet && document.visibilityState === 'visible'
            && nativeReadyDay?.accountId === String(profile.id) && nativeReadyDay.periodKey === currentDateKey) {
            markNativeTodayRead(String(profile.id));
        }
    }, [loading, profile?.id, profile?.legalAcknowledgements, authSessionMode, nativeActive, view, dashboardPeriod, paywallContext, navigationSheet, nativeReadyDay, currentDateKey]);

    if (!loading && requiresExplicitAuthentication(authSessionMode)) {
        return (
            <AuthGate
                deleted={authSessionMode === 'deleted'}
                message={authGateMessage}
                onAccountLogin={handleAccountLogin}
                onGuestStart={handleGuestStart}
            />
        );
    }

    if (startupError) {
        return (
            <div className="nebo-startup-error fixed inset-0 flex h-[100dvh] items-center justify-center bg-white px-6 text-[#1f1f1f]">
                {/* App.tsx sits outside Tailwind's content globs, so this screen styles itself inline. */}
                <div style={{ display: 'flex', width: '100%', maxWidth: 360, flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    {/* The logo art is taller than its box; clip it so it never covers the heading. */}
                    <div style={{ display: 'flex', width: '100%', height: 112, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 20 }}>
                        <NeboLogo size="standard" priority />
                    </div>
                    <h1 style={{ position: 'relative', zIndex: 1, margin: '0 0 12px', fontSize: 26, fontWeight: 650, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                        Не удалось открыть профиль
                    </h1>
                    <p className="nebo-startup-error-text" style={{ margin: '0 0 20px', fontSize: 15, lineHeight: 1.55, color: '#4f4b45' }}>{startupError}</p>
                    <p className="nebo-startup-error-note" style={{ width: '100%', margin: '0 0 24px', padding: '12px 16px', borderRadius: 16, background: '#f4f6fa', fontSize: 14, lineHeight: 1.45, color: '#45413d' }}>
                        Если включён VPN, выключи его и попробуй ещё раз. Иногда VPN мешает приложению подключиться.
                    </p>
                    <button
                        type="button"
                        className="nebo-startup-error-cta"
                        style={{ width: '100%', maxWidth: 280, minHeight: 48, padding: '12px 24px', border: 0, borderRadius: 999, background: '#1f1f1f', color: '#fff', fontSize: 15, fontWeight: 650, cursor: 'pointer' }}
                        onClick={retryStartup}
                    >
                        Попробовать снова
                    </button>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <Loading
                message={loadingMessage || getText(profile?.language || 'ru', 'loading')}
                progress={loadingProgress}
            />
        );
    }

    if (!profile) {
        return (
            <AuthGate
                message="Сессия не найдена. Продолжи без аккаунта или войди в существующий."
                onAccountLogin={handleAccountLogin}
                onGuestStart={handleGuestStart}
            />
        );
    }

    if (!legalAcknowledgementGateContract.hasAcceptedEveryDocument(
        profile.legalAcknowledgements || null,
    )) {
        return (
            <LegalAcknowledgementGate
                language={profile.language || 'ru'}
                initialSummary={profile.legalAcknowledgements}
                onAccepted={handleLegalAcknowledgementsAccepted}
            />
        );
    }

    const hasPendingOnboardingDraft = !profile.isSetup && Boolean(
        profile.birthDate?.trim()
        || profile.birthTime?.trim()
        || profile.birthPlace?.trim()
    );

    if (view === 'onboarding') {
        return (
            <div className="fixed inset-0 z-10 flex h-full w-full flex-col overflow-hidden bg-white">
                <div className="relative z-10 h-full w-full">
                    <Onboarding
                        onComplete={handleOnboardingComplete}
                        onOpenPrepared={openOnboardingResult}
                        accountProfile={profile}
                        initialStep={hasPendingOnboardingDraft ? 'birth' : onboardingInitialStep}
                        initialProfile={hasPendingOnboardingDraft || onboardingPrefillSaved ? profile : undefined}
                        onSkip={() => {
                            setDashboardPeriod('day');
                            setView('dashboard');
                        }}
                        onSignIn={() => { void handleLogout(); }}
                    />
                </div>
            </div>
        );
    }

    const isSavedPersonChartView = activeChartSubject?.subject_type === 'saved_person'
        || activeChartSubject?.is_primary === false;
    const isPrimaryChartView = !isSavedPersonChartView;
    const effectiveChartId = activeChartId ?? primaryChartId ?? undefined;
    const showsBottomNavigation = !paywallContext && shouldShowLumiaBottomNavigation(view);
    const showsAmbientPlayer = view !== 'sounds' && Boolean(ambient.soundscape || ambient.music);

    const premiumPromotionAllowed = firstValueReached && !hasActivePremium(profile);
    const dashboardProps = {
        profile,
        currentDateKey,
        onCreateNatalChart: openBottomNatal,
        onOpenSynastry: openSynastryFromHome,
        onOpenMatrix: () => navigateTo('matrix'),
        onEditBirthTime: openBirthTimeEdit,
        onOpenMoon: () => navigateTo('moon'),
        onOpenTarot: () => { openOnNextEntry('nebo.open.tarot', 'day'); navigateTo('tarot'); },
        onOpenRunes: () => navigateTo('runes'),
        onOpenNumbers: () => navigateTo('numbers'),
        onOpenChinese: () => { openOnNextEntry('nebo.open.horoscope', 'chinese'); navigateTo('horoscope'); },
        onOpenGift: openServiceStore,
        onOpenEncyclopedia: () => navigateTo('encyclopedia'),
        onOpenTests: (testId?: string) => {
            setTestsInitialId(testId ?? null);
            navigateTo('tests');
        },
        onOpenMood: () => navigateTo('mood'),
        onOpenSounds: () => navigateTo('sounds'),
        onOpenAntistress: () => navigateTo('antistress'),
        onOpenStories: () => navigateTo('stories'),
        onOpenPair: (chartId: string, name: string) => openSynastryWithPrefill({
            source: 'saved-chart',
            partnerChartId: Number(chartId),
            partnerName: name,
        }),
        onOpenHoroscope: openBottomZodiac,
        requestedPeriod: dashboardPeriod,
        onPeriodChange: setDashboardPeriod,
        onOpenCharts: openProfileCharts,
        onRequestPremium: requestPremium,
        canPromotePremium: premiumPromotionAllowed,
        onPremiumAnalytics: (
            eventType: 'first_value_viewed'
                | 'locked_feature_tapped'
                | 'premium_promo_impression'
                | 'premium_promo_clicked'
                | 'premium_promo_dismissed',
            eventPayload: Record<string, unknown>,
        ) => {
            if (eventType === 'first_value_viewed') {
                markFirstValueReached();
                if (typeof eventPayload.periodKey === 'string') {
                    const accountId = String(profile.id);
                    const periodKey = eventPayload.periodKey;
                    setNativeReadyDay((current) => current?.accountId === accountId && current.periodKey === periodKey
                        ? current : { accountId, periodKey });
                    notifyNativeResultReady(accountId, 'today', periodKey,
                        eventPayload.generatedDuringRequest === true
                        && viewRef.current === 'dashboard' && periodKey === currentDateKey);
                }
            }
            void recordUserAppEvent({
                eventType,
                section: 'personal_forecast',
                source: 'personal_forecast_feed',
                eventPayload,
            });
        },
    };

    const renderMyCharts = (returnView: ViewState, embedded = false) => (
        <MyCharts
            profile={profile}
            embedded={embedded}
            onProfileUpdate={handleProfileUpdate}
            onPrimaryChartUpdated={refreshPrimaryChartState}
            onRequestPremium={(source, payload) => void requestPremium(source || 'charts', payload)}
                            premiumContinuation={premiumContinuation}
            onPremiumContinuationHandled={completePremiumContinuation}
            canPromotePremium={premiumPromotionAllowed}
            onUseInSynastry={(chart) => {
                openSynastryWithPrefill({
                    source: 'saved-chart',
                    partnerChartId: chart.id,
                    partnerName: chart.name,
                    partnerDate: chart.birth_date,
                    partnerTime: chart.birth_time || undefined,
                    partnerPlace: chart.birth_place,
                });
            }}
            onChartSelect={(chart) => {
                appDebugLog('navigation', {
                    action: 'select_saved_chart',
                    from: viewRef.current,
                    to: 'chart',
                    returnView,
                    chartId: !!chart.id,
                });
                setChartData(chart.chart_data);
                setActiveChartId(chart.id);
                setActiveChartSubject(chart);
                setChartReturnView(returnView);
                pushReturnView(viewRef.current);
                setView('chart');
            }}
        />
    );

    return (
        <AppTopBarSettingsProvider
            onOpenSettings={() => {
                setNavigationSheet(null);
                if (viewRef.current !== 'settings') navigateTo('settings');
            }}
            onStepBack={view !== 'dashboard' ? () => { void handleBack(); } : null}
            account={profile ? {
                id: profile.id || '',
                name: profile.name || '',
                sign: resolveNotificationSign(profile.selectedZodiacSign, profile.birthDate),
                plus: hasActivePremium(profile),
                guest: profile.isGuest === true,
            } : null}
        >
        <div
            className={`lumia-app-shell relative isolate flex w-full min-h-0 flex-col overflow-hidden font-sans selection:bg-astro-highlight selection:text-white ${
                showsBottomNavigation ? 'has-today-bottom-navigation' : ''
            } ${
                showsAmbientPlayer ? 'has-ambient-player' : ''
            } ${
                lumiaAirShell ? 'text-text-main' : 'text-astro-text'
            }`}
        >
            <ActionFeedbackHost />
            <main
                className={`lumia-tg-main-gutter relative z-10 flex-1 w-full overflow-hidden min-h-0 bg-white ${
                    'max-w-reading-wide mx-auto'
                }`}
                aria-hidden={navigationSheet || paywallContext ? true : undefined}
                inert={navigationSheet || paywallContext ? true : undefined}
            >
                <div
                    className={view === 'dashboard' ? 'flex h-full min-h-0 overflow-hidden' : 'hidden'}
                    aria-hidden={view !== 'dashboard'}
                >
                    <Dashboard {...dashboardProps} scrollRef={dashboardScrollRef} />
                </div>
                {view === 'synastry' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <UnionRoom
                            profile={profile}
                            chartData={chartData}
                            chartId={primaryChartId ?? null}
                            requestPremium={requestPremium}
                            initialPrefill={synastryPrefill}
                            onOpenCharts={openProfileCharts}
                            onCreateNatalChart={openBottomNatal}
                            onUpdateProfile={handleProfileUpdate}
                            premiumContinuation={premiumContinuation}
                            onPremiumContinuationHandled={completePremiumContinuation}
                            canPromotePremium={premiumPromotionAllowed}
                            onOpenEncyclopedia={() => navigateTo('encyclopedia')}
                            onOpenFriends={() => navigateTo('friends')}
                        />
                        <PromoBanner
                            category="natal"
                            userId={String(profile.id || 'guest')}
                            dayKey={currentDateKey}
                            placementKey="screen:synastry:natal"
                            language={profile.language === 'en' ? 'en' : 'ru'}
                            onOpen={openBottomNatal}
                        />
                    </div>
                ) : view === 'tests' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <TestsRoom
                            profile={profile}
                            initialTestId={testsInitialId}
                            onBack={() => { void handleBack(); }}
                            onOpenNatal={openBottomNatal}
                            onOpenMood={() => navigateTo('mood')}
                            onRequestPremium={premiumPromotionAllowed ? () => { void requestPremium('tests', { placement: 'tests', featureKey: 'self_tests', triggerType: 'locked_feature', returnView: 'tests' }); } : undefined}
                        />
                    </div>
                ) : view === 'sounds' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <SoundsRoom
                            profile={profile}
                            onBack={() => { void handleBack(); }}
                            onRequestPremium={premiumPromotionAllowed ? () => { void requestPremium('sounds', { placement: 'sounds', featureKey: 'sleep_stories', triggerType: 'locked_feature', returnView: 'sounds' }); } : undefined}
                        />
                    </div>
                ) : view === 'antistress' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <AntistressRoom
                            profile={profile}
                            onBack={() => { void handleBack(); }}
                            onOpenSounds={() => navigateTo('sounds')}
                            onRequestPremium={premiumPromotionAllowed ? () => { void requestPremium('antistress', { placement: 'antistress', featureKey: 'antistress_full', triggerType: 'locked_feature', returnView: 'antistress' }); } : undefined}
                        />
                    </div>
                ) : view === 'stories' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <StoriesRoom
                            profile={profile}
                            onBack={() => { void handleBack(); }}
                            onRequestPremium={premiumPromotionAllowed ? () => { void requestPremium('stories', { placement: 'stories', featureKey: 'story_series', triggerType: 'locked_feature', returnView: 'stories' }); } : undefined}
                        />
                    </div>
                ) : view === 'friends' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <FriendsRoom
                            profile={profile}
                            pushFriendId={pushFriendId}
                            onPushFriendHandled={() => setPushFriendId(null)}
                            onBack={() => { void handleBack(); }}
                            onRequestPremium={openServiceStore}
                            onOpenCompatibility={() => navigateTo('synastry')}
                        />
                    </div>
                ) : view === 'moon' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <MoonRoom
                            profile={profile}
                            onBack={() => { void handleBack(); }}
                            onRequestPremium={() => { void requestPremium('esoterica', { placement: 'today', featureKey: 'personal_daily_full', triggerType: 'locked_feature', returnView: 'moon' }); }}
                        />
                    </div>
                ) : view === 'mood' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <MoodWeekRoom profile={profile} onBack={() => { void handleBack(); }} />
                    </div>
                ) : view === 'numbers' || view === 'tarot' || view === 'runes' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        {view === 'numbers' ? (
                            <NumerologyRoom profile={profile} onOpenSegment={openMyChartSegment} onRequestPremium={() => { void requestPremium('esoterica', { placement: 'today', featureKey: 'personal_daily_full', triggerType: 'locked_feature', returnView: 'numbers' }); }} />
                        ) : view === 'tarot' ? (
                            <TarotRoom key={nativeDayCardVersion} profile={profile} onOpenSegment={openMyChartSegment} onRequestPremium={() => { void requestPremium('esoterica', { placement: 'today', featureKey: 'personal_daily_full', triggerType: 'locked_feature', returnView: 'tarot' }); }} />
                        ) : (
                            <RunesRoom profile={profile} onOpenSegment={openMyChartSegment} onRequestPremium={() => { void requestPremium('esoterica', { placement: 'today', featureKey: 'personal_daily_full', triggerType: 'locked_feature', returnView: 'runes' }); }} />
                        )}
                    </div>
                ) : view === 'matrix' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <MatrixRoom
                            profile={profile}
                            onBack={() => { void handleBack(); }}
                            onOpenProfile={openProfileSheet}
                            onOpenSegment={openMyChartSegment}
                            onRequestPremium={() => { void requestPremium('matrix', { placement: 'matrix', featureKey: 'matrix_full', triggerType: 'locked_feature' }); }}
                        />
                    </div>
                ) : view === 'horoscope' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <HoroscopeReader
                            profile={profile}
                            chartData={chartData}
                            chartId={primaryChartId ?? undefined}
                            onUpdateProfile={handleProfileUpdate}
                            onOpenChart={() => {
                                navigateTo('chart');
                            }}
                            onOpenPersonalForecast={() => navigateTo('dashboard')}
                            onOpenCharts={openProfileCharts}
                            onRequestPremium={premiumPromotionAllowed ? (lockedPeriod) => {
                                void requestPremium('horoscope', {
                                    placement: lockedPeriod,
                                    featureKey: 'weekly_sign_horoscope',
                                    triggerType: 'locked_feature',
                                    returnView: 'horoscope',
                                });
                            } : undefined}
                        />
                    </div>
                ) : view === 'personality' && chartData ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <PersonalityReport
                            profile={profile}
                            primaryChartData={primaryChartDataRef.current || chartData}
                            primaryChartId={primaryChartId ?? undefined}
                            requestPremium={() => { void requestPremium('personality'); }}
                            onBack={() => { void handleBack(); }}
                            onOpenProfile={openProfileSheet}
                            onOpenNatalChart={(selected) => {
                                if (selected) {
                                    setChartData(selected.chart_data);
                                    setActiveChartId(selected.id);
                                    setActiveChartSubject(selected);
                                    setChartReturnView('personality');
                                } else {
                                    setChartData(primaryChartDataRef.current || chartData);
                                    setActiveChartId(undefined);
                                    setActiveChartSubject(null);
                                    setChartReturnView('personality');
                                }
                                pushReturnView('personality');
                                setView('chart');
                            }}
                            onCompareWithMe={(selected) => {
                                if (primaryChartDataRef.current) setChartData(primaryChartDataRef.current);
                                setActiveChartId(undefined);
                                setActiveChartSubject(null);
                                openSynastryWithPrefill({
                                    source: 'saved-chart',
                                    partnerChartId: selected.id,
                                    partnerName: selected.name,
                                    partnerDate: selected.birth_date,
                                    partnerTime: selected.birth_time || undefined,
                                    partnerPlace: selected.birth_place,
                                });
                            }}
                        />
                    </div>
                ) : view === 'chart' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <NatalMagazine
                            data={chartData}
                            profile={profile}
                            chartLoadState={chartLoadState}
                            onRetryChart={() => { void loadPrimaryChartOnce(profile); }}
                            chartId={effectiveChartId}
                            chartSubject={activeChartSubject}
                            requestPremium={requestPremium}
                            onUpdateProfile={handleProfileUpdate}
                            onCreateChart={() => openNatalSetupOnboarding('chart', 'chart')}
                            onOpenPersonalityReport={openPersonalityReport}
                            premiumContinuation={premiumContinuation}
                            onPremiumContinuationHandled={completePremiumContinuation}
                            canPromotePremium={premiumPromotionAllowed}
                            openQuestionRequest={natalQuestionRequest}
                            onQuestionRequestHandled={() => setNatalQuestionRequest(0)}
                            onOpenCharts={openProfileCharts}
                            onOpenEncyclopedia={() => navigateTo('encyclopedia')}
                            onOpenSegment={openMyChartSegment}
                        />
                        <PromoBanner
                            category="zodiac"
                            userId={String(profile.id || 'guest')}
                            dayKey={currentDateKey}
                            placementKey="screen:natal:zodiac"
                            language={profile.language === 'en' ? 'en' : 'ru'}
                            onOpen={openBottomZodiac}
                        />
                    </div>
                ) : view === 'services' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <ServiceScreen
                            profile={profile}
                            activeTab={serviceTab}
                            onTabChange={setServiceTab}
                            onOpenCharts={openProfileCharts}
                            onOpenMatrix={() => navigateTo('matrix')}
                            onOpenTests={(testId?: string) => { setTestsInitialId(testId ?? null); navigateTo('tests'); }}
                            onOpenSounds={() => navigateTo('sounds')}
                            onOpenAntistress={() => navigateTo('antistress')}
                            onOpenStories={() => navigateTo('stories')}
                            onOpenMoon={() => navigateTo('moon')}
                            premiumStoreContent={(
                                <Paywall
                                    embedded
                                    profile={profile}
                                    context={serviceStoreContext}
                                    onPurchase={(planId) => purchasePremiumPlan(planId, serviceStoreContext)}
                                    initialPlanId={paywallInitialPlanId}
                                    onClose={() => undefined}
                                    onContinueFree={() => undefined}
                                    onRestore={() => restorePremiumPurchases()}
                                    onManageSubscription={managePremiumSubscription}
                                    onPlanSelected={(planId) => {
                                        setPaywallInitialPlanId(planId);
                                        void recordUserAppEvent({
                                            eventType: 'plan_selected',
                                            section: 'premium',
                                            source: paywallEventSource(serviceStoreContext),
                                            eventPayload: paywallEventPayload(serviceStoreContext, { planId }),
                                        });
                                    }}
                                />
                            )}
                        />
                    </div>
                ) : view === 'encyclopedia' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <AstrologyEncyclopedia
                            profile={profile}
                            onOpenCharts={openProfileCharts}
                        />
                    </div>
                ) : view === 'settings' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <Settings
                            profile={profile}
                            onBack={() => { void handleBack(); }}
                            onUpdate={handleProfileUpdate}
                            onRequestPremium={openServiceStore}
                            onRestorePurchase={() => restorePremiumPurchases()}
                            onManageSubscription={managePremiumSubscription}
                            onOpenAdmin={openAdmin}
                            onOpenCharts={openProfileCharts}
                            onOpenFriends={() => navigateTo('friends')}
                            onLogout={handleLogout}
                            onDeleteAccount={handleDeleteAccount}
                            recoveryIdentityRequired={pendingPremiumRecovery !== null}
                            onRecoveryIdentityReady={completePremiumRecoveryIdentity}
                        />
                    </div>
                ) : view === 'charts' ? (
                    <div className="lumia-main-scroll lumia-bottom-tab-scroll scrollbar-hide" ref={appScrollRef}>
                        <AppTopBar
                            title={profile.language === 'en' ? tr('My charts') : 'Мои карты'}
                            onBack={() => { void handleBack(); }}
                        />
                        {renderMyCharts('charts')}
                    </div>
                ) : null}
                {showsAmbientPlayer ? <AmbientMiniPlayer language={profile.language === 'en' ? 'en' : 'ru'} onOpen={() => navigateTo('sounds')} /> : null}
            </main>

            {paywallContext ? (
                <div
                    ref={paywallHostRef}
                    className="fixed inset-0 z-[150] h-full w-full overflow-hidden bg-white"
                    style={{ zIndex: 150 }}
                    role="dialog"
                    aria-modal="true"
                    aria-label={profile.language === 'en' ? 'Premium' : 'Premium'}
                    tabIndex={-1}
                >
                    <Paywall
                        profile={profile}
                        context={paywallContext}
                        onPurchase={purchasePremiumPlan}
                        initialPlanId={paywallInitialPlanId}
                        resumeNotice={paywallResumeNotice}
                        onClose={() => returnFromPaywall(paywallContext, 'close')}
                        onContinueFree={() => returnFromPaywall(paywallContext, 'close')}
                        onRestore={() => restorePremiumPurchases(paywallContext)}
                        onPlanSelected={(planId) => {
                            setPaywallInitialPlanId(planId);
                            void recordUserAppEvent({
                                eventType: 'plan_selected',
                                section: 'premium',
                                source: paywallEventSource(paywallContext),
                                eventPayload: paywallEventPayload(paywallContext, { planId }),
                            });
                        }}
                    />
                </div>
            ) : null}

            {checkoutNotice && !paywallContext ? (
                <div
                    role="status"
                    aria-live="polite"
                    className="checkout-notice"
                >
                    <span className="checkout-notice-text">{checkoutNotice}</span>
                    <button
                        type="button"
                        className="checkout-notice-close"
                        aria-label="Закрыть сообщение"
                        onClick={() => setCheckoutNotice(null)}
                    >
                        ×
                    </button>
                </div>
            ) : null}

            {!paywallContext && !navigationSheet && !androidUpdate.promptOpen ? (
                <AppEntryAnnouncement
                    announcement={appEntryAnnouncement}
                    onClose={closeAppEntryAnnouncement}
                />
            ) : null}

            {!paywallContext && !navigationSheet && !androidUpdate.promptOpen && !appEntryAnnouncement ? (
                <AppPromoPopup
                    popup={appPromoPopup}
                    onAction={handleAppPromoAction}
                    onClose={closeAppPromoPopup}
                />
            ) : null}

            {offline ? <OfflineNotice onClose={() => setOffline(false)} /> : null}
            {plusWelcomeOpen && profile ? <PlusWelcome name={profile.name?.trim() || 'Ты'} onClose={() => setPlusWelcomeOpen(false)} /> : null}
            <CoachMarks view={view} enabled={Boolean(profile) && !paywallContext && !navigationSheet && !androidUpdate.promptOpen && !appEntryAnnouncement} />

            {showsBottomNavigation ? (
                <>
                    <LumiaBottomTabBar
                        profile={profile}
                        view={view}
                        onOpenToday={openBottomToday}
                        onOpenZodiac={openBottomZodiac}
                        onOpenServices={openNavigationServices}
                        onOpenCompatibility={openNavigationCompatibility}
                        onOpenNatal={openNavigationNatal}
                    />
                    <LumiaNavigationSheet
                        activeSheet={navigationSheet}
                        profile={profile}
                        onClose={() => setNavigationSheet(null)}
                        onOpenNatal={openNavigationNatal}
                        onOpenCharts={openProfileCharts}
                    />
                </>
            ) : null}

        </div>
        </AppTopBarSettingsProvider>
    );
};

const App: React.FC = () => {
    const androidUpdate = useAndroidUpdateGate();
    const androidVpnWarning = useAndroidVpnWarning();
    return (
        <>
            <AppErrorBoundary>
                <AppContent androidUpdate={androidUpdate} />
            </AppErrorBoundary>
            <AndroidUpdatePrompt
                open={androidUpdate.promptOpen}
                required={androidUpdate.required}
                versionName={androidUpdate.policy?.versionName}
                onClose={androidUpdate.dismiss}
            />
            <AndroidVpnWarning
                open={androidVpnWarning.open && !androidUpdate.promptOpen}
                onClose={androidVpnWarning.dismiss}
            />
        </>
    );
};

export default App;
