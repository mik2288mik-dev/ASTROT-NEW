/**
 * Клиент админки. На сайте вход идёт аккаунтом приложения (сессия в cookie),
 * в Telegram подписью initData; локально можно включить browser-dev доступ через
 * ADMIN_WEB_DEV_AUTH_ENABLED. Сервер проверяет роль/право (RBAC) и пишет audit.
 */
import { apiFetch } from './apiClient';
import type { AccountAccess } from '../lib/admin/accountAccess';
import type { AccountAction } from '../lib/admin/accountGrants';

const INIT_DATA_HEADER = 'x-telegram-init-data';
const ADMIN_DEV_USER_HEADER = 'x-admin-dev-user-id';
const ADMIN_DEV_SECRET_HEADER = 'x-admin-dev-secret';
const ADMIN_DEV_USER_KEY = 'lumia_admin_dev_user_id';
const ADMIN_DEV_SECRET_KEY = 'lumia_admin_dev_secret';

export type AdminRole =
  | 'super_admin' | 'admin' | 'content_manager' | 'support'
  | 'analyst' | 'finance' | 'marketing' | 'read_only';

export type AdminMe = {
  userId: string;
  name: string | null;
  role: AdminRole;
  isOwner: boolean;
  permissions: string[];
  server: string;
  sources: { telegram: boolean };
};

export type AdminSource = 'main' | 'telegram';
export type AdminRangeKey = 'today' | 'yesterday' | '7d' | '30d' | 'month' | '60d' | '90d';
export type AdminCount = { label: string; count: number };
export type AdminMetrics = {
  firstLaunches: number; firstLaunchesApp: number; registrations: number; registrationsByProvider: AdminCount[];
  active: number; returning: number; payments: number; firstPayments: number; renewals: number; revenueRub: number; unpricedPeriods?: number;
  paymentsByPlan: AdminCount[]; trials: number; cancellations: number; refunds: number; expired: number;
  stars: { payments: number; amount: number }; paywallViewers: number; checkoutStarted: number; buyers: number;
  checkoutFailedAccounts?: number; checkoutCancelledAccounts?: number;
  activation: { cohort: number; activated: number }; supportTickets: number; errors: number; sources: AdminCount[];
  totalUsers: number; premiumActive: number;
  newWithChart?: number;
  newNonGuest?: number;
  appHealth?: { totalRequests: number; failedRequests: number; okRatePct: number | null };
};
export type AdminDayPoint = { day: string; active: number; firstLaunches: number; registrations: number; payments: number; revenueRub: number; unpricedPeriods?: number };
export type AdminRetentionPoint = { day: number; cohort: number; returned: number };
export type AdminCohortRetentionCell = { eligible: number; returned: number; pct: number | null };
export type AdminCohortRetentionRow = { weekStart: string; cohortSize: number; days: Record<string, AdminCohortRetentionCell> };
export type AdminVersionStats = { latest: string | null; versions: AdminCount[]; outdated: number; people: number };
export type AdminHint = { tone: 'good' | 'warn' | 'bad'; title: string; text: string; section?: 'journey' | 'people' | 'money' | 'quality' };
export type AdminOverview = {
  range: { key: AdminRangeKey; label: string; start: string; end: string };
  filters?: { includeTests: boolean; onlyWithChart: boolean };
  previousRange?: {start:string;end:string};
  observed?: import('../lib/admin/observedVisits').ObservedVisits;
  canvasCheckout?: import('../lib/admin/observedVisits').CanvasCheckoutCoverage;
  metrics: AdminMetrics; previous: AdminMetrics; audience: { dau: number; wau: number; mau: number };
  retention: AdminRetentionPoint[];
  cohorts?: AdminCohortRetentionRow[];
  funnel?: Array<{ key: string; label: string; hint: string; count: number; eligible?: number }>;
  series: AdminDayPoint[]; versions: AdminVersionStats; hints: AdminHint[];
  glossary: Record<string, string>;
};
export type AdminWaitRow = { key: string; label: string; count: number; failed: number; medianSeconds: number | null; p90Seconds: number | null };
export type AdminJourney = {
  range: { key: AdminRangeKey; label: string };
  funnel: Array<{ key: string; label: string; hint: string; count: number; eligible?: number }>;
  onboarding: { attempts: number; finished: number; steps: Array<{ step: string; label: string; reached: number; leftHere: number; medianSeconds: number | null }> };
  waits: { server: AdminWaitRow[]; ai: AdminWaitRow[]; screens: AdminWaitRow[] };
  reading: { blocks: Array<{ screen: string; block: string; people: number; medianSeconds: number; focusSeconds: number }>; screens: Array<{ screen: string; people: number; medianSeconds: number }> };
  stuck: Array<{ id: string; name: string | null; createdAt: string; lastStep: string | null }>;
  paywallPlaces: Array<{ label: string; count: number; note?: string }>;
};
export type AdminQuality = {
  versions: AdminVersionStats; devices: AdminCount[];
  aiFailures: Array<{ scenario: string; errorCode: string | null; count: number; lastAt: string }>;
};
export type AdminPersonRow = {
  id: string; name: string | null; isGuest: boolean; signIn: string; source: string; createdAt: string; lastSeenAt: string | null;
  premiumUntil: string | null; payments: number; hasChart: boolean; appVersion: string | null; device: string | null;
};
export type AdminPeopleSegment = 'all' | 'active' | 'new' | 'premium' | 'paying' | 'stuck' | 'guests';
export type AdminPeoplePage = { total: number; rows: AdminPersonRow[]; segment: AdminPeopleSegment; q: string; limit: number; offset: number };
export type AdminStoryStep = { at: string; kind: 'screen' | 'action' | 'wait' | 'money' | 'error' | 'reading' | 'system' | 'onboarding'; text: string; note?: string; slow?: boolean };
export type AdminPersonAccount = { isBlocked: boolean; isAdmin: boolean; chartSlots: number };
export type AdminPersonStory = {
  person: AdminPersonRow & { language: string | null; city: string | null; signInMethods: string[]; charts: number;
    supportTickets: Array<{ id: string; subject: string; status: string; at: string | null }> };
  money: Array<{ at: string; text: string }>;
  visits: Array<{ start: string; end: string; seconds: number; device: string | null; steps: AdminStoryStep[] }>;
  days: number; account: AdminPersonAccount | null; privateShown: boolean;
};




