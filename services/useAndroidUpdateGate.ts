import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import {
  createAndroidUpdateGate,
  hasOptionalAndroidUpdate,
  type AndroidUpdatePolicy,
} from '../lib/androidUpdatePolicy';
import { checkForAndroidUpdate, fetchAndroidUpdatePolicy, readCachedAndroidUpdatePolicy } from './androidUpdates';
import { getClientRuntimeMetadata } from './clientRuntimeMetadata';
import { isNativeAndroidRuntime } from './nativeRuntime';

const OPTIONAL_SNOOZE_KEY = 'nebo.android.update-snooze.v1';
const OPTIONAL_SNOOZE_MS = 24 * 60 * 60 * 1000;

function readOptionalSnooze(versionKey: string): boolean {
  try {
    const raw = JSON.parse(localStorage.getItem(OPTIONAL_SNOOZE_KEY) || 'null') as { key?: string; until?: number } | null;
    return Boolean(raw && raw.key === versionKey && typeof raw.until === 'number' && raw.until > Date.now());
  } catch {
    return false;
  }
}

function writeOptionalSnooze(versionKey: string): void {
  try {
    localStorage.setItem(OPTIONAL_SNOOZE_KEY, JSON.stringify({ key: versionKey, until: Date.now() + OPTIONAL_SNOOZE_MS }));
  } catch { /* Storage may be unavailable. */ }
}

export function useAndroidUpdateGate() {
  const [gate] = useState(createAndroidUpdateGate);
  const [state, setState] = useState(gate.getState);
  const [storeUpdateOpen, setStoreUpdateOpen] = useState(false);
  const [optionalVersionName, setOptionalVersionName] = useState<string | null>(null);
  const optionalKeyRef = useRef<string>('store');
  const storeUpdateDismissed = useRef(false);

  useEffect(() => {
    if (!isNativeAndroidRuntime()) return;
    let disposed = false;
    let refreshRunning = false;
    let listener: { remove(): Promise<void> } | undefined;
    let installedVersionCode: number | undefined;
    let installedAppVersion: string | undefined;
    const apply = (policy: AndroidUpdatePolicy | null) => {
      if (disposed || !policy) return;
      gate.applyPolicy(policy, installedVersionCode);
      setState(gate.getState());
      if (hasOptionalAndroidUpdate(policy, { versionCode: installedVersionCode, appVersion: installedAppVersion })) {
        const versionKey = String(policy.latestVersionName || policy.latestVersionCode || 'latest');
        optionalKeyRef.current = versionKey;
        setOptionalVersionName(policy.latestVersionName ?? null);
        if (!storeUpdateDismissed.current && !readOptionalSnooze(versionKey)) {
          setStoreUpdateOpen(true);
        }
      }
    };
    const refresh = async () => {
      if (disposed || refreshRunning) return;
      refreshRunning = true;
      try {
        await Promise.all([
          fetchAndroidUpdatePolicy().then(apply).catch(() => {
            // Keep the last confirmed policy across offline starts/resumes.
          }),
          checkForAndroidUpdate().then((available) => {
            if (!disposed && available && !storeUpdateDismissed.current && !readOptionalSnooze(optionalKeyRef.current)) {
              setStoreUpdateOpen(true);
            }
          }).catch(() => {
            // An unavailable store must not interrupt app startup.
          }),
        ]);
      }
      finally { refreshRunning = false; }
    };
    void getClientRuntimeMetadata().then((metadata) => {
      if (disposed || metadata.distributionChannel !== 'rustore') return;
      installedVersionCode = metadata.versionCode;
      installedAppVersion = metadata.appVersion;
      apply(readCachedAndroidUpdatePolicy());
      void refresh();
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) void refresh();
      }).then((handle) => {
        if (disposed) void handle.remove();
        else listener = handle;
      }).catch(() => undefined);
      window.addEventListener('online', refresh);
    }).catch(() => undefined);
    return () => {
      disposed = true;
      window.removeEventListener('online', refresh);
      void listener?.remove();
    };
  }, [gate]);

  const allowNavigation = useCallback((destination: string) => {
    const allowed = gate.allowNavigation(destination);
    if (!allowed) setState(gate.getState());
    return allowed;
  }, [gate]);
  const dismiss = useCallback(() => {
    gate.dismiss();
    setState(gate.getState());
    storeUpdateDismissed.current = true;
    writeOptionalSnooze(optionalKeyRef.current);
    setStoreUpdateOpen(false);
  }, [gate]);
  const versionName = state.policy?.versionName ?? optionalVersionName;
  return {
    ...state,
    policy: state.policy ?? (optionalVersionName ? { minVersionCode: 0, versionName: optionalVersionName } : null),
    versionName,
    promptOpen: state.promptOpen || storeUpdateOpen,
    allowNavigation,
    dismiss,
  };
}
