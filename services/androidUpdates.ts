import { registerPlugin } from '@capacitor/core';
import { apiFetchUnauthenticated } from './apiClient';
import { parseAndroidUpdatePolicy, type AndroidUpdatePolicy } from '../lib/androidUpdatePolicy';

const nativeUpdates = registerPlugin<{
  checkForUpdate(): Promise<{ available: boolean }>;
  startUpdate(): Promise<{ status: 'started' | 'cancelled' }>;
  openStore(): Promise<void>;
}>('RuStoreUpdate');
const CACHE_KEY = 'nebo.android.update-policy.v1';

export function readCachedAndroidUpdatePolicy(): AndroidUpdatePolicy | null {
  try { return parseAndroidUpdatePolicy(JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')); }
  catch { return null; }
}

export async function fetchAndroidUpdatePolicy(): Promise<AndroidUpdatePolicy> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await apiFetchUnauthenticated('/api/app/update-policy', { signal: controller.signal });
    if (!response.ok) throw new Error('Update policy unavailable');
    const policy = parseAndroidUpdatePolicy(await response.json());
    if (!policy) throw new Error('Invalid update policy');
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(policy)); } catch { /* Storage may be unavailable. */ }
    return policy;
  } finally { clearTimeout(timeout); }
}

export async function startAndroidUpdate(): Promise<'started' | 'cancelled' | 'store'> {
  try { return (await nativeUpdates.startUpdate()).status; }
  catch {
    try {
      await nativeUpdates.openStore();
      return 'store';
    } catch {
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        window.open('https://www.rustore.ru/catalog/app/ru.tvoygoroskop.app', '_blank', 'noopener');
        return 'store';
      }
      throw new Error('STORE_UNAVAILABLE');
    }
  }
}

export async function checkForAndroidUpdate(): Promise<boolean> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      nativeUpdates.checkForUpdate(),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Update check timed out')), 10000);
      }),
    ]);
    return result.available === true;
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}