export type AdminChartRow = {
  id: number; userId: string; ownerName: string | null; name: string;
  sunSign: string | null; moonSign: string | null; ascendantSign: string | null;
  version: string | null; timezone: string | null; isPrimary: boolean;
  hasBirthDate: boolean; hasBirthTime: boolean; status: 'ok' | 'error'; createdAt: string | null;
};

export type AdminChartDetail = {
  id: number; userId: string; name: string; isPrimary: boolean; version: string | null;
  input: { birthDate: string | null; birthTime: string | null; birthPlace: string | null; latitude: number | null; longitude: number | null; timezone: string | null };
  result: { sun: any; moon: any; ascendant: any; housesCount: number; aspectsCount: number; element: string | null; rulingPlanet: string | null };
  status: 'ok' | 'error'; createdAt: string | null; updatedAt: string | null;
};

export type AdminChartTestResult = {
  ok: boolean; error?: string; code?: string | null; durationMs?: number;
  coordinates?: { lat: number; lon: number; timezone: string };
  result?: { sun: any; moon: any; ascendant: any; element: string; rulingPlanet: string; houses: number; aspects: number; birthTimeQuality: string };
};




export type AdminEntry = {
  userId: string; name: string | null; role: AdminRole; status: string; isOwner: boolean; createdAt: string | null;
};

export type AdminPaymentRow = {
  id: string; refundableId: number | null; userId: string; ownerName: string | null; provider: string; status: string;
  amount: number | null; currency: string; product: string | null; platform: string;
  chargeId: string | null; canRefund: boolean; createdAt: string | null; refundedAt: string | null;
};
export type AdminSubscriptionRow = {
  userId: string; name: string | null; plan: string; status: string; provider: string;
  platform: string; premiumUntil: string | null; trialStartedAt: string | null;
};
export type AdminRevenue = {
  totalStars: number; totalPayments: number; stars30d: number; payments30d: number;
  refunds: number; refundedStars: number; activePremium: number; trials: number;
  rustorePurchases: number; rustorePurchases30d: number;
};

export type AdminPromo = {
  code: string; type: string; value: number; maxUses: number; usedCount: number;
  status: string; startsAt: string | null; expiresAt: string | null; createdAt: string | null;
};

export type AdminPremiumPlan = {
  id: string; days: number; stars: number; priceRub: number; priceUsd: number;
  label: string; isActive: boolean; sortOrder: number; badge: string | null;
};

export type AdminPromptRow = { id: number; key: string; type: string; locale: string; version: number; status: string; updatedAt: string | null };
export type AdminPromptDetail = AdminPromptRow & { body: string; versions: Array<{ version: number; body: string; createdAt: string | null }> };
export type AdminCmsRow = { id: number; type: string; locale: string; status: string; title: string | null; version: number; category: string | null; updatedAt: string | null; publishedAt: string | null };
export type AdminCmsDetail = AdminCmsRow & { body: string; versions: Array<{ version: number; body: string; createdAt: string | null }> };

