export type AndroidUpdatePolicy = {
  minVersionCode: number;
  versionName: string | null;
  latestVersionCode?: number;
  latestVersionName?: string | null;
};

export const DISABLED_ANDROID_UPDATE_POLICY: AndroidUpdatePolicy = { minVersionCode: 0, versionName: null };

const VERSION_NAME_RE = /^\d+(?:\.\d+){1,3}$/;

export function compareAndroidVersionNames(a: unknown, b: unknown): number {
  if (typeof a !== 'string' || typeof b !== 'string') return 0;
  const left = a.trim();
  const right = b.trim();
  if (!VERSION_NAME_RE.test(left) || !VERSION_NAME_RE.test(right)) return 0;
  const ap = left.split('.').map(Number);
  const bp = right.split('.').map(Number);
  const len = Math.max(ap.length, bp.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (ap[i] || 0) - (bp[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

export function parseAndroidUpdatePolicy(value: unknown): AndroidUpdatePolicy | null {
  if (!value || typeof value !== 'object') return null;
  const policy = value as Record<string, unknown>;
  if (!Number.isSafeInteger(policy.minVersionCode) || Number(policy.minVersionCode) < 0
    || Number(policy.minVersionCode) > 2147483647) return null;
  const versionName = typeof policy.versionName === 'string' && VERSION_NAME_RE.test(policy.versionName)
    ? policy.versionName : null;
  const parsed: AndroidUpdatePolicy = { minVersionCode: Number(policy.minVersionCode), versionName };
  if (Number.isSafeInteger(policy.latestVersionCode) && Number(policy.latestVersionCode) >= 0
    && Number(policy.latestVersionCode) <= 2147483647) {
    parsed.latestVersionCode = Number(policy.latestVersionCode);
  }
  if (typeof policy.latestVersionName === 'string' && VERSION_NAME_RE.test(policy.latestVersionName)) {
    parsed.latestVersionName = policy.latestVersionName;
  } else if (policy.latestVersionName === null) {
    parsed.latestVersionName = null;
  }
  return parsed;
}

export function getAndroidUpdatePolicy(): AndroidUpdatePolicy {
  return parseAndroidUpdatePolicy({
    minVersionCode: Number(process.env.ANDROID_MIN_VERSION_CODE || 0),
    versionName: process.env.ANDROID_UPDATE_VERSION_NAME,
  }) || DISABLED_ANDROID_UPDATE_POLICY;
}

export function requiresAndroidUpdate(policy: AndroidUpdatePolicy, installedVersionCode: unknown): boolean {
  return Number.isSafeInteger(installedVersionCode) && Number(installedVersionCode) > 0
    && policy.minVersionCode > Number(installedVersionCode);
}

export function hasOptionalAndroidUpdate(
  policy: AndroidUpdatePolicy | null,
  installed: { versionCode?: unknown; appVersion?: unknown },
): boolean {
  if (!policy || requiresAndroidUpdate(policy, installed.versionCode)) return false;
  if (Number.isSafeInteger(policy.latestVersionCode) && Number(policy.latestVersionCode) > 0
    && Number.isSafeInteger(installed.versionCode) && Number(installed.versionCode) > 0
    && Number(policy.latestVersionCode) > Number(installed.versionCode)) {
    return true;
  }
  if (policy.latestVersionName && typeof installed.appVersion === 'string') {
    return compareAndroidVersionNames(policy.latestVersionName, installed.appVersion) > 0;
  }
  return false;
}

export function extractRuStoreCatalogVersionName(html: string): string | null {
  if (!html) return null;
  const direct = html.match(/\\?"(?:softwareVersion|versionName)\\?"\s*:\s*\\?"(\d+(?:\.\d+){1,3})\\?"/);
  return direct?.[1] ?? null;
}

let cachedRuStoreRelease: { value: { latestVersionCode?: number; latestVersionName?: string | null }; expiresAt: number } | null = null;
let inFlightRuStoreRefresh: Promise<{ latestVersionCode?: number; latestVersionName?: string | null }> | null = null;

async function fetchRuStoreCatalogRelease(timeoutMs: number): Promise<{ latestVersionCode?: number; latestVersionName?: string | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('https://www.rustore.ru/catalog/app/ru.tvoygoroskop.app', {
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'ru-RU,ru;q=0.9',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      },
    });
    if (!response.ok) return cachedRuStoreRelease?.value ?? {};
    const versionName = extractRuStoreCatalogVersionName(await response.text());
    const value = versionName ? { latestVersionName: versionName } : {};
    cachedRuStoreRelease = { value, expiresAt: Date.now() + 30 * 60_000 };
    return value;
  } catch {
    return cachedRuStoreRelease?.value ?? {};
  } finally {
    clearTimeout(timer);
  }
}

/** Reads the live published version from RuStore catalog (stale-while-revalidate, 30m TTL) or explicit env overrides. */
export async function resolveAndroidLatestRelease(): Promise<{ latestVersionCode?: number; latestVersionName?: string | null }> {
  const envCode = Number(process.env.ANDROID_LATEST_VERSION_CODE || 0);
  const envName = typeof process.env.ANDROID_LATEST_VERSION_NAME === 'string' && VERSION_NAME_RE.test(process.env.ANDROID_LATEST_VERSION_NAME.trim())
    ? process.env.ANDROID_LATEST_VERSION_NAME.trim()
    : null;
  if ((Number.isSafeInteger(envCode) && envCode > 0) || envName) {
    return {
      ...(Number.isSafeInteger(envCode) && envCode > 0 ? { latestVersionCode: envCode } : {}),
      ...(envName ? { latestVersionName: envName } : {}),
    };
  }
  const now = Date.now();
  if (cachedRuStoreRelease && cachedRuStoreRelease.expiresAt > now) {
    return cachedRuStoreRelease.value;
  }
  if (typeof fetch !== 'function' || process.env.NODE_ENV === 'test') {
    return {};
  }
  if (!inFlightRuStoreRefresh) {
    inFlightRuStoreRefresh = fetchRuStoreCatalogRelease(1500).finally(() => {
      inFlightRuStoreRefresh = null;
    });
  }
  // Never block user launch when a stale cached release is already available.
  if (cachedRuStoreRelease) {
    return cachedRuStoreRelease.value;
  }
  return inFlightRuStoreRefresh;
}

export function createAndroidUpdateGate() {
  let state: { policy: AndroidUpdatePolicy | null; required: boolean; promptOpen: boolean } = {
    policy: null, required: false, promptOpen: false,
  };
  return {
    getState: () => state,
    applyPolicy(policy: AndroidUpdatePolicy, installedVersionCode: unknown) {
      const required = requiresAndroidUpdate(policy, installedVersionCode);
      state = {
        policy: required ? policy : null,
        required,
        promptOpen: required && (!state.required || state.promptOpen),
      };
    },
    allowNavigation(destination: string) {
      if (!state.required || destination === 'dashboard' || destination === 'onboarding') return true;
      state = { ...state, promptOpen: true };
      return false;
    },
    dismiss() { state = { ...state, promptOpen: false }; },
  };
}