export type AdminForecastQuestion = {
  id: number;
  userId: string;
  chartId: number | null;
  period: 'day' | 'week' | 'month' | 'year';
  periodKey: string;
  language: 'ru' | 'en';
  source: 'catalog' | 'custom';
  questionText: string;
  status: 'pending' | 'approved' | 'generating' | 'answered' | 'rejected';
  moderationReason: string | null;
  answerText: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminTicketRow = { id: number; userId: string | null; userName: string | null; subject: string; status: string; priority: string; messages: number; updatedAt: string | null };
export type AdminTicketDetail = { ticket: { id: number; userId: string | null; userName: string | null; subject: string; status: string; priority: string }; messages: Array<{ authorType: string; body: string; internal: boolean; createdAt: string | null }> };
export type AdminSendResult = { ok: boolean; total: number; sent: number; failed: number; capped: boolean };
export type AdminFlag = { key: string; value: any; description: string | null; updatedAt: string | null };
export type AdminAppPushRoute = 'today' | 'natal' | 'horoscope' | 'compatibility';
export type AdminAppPushMessage = {
  id: number; title: string; body: string; route: AdminAppPushRoute; audience: 'all' | 'user' | 'sign'; target: string | null;
  sendAt: string | null; expiresAt: string | null; cancelledAt: string | null; createdAt: string | null;
  createdBy: string | null; delivered: number;
};
export type AdminAppPushOverview = { devices: { total: number; active7d: number; users: number }; messages: AdminAppPushMessage[] };
export type AdminAppPushDraft = {
  title: string; body: string; route: AdminAppPushRoute; audience: 'all' | 'user' | 'sign' | 'me';
  target?: string; sendAt?: string | null; ttlHours?: number;
};

export type AdminNotificationScenario = {
  id: number; key: string; name: string; description: string; enabled: boolean;
  dayPart: string; timeWindowStart: string; timeWindowEnd: string; priority: number;
  audienceRuleJson: Record<string, any>; triggerRuleJson: Record<string, any>;
  maxPerDay: number; cooldownHours: number; deepLink: string;
  templatesCount: number; activeTemplatesCount: number; sentCount: number; clickedCount: number; ctr: number; errorCount: number;
};

export type AdminNotificationTemplate = {
  id: number; scenarioId: number | null; scenarioKey: string | null; name: string; slot: string;
  targetSegment: string | null; title?: string; body?: string; text: string; buttonText: string;
  deepLink: string; isActive: boolean; weight?: number; notes: string | null; updatedAt: string | null;
};

export type AdminNotificationStats = {
  sent: number; delivered: number; clicked: number; ctr: number; openedApp: number;
  disabledNotifications: number; errors: number;
  byScenario: Array<{ scenarioKey: string; sent: number; clicked: number; ctr: number; errors: number }>;
  bestTemplates: Array<{ templateId: number; title: string; sent: number; clicked: number; ctr: number }>;
};

export type AdminNotificationsOverview = {
  stats: AdminNotificationStats;
  scenarios: AdminNotificationScenario[];
  templates: AdminNotificationTemplate[];
};

export type AdminNotificationDiagnostics = {
  ok: boolean;
  healthy: boolean;
  problems: string[];
  env: {
    botTokenPresent: boolean; botTokenEnvKey?: string | null; dryRun: boolean; webhookSecretPresent: boolean;
    cronSecretPresent: boolean; miniAppUrlPresent: boolean; botUsername: string | null;
    inProcessCronDisabled: boolean;
  };
  scheduler: {
    started: boolean; startedAt: string | null; lastDispatchAt: string | null;
    lastDispatchOk: boolean | null; lastDispatchSent: number; lastDispatchFailed: number;
    lastPlannerJob: string | null; lastPlannerAt: string | null; dispatchIntervalMs: number;
  };
  health: {
    scenarios: { total: number; enabled: number };
    templates: { active: number };
    queue: { scheduled: number; dueNow: number; sending: number; sentLast24h: number; failedLast24h: number };
    lastSentAt: string | null;
    lastError: { at: string | null; message: string | null };
    recipients: { withChart: number; withBirthDate: number };
  };
  ownerProbe: {
    candidateNow: { job: string; type: string } | null;
    jobs: Array<{ job: string; result: string }>;
    gates: {
      notificationsEnabled: boolean;
      timezone: string;
      localTime: string;
      quietHours: string;
      quietHoursNow: boolean;
      sentToday: number;
      dailyLimit: number;
      dailyLimitReached: boolean;
      hasPending: boolean;
      typesUsedToday: string[];
      ignoredLastCount: number;
      daysInactive: number;
      daysSinceLastSent: number;
      ignoreMuted: boolean;
    } | null;
    recentQueue: Array<{ id: number; type: string; status: string; scheduledAt: string | null; sentAt: string | null; error: string | null }>;
  } | null;
  checkedAt: string;
};

export type AdminContentHealth = {
  ok: boolean;
  healthy: boolean;
  openaiKeyPresent: boolean;
  model: string;
  surfaces: Array<{ surface: string; label: string; model: string }>;
  problems: string[];
  checkedAt: string;
};

export type AdminContentPingResult = {
  ok: boolean;
  result: { ok: boolean; model: string; latencyMs: number; sample?: string; error?: string };
};

export type AdminNotificationRunResult = {
  ok: boolean;
  action: string;
  result: {
    ok?: boolean; error?: string; dryRun?: boolean; type?: string; title?: string; body?: string;
    telegramMessageId?: number | null;
    total?: number; successCount?: number; failureCount?: number; enqueued?: number; jobType?: string;
  };
};

export type AdminAuditRow = {
  id: number; actorUserId: string | null; actorRole: string | null; action: string;
  entityType: string | null; entityId: string | null; before: unknown; after: unknown;
  ip: string | null; userAgent: string | null; result: string; error: string | null; createdAt: string | null;
};

export class Admin2Error extends Error {
  status: number; code?: string;
  constructor(message: string, status: number, code?: string) { super(message); this.status = status; this.code = code; }
}

export type AdminDevAuth = {
  userId: string;
  secret: string;
};

function telegramInitData(): string {
  if (typeof window === 'undefined') return '';
  const value = (window as any).Telegram?.WebApp?.initData;
  return typeof value === 'string' ? value : '';
}

function storageGet(key: string): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function storageSet(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // localStorage может быть недоступен в приватном режиме; форма всё равно покажет ошибку API.
  }
}

function storageRemove(key: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function getStoredDevAuth(): AdminDevAuth | null {
  const userId = storageGet(ADMIN_DEV_USER_KEY).trim();
  const secret = storageGet(ADMIN_DEV_SECRET_KEY);
  return userId && secret ? { userId, secret } : null;
}

function authHeaders(): Record<string, string> {
  const initData = telegramInitData();
  if (initData.trim()) return { [INIT_DATA_HEADER]: initData };

  const devAuth = getStoredDevAuth();
  if (devAuth) {
    return {
      [ADMIN_DEV_USER_HEADER]: devAuth.userId,
      [ADMIN_DEV_SECRET_HEADER]: devAuth.secret,
    };
  }

  // On the website the app session cookie authenticates the request.
  return {};
}

const SOURCE_KEY = 'nebo_admin_source';
export function getAdminSource(): AdminSource {
  return storageGet(SOURCE_KEY) === 'telegram' ? 'telegram' : 'main';
}
export function setAdminSource(source: AdminSource) {
  if (source === 'telegram') storageSet(SOURCE_KEY, 'telegram');
  else storageRemove(SOURCE_KEY);
}

async function req<T>(path: string, opts: { method?: string; body?: any } = {}): Promise<T> {
  const headers: Record<string, string> = authHeaders();
  if (getAdminSource() === 'telegram') headers['x-admin-source'] = 'telegram';
  if (opts.body) headers['Content-Type'] = 'application/json';
  const res = await apiFetch(path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Admin2Error(payload.message || payload.error || `Request failed: ${res.status}`, res.status, payload.error);
  return payload as T;
}

export type AdminStoryEpisode = {
  seriesId: string;
  number: number;
  releaseDate: string;
  status: 'ready' | 'needs_review' | 'approved' | 'hold';
  title: string;
  body: string;
  scenes?: import('../lib/stories/scenes').StoryScene[];
  summary: string;
  facts: string[];
  hook: string;
  issues: string[];
  reviewedByHuman: boolean;
  reviewedAt: string | null;
  updatedAt: string;
  released: boolean;
};
export type AdminStoryCharacter = { name: string; aliases: string[]; role: string; gender: 'female' | 'male' | 'animal' | 'machine' };
export type AdminStorySeriesBible = {
  id: string;
  genre: 'detective' | 'romance' | 'scifi' | 'comedy';
  title: string;
  tagline: string;
  narrator: string;
  world: string;
  characters: AdminStoryCharacter[];
  arcs: Array<{ name: string; beats: string[] }>;
  rules: string[];
  style?: string;
};
export type AdminStoryPlan = { number: number; direction: string; source: 'ai' | 'own'; createdAt: string };
export type AdminStoryVariant = { title: string; synopsis: string };
export type AdminStoriesOverview = {
  today: string;
  bufferDays: number;
  releaseIntervalDays: number;
  generationEnabled: boolean;
  series: Array<AdminStorySeriesBible & {
    enabled: boolean;
    custom: boolean;
    edited: boolean;
    builtIn: boolean;
    plans: AdminStoryPlan[];
    episodes: AdminStoryEpisode[];
  }>;
};

export const admin2Auth = {
  hasTelegramAuth: () => !!telegramInitData().trim(),
  getStoredDevAuth,
  saveDevAuth: (userId: string, secret: string) => {
    storageSet(ADMIN_DEV_USER_KEY, userId.trim());
    storageSet(ADMIN_DEV_SECRET_KEY, secret);
  },
  clearDevAuth: () => {
    storageRemove(ADMIN_DEV_USER_KEY);
    storageRemove(ADMIN_DEV_SECRET_KEY);
  },
};

const query = (params: Record<string, unknown>) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)]));
  return search.toString() ? `?${search}` : '';
};

export function adminFetch<T = unknown>(
  url: string,
  options?: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; headers?: Record<string, string>; body?: string | Record<string, unknown> },
): Promise<T> {
  const parsedBody = typeof options?.body === 'string'
    ? (() => { try { return JSON.parse(options.body); } catch { return options.body; } })()
    : options?.body;
  return req<T>(url, options?.method || parsedBody !== undefined ? { method: options?.method, body: parsedBody } : undefined);
}

export const admin2 = {
  feedViews: () => req<{ posts: Array<{postId: string; views: number; title?: string}> }>('/api/admin/feed-views'),
  clearDevAuth: admin2Auth.clearDevAuth,
  overview: (range: AdminRangeKey, retention: number[], options?: { includeTests?: boolean; onlyWithChart?: boolean }) =>
    req<AdminOverview>(`/api/admin/v2/overview${query({
      range,
      retention: retention.join(','),
      includeTests: options?.includeTests ? '1' : undefined,
      onlyWithChart: options?.onlyWithChart ? '1' : undefined,
    })}`),
  journey: (range: AdminRangeKey, options?: { includeTests?: boolean }) =>
    req<AdminJourney>(`/api/admin/v2/journey${query({ range, includeTests: options?.includeTests ? '1' : undefined })}`),
  quality: () => req<AdminQuality>('/api/admin/v2/quality'),
  people: (params: { q?: string; segment?: AdminPeopleSegment; offset?: number; limit?: number } = {}) => req<AdminPeoplePage>(`/api/admin/v2/users${query(params)}`),
  person: (id: string, params: { days?: number; pii?: boolean } = {}) =>
    req<AdminPersonStory>(`/api/admin/v2/users/${encodeURIComponent(id)}${query({ days: params.days, pii: params.pii ? 1 : undefined })}`),
  accountAccess: (id: string) => req<AccountAccess>(`/api/admin/v2/users/${encodeURIComponent(id)}/access`),
  changeAccess: (id: string, action: AccountAction, requestId: string, note?: string) =>
    req<{ ok: boolean; code?: string; repeated?: boolean }>(`/api/admin/v2/users/${encodeURIComponent(id)}/access`, {
      method: 'POST', body: { ...action, requestId, note },
    }),
  requestLoginLink: () => req<{ ok: boolean }>('/api/admin/v2/login-link', { method: 'POST' }),
  loginWithPassword: (email: string, password: string) => req<{ profile: unknown }>('/api/auth/password/login', { method: 'POST', body: { email, password, sessionVersion: 2 } }),
  logout: () => req<{ ok: boolean }>('/api/users/session/logout', { method: 'POST' }),
  me: () => req<AdminMe>('/api/admin/v2/me'),
  patchUser: (id: string, patch: { name?: string; language?: 'ru' | 'en'; chartSlots?: number; isBlocked?: boolean }) =>
    req<{ account: AdminPersonAccount }>(`/api/admin/v2/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }).then((d) => d.account),
  setPremium: (id: string, action: 'grant' | 'revoke', days?: number) =>
    req<{ user: any }>(`/api/admin/v2/users/${encodeURIComponent(id)}/premium`, { method: 'POST', body: { action, ...(days ? { days } : {}) } }),
  listAdmins: () => req<{ admins: AdminEntry[]; roles: AdminRole[] }>('/api/admin/v2/roles'),
  setRole: (userId: string, role: AdminRole) => req<{ ok: boolean }>('/api/admin/v2/roles', { method: 'POST', body: { userId, role } }),
  removeAdmin: (userId: string) => req<{ ok: boolean }>('/api/admin/v2/roles', { method: 'DELETE', body: { userId } }),
  listCharts: (params: { q?: string; page?: number } = {}) => {
    const s = new URLSearchParams();
    if (params.q) s.set('q', params.q);
    if (params.page) s.set('page', String(params.page));
    const suffix = s.toString() ? `?${s}` : '';
    return req<{ charts: AdminChartRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }>(`/api/admin/v2/charts${suffix}`);
  },
  getChart: (id: number, pii = false) =>
    req<{ chart: AdminChartDetail }>(`/api/admin/v2/charts/${id}${pii ? '?pii=1' : ''}`).then((d) => d.chart),
  recalcChart: (id: number) => req<{ ok: boolean; source: string | null; result: any }>(`/api/admin/v2/charts/${id}/recalculate`, { method: 'POST' }),
  testChart: (body: { name?: string; birthDate: string; birthTime?: string; birthPlace: string }) =>
    req<AdminChartTestResult>('/api/admin/v2/charts/verify', { method: 'POST', body }),
  payments: (page = 1) => req<{ payments: AdminPaymentRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }>(`/api/admin/v2/billing/payments?page=${page}`),
  subscriptions: (page = 1) => req<{ subscriptions: AdminSubscriptionRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }>(`/api/admin/v2/billing/subscriptions?page=${page}`),
  revenue: () => req<AdminRevenue>('/api/admin/v2/billing/revenue'),
  refund: (paymentId: number) => req<{ ok: boolean }>('/api/admin/v2/billing/refund', { method: 'POST', body: { paymentId } }),
  premiumPlans: () => req<{ plans: AdminPremiumPlan[] }>('/api/admin/v2/billing/plans'),
  savePremiumPlans: (plans: AdminPremiumPlan[]) => req<{ ok: boolean; plans: AdminPremiumPlan[] }>('/api/admin/v2/billing/plans', { method: 'PUT', body: { plans } }),
  listPromos: () => req<{ promos: AdminPromo[] }>('/api/admin/v2/promo'),
  createPromo: (body: { code: string; type?: string; value?: number; maxUses?: number; expiresAt?: string | null }) => req<{ ok: boolean }>('/api/admin/v2/promo', { method: 'POST', body }),
  disablePromo: (code: string) => req<{ ok: boolean }>('/api/admin/v2/promo', { method: 'DELETE', body: { code } }),
  // Content generation health
  contentDiagnostics: () => req<AdminContentHealth>('/api/admin/v2/content/diagnostics'),
  pingContentGeneration: () =>
    req<AdminContentPingResult>('/api/admin/v2/content/diagnostics', {
      method: 'POST',
      body: {},
    }),
  // AI prompts
  listPrompts: () => req<{ prompts: AdminPromptRow[] }>('/api/admin/v2/ai'),
  getPrompt: (id: number) => req<{ prompt: AdminPromptDetail; versions: any[] }>(`/api/admin/v2/ai/${id}`).then((d) => ({ ...d.prompt, versions: d.versions })),
  createPrompt: (body: { key: string; type?: string; locale?: string; body: string }) => req<{ ok: boolean; id: number }>('/api/admin/v2/ai', { method: 'POST', body }),
  updatePrompt: (id: number, body: string) => req<{ ok: boolean; version: number }>(`/api/admin/v2/ai/${id}`, { method: 'PATCH', body: { body } }),
  publishPrompt: (id: number) => req<{ ok: boolean }>(`/api/admin/v2/ai/${id}`, { method: 'POST', body: { action: 'publish' } }),
  archivePrompt: (id: number) => req<{ ok: boolean }>(`/api/admin/v2/ai/${id}`, { method: 'POST', body: { action: 'archive' } }),
  // CMS
  listCms: (type?: string) => req<{ items: AdminCmsRow[] }>(`/api/admin/v2/cms${type ? `?type=${encodeURIComponent(type)}` : ''}`),
  getCms: (id: number) => req<{ item: AdminCmsDetail; versions: any[] }>(`/api/admin/v2/cms/${id}`).then((d) => ({ ...d.item, versions: d.versions })),
  createCms: (body: { type: string; locale?: string; title?: string; body: string }) => req<{ ok: boolean; id: number }>('/api/admin/v2/cms', { method: 'POST', body }),
  updateCms: (id: number, body: string, title?: string, expectedVersion?: number) => req<{ ok: boolean; version: number }>(`/api/admin/v2/cms/${id}`, { method: 'PATCH', body: { body, title, expectedVersion } }),
  publishCms: (id: number, expectedVersion?: number) => req<{ ok: boolean }>(`/api/admin/v2/cms/${id}`, { method: 'POST', body: { action: 'publish', expectedVersion } }),
  archiveCms: (id: number) => req<{ ok: boolean }>(`/api/admin/v2/cms/${id}`, { method: 'POST', body: { action: 'archive' } }),
  listForecastQuestions: (params: {
    status?: AdminForecastQuestion['status'] | 'all';
    period?: AdminForecastQuestion['period'] | 'all';
    q?: string;
  } = {}) => {
    const search = new URLSearchParams();
    if (params.status && params.status !== 'all') search.set('status', params.status);
    if (params.period && params.period !== 'all') search.set('period', params.period);
    if (params.q) search.set('q', params.q);
    const suffix = search.toString() ? `?${search}` : '';
    return req<{
      questions: AdminForecastQuestion[];
      pagination: { limit: number; offset: number; total: number };
    }>(`/api/admin/v2/forecast-questions${suffix}`);
  },
  moderateForecastQuestion: (
    id: number,
    action: 'approve' | 'reject' | 'retry',
    reason?: string,
  ) => req<{ ok: boolean; question: AdminForecastQuestion }>(
    `/api/admin/v2/forecast-questions/${id}`,
    { method: 'POST', body: { action, ...(reason ? { reason } : {}) } },
  ),
  // Communications
  sendPush: (body: { mode: 'user' | 'segment'; userId?: string; segment?: string; text: string }) => req<AdminSendResult>('/api/admin/v2/comms/send', { method: 'POST', body }),
  notifications: () => req<AdminNotificationsOverview>('/api/admin/v2/notifications'),
  updateNotificationScenario: (id: number, patch: Partial<AdminNotificationScenario>) =>
    req<{ ok: boolean; scenario: AdminNotificationScenario }>(`/api/admin/v2/notifications/scenarios/${id}`, { method: 'PATCH', body: patch }),
  saveNotificationTemplate: (body: Partial<AdminNotificationTemplate>) =>
    req<{ ok: boolean; template: AdminNotificationTemplate }>('/api/admin/v2/notifications/templates', { method: 'POST', body }),
  deleteNotificationTemplate: (id: number) =>
    req<{ ok: boolean }>(`/api/admin/v2/notifications/templates/${id}`, { method: 'DELETE' }),
  stories: () => req<AdminStoriesOverview>('/api/admin/v2/stories'),
  updateStoryEpisode: (body: { seriesId: string; number: number; title?: string; body?: string; hook?: string; scenes?: import('../lib/stories/scenes').StoryScene[]; action: 'save' | 'approve' | 'hold' | 'release' }) =>
    req<{ ok: boolean; episode: AdminStoryEpisode }>('/api/admin/v2/stories', { method: 'PATCH', body }),
  generateStories: (seriesId?: string) => req<{ ok: boolean }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'generate', seriesId } }),
  rewriteStoryEpisode: (seriesId: string, number: number, direction?: string) => req<{ ok: boolean; written: number }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'rewrite', seriesId, number, direction } }),
  saveStorySeries: (series: AdminStorySeriesBible, enabled: boolean) => req<{ ok: boolean }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'save_series', series, enabled } }),
  resetStorySeries: (seriesId: string) => req<{ ok: boolean }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'reset_series', seriesId } }),
  proposeStoryVariants: (seriesId: string, number: number, hint?: string) => req<{ ok: boolean; variants: AdminStoryVariant[] }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'propose', seriesId, number, hint } }),
  saveStoryPlan: (seriesId: string, number: number, direction: string, source: 'ai' | 'own') => req<{ ok: boolean }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'plan', seriesId, number, direction, source } }),
  deleteStoryPlan: (seriesId: string, number: number) => req<{ ok: boolean }>('/api/admin/v2/stories', { method: 'POST', body: { action: 'delete_plan', seriesId, number } }),
  appPush: () => req<AdminAppPushOverview>('/api/admin/v2/app-push'),
  sendAppPush: (body: AdminAppPushDraft) => req<{ ok: boolean; id: number }>('/api/admin/v2/app-push', { method: 'POST', body }),
  cancelAppPush: (id: number) => req<{ ok: boolean }>('/api/admin/v2/app-push', { method: 'DELETE', body: { id } }),
  notificationsDiagnostics: () => req<AdminNotificationDiagnostics>('/api/admin/v2/notifications/diagnostics'),
  runNotifications: (body: { action: 'selftest' | 'dispatch' | 'plan'; userId?: string; jobType?: string }) =>
    req<AdminNotificationRunResult>('/api/admin/v2/notifications/run', { method: 'POST', body }),
  // Support
  listTickets: (status = 'all') => req<{ tickets: AdminTicketRow[] }>(`/api/admin/v2/support?status=${encodeURIComponent(status)}`),
  getTicket: (id: number) => req<AdminTicketDetail>(`/api/admin/v2/support/${id}`),
  replyTicket: (id: number, body: string, internal = false) => req<{ ok: boolean }>(`/api/admin/v2/support/${id}`, { method: 'POST', body: { action: 'reply', body, internal } }),
  setTicketStatus: (id: number, status: string) => req<{ ok: boolean }>(`/api/admin/v2/support/${id}`, { method: 'POST', body: { action: 'status', status } }),
  // Settings / feature flags
  listFlags: () => req<{ flags: AdminFlag[] }>('/api/admin/v2/settings'),
  setFlag: (key: string, value: any, description?: string) => req<{ ok: boolean }>('/api/admin/v2/settings', { method: 'PUT', body: { key, value, description } }),
  deleteFlag: (key: string) => req<{ ok: boolean }>('/api/admin/v2/settings', { method: 'DELETE', body: { key } }),
  audit: (params: { page?: number; action?: string } = {}) => {
    const s = new URLSearchParams();
    if (params.page) s.set('page', String(params.page));
    if (params.action) s.set('action', params.action);
    const suffix = s.toString() ? `?${s}` : '';
    return req<{ entries: AdminAuditRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }>(`/api/admin/v2/audit${suffix}`);
  },
  // Observability & Pulse
  aiRequests: (params: { page?: number; pageSize?: number; scenario?: string; status?: string; model?: string; userId?: string; traceId?: string } = {}) => {
    const s = new URLSearchParams();
    if (params.page) s.set('page', String(params.page));
    if (params.pageSize) s.set('pageSize', String(params.pageSize));
    if (params.scenario) s.set('scenario', params.scenario);
    if (params.status) s.set('status', params.status);
    if (params.model) s.set('model', params.model);
    if (params.userId) s.set('userId', params.userId);
    if (params.traceId) s.set('traceId', params.traceId);
    const suffix = s.toString() ? `?${s}` : '';
    return req<{ requests: AdminAiRequestRow[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }>(`/api/admin/v2/ai/requests${suffix}`);
  },
  aiDefects: (status = 'all') => req<{ defects: AdminAiDefectRow[] }>(`/api/admin/v2/ai/defects?status=${encodeURIComponent(status)}`),
  patchAiDefect: (id: number, patch: { status?: string; adminNote?: string }) => req<{ ok: boolean }>('/api/admin/v2/ai/defects', { method: 'PATCH', body: { id, ...patch } }),
  errors: (status = 'all') => req<{ errors: AdminTechnicalErrorRow[] }>(`/api/admin/v2/errors?status=${encodeURIComponent(status)}`),
  patchError: (id: number, patch: { status?: string; adminNote?: string }) => req<{ ok: boolean }>('/api/admin/v2/errors', { method: 'PATCH', body: { id, ...patch } }),
  systemHealth: () => req<AdminSystemHealth>('/api/admin/v2/system/health'),
  aiKeys: (fresh = false) => req<AdminAiKeys>('/api/admin/v2/system/ai-keys' + (fresh ? '?fresh=1' : '')),
  analyticsStudioPulse: (range: AdminRangeKey, opts: { includeTests?: boolean; active?: number } = {}) =>
    req<AdminStudioPulse>(`/api/admin/v2/analytics-studio${query({
      mode: 'pulse',
      range,
      includeTests: opts.includeTests ? 1 : undefined,
      active: opts.active || undefined,
    })}`),
  analyticsStudioDeep: (range: AdminRangeKey, opts: { includeTests?: boolean; active?: number } = {}) =>
    req<AdminStudioDeep>(`/api/admin/v2/analytics-studio${query({
      mode: 'deep',
      range,
      includeTests: opts.includeTests ? 1 : undefined,
      active: opts.active || undefined,
    })}`),
};

export type AdminStudioPulse = {
  mode: 'pulse';
  range: { key: AdminRangeKey; label: string };
  series: import('../lib/admin/analyticsStudio').StudioDailyPoint[];
  prevSeries: import('../lib/admin/analyticsStudio').StudioDailyPoint[];
  liveVisits: import('../lib/admin/analyticsStudio').LiveVisitRow[];
  versionComparison: import('../lib/admin/analyticsStudio').VersionComparisonRow[];
  topFeatures: import('../lib/admin/analyticsStudio').FeatureUsageRow[];
};

export type AdminStudioDeep = {
  mode: 'deep';
  range: { key: AdminRangeKey; label: string };
  features: import('../lib/admin/analyticsStudio').FeatureUsageRow[];
  hoursHeatmap: import('../lib/admin/analyticsStudio').HoursHeatmapData;
  astrologer: import('../lib/admin/analyticsStudio').AstrologerSpotlight;
  feed: import('../lib/admin/analyticsStudio').FeedSpotlight;
  aiEconomics: import('../lib/admin/analyticsStudio').AiEconomicsData;
  premium: import('../lib/admin/analyticsStudio').PremiumBreakdown;
  paywallPlaces: Array<{ label: string; count: number; note?: string }>;
  dropoffs: import('../lib/admin/analyticsStudio').FunnelDropoffs;
};


export type AdminAiRequestRow = {
  id: number; traceId: string; userId: string | null; userName: string | null;
  scenario: string; model: string; provider: string; status: 'success' | 'error' | 'rejected';
  durationMs: number; latencyBreakdown: any | null; tokensPrompt: number | null;
  tokensCompletion: number | null; costEstimatedCents: number | null; inputSafe: any | null;
  outputText: string | null; errorCode: string | null; rejectionReason: string | null;
  createdAt: string;
};

export type AdminAiDefectRow = {
  id: number; groupKey: string; category: string; errorCode: string; message: string;
  scenario: string; model: string; lastTraceId: string | null; lastUserId: string | null;
  occurrencesCount: number; affectedUsersCount: number; firstSeenAt: string; lastSeenAt: string;
  sampleInput: any | null; sampleOutput: string | null; status: 'new' | 'investigating' | 'fixed' | 'ignored';
  adminNote: string | null; resolvedAt: string | null;
};

export type AdminTechnicalErrorRow = {
  id: number; fingerprint: string; endpoint: string; httpStatus: number | null;
  errorCode: string; message: string; stackTrace: string | null; appVersion: string | null;
  platform: string | null; occurrencesCount: number; affectedUsersCount: number;
  firstSeenAt: string; lastSeenAt: string; sampleRequestId: string | null;
  status: 'new' | 'investigating' | 'resolved' | 'ignored'; adminNote: string | null;
};





export type AdminAiKeys = {
  checkedAt: string;
  keys: Array<{ provider: string; label: string; configured: boolean; ok: boolean; httpStatus?: number; error?: string; balance?: string; modelAvailable?: boolean; billingUrl: string }>;
};

export type AdminSystemHealth = {
  healthy: boolean;
  database: { status: string; latencyMs: number; pool: { total: number; idle: number; waiting: number } };
  queues: { notifications: { pending: number; failed: number }; opsOutbox: { pending: number; failed: number } };
  errorsLast1h: number;
  providers: Record<string, any>;
  system: { uptimeSeconds: number; nodeVersion: string; rssMb: number; heapUsedMb: number; heapTotalMb: number; env: string };
  checkedAt: string;
};

