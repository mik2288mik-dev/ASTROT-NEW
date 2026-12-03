import fs from 'fs';
import path from 'path';

export type KpPointStatus = 'observed' | 'estimated' | 'predicted';
export type KpHourlyRow = [string, number, KpPointStatus];
export type KpWeeklyRow = [string, number];

export interface SpaceWeatherPayload {
  hourly: KpHourlyRow[];
  weekly: KpWeeklyRow[];
  updatedAt: string;
  source: 'noaa-live' | 'snapshot-fallback';
}

const NOAA_KP_FORECAST_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json';
const NOAA_27_DAY_OUTLOOK_URL = 'https://services.swpc.noaa.gov/text/27-day-outlook.txt';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const FETCH_TIMEOUT_MS = 8000;

const EN_MONTHS: Record<string, string> = {
  Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
  Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
};

let cachedWeather: { data: SpaceWeatherPayload; expiresAt: number } | null = null;

export function parseNoaaKpForecast(raw: unknown): KpHourlyRow[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const rows: KpHourlyRow[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    let rawTime = '';
    let kpNum = NaN;
    let rawStatus = '';

    if (Array.isArray(entry)) {
      if (i === 0 && typeof entry[0] === 'string' && entry[0].toLowerCase().includes('time')) continue;
      if (entry.length < 3) continue;
      rawTime = String(entry[0] ?? '').trim();
      kpNum = Number(entry[1]);
      rawStatus = String(entry[2] ?? '').trim().toLowerCase();
    } else if (entry && typeof entry === 'object') {
      const record = entry as Record<string, unknown>;
      rawTime = String(record.time_tag ?? record.timeTag ?? '').trim();
      kpNum = Number(record.kp);
      rawStatus = String(record.observed ?? record.status ?? '').trim().toLowerCase();
    } else {
      continue;
    }

    if (!rawTime || !Number.isFinite(kpNum)) continue;
    const iso = rawTime.replace(' ', 'T').slice(0, 19);
    const status: KpPointStatus =
      rawStatus === 'observed' || rawStatus === 'estimated' || rawStatus === 'predicted'
        ? rawStatus
        : 'predicted';
    rows.push([iso, Math.round(kpNum * 100) / 100, status]);
  }
  return rows;
}

export function parseNoaa27DayOutlook(text: string): KpWeeklyRow[] {
  const rows: KpWeeklyRow[] = [];
  const lines = text.split(/\r?\n/);
  const pattern = /^(\d{4})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+\d+\s+\d+\s+(\d+(?:\.\d+)?)/;
  for (const line of lines) {
    const match = pattern.exec(line.trim());
    if (!match) continue;
    const [, year, monStr, dayStr, kpStr] = match;
    const month = EN_MONTHS[monStr];
    const kp = Number(kpStr);
    if (!month || !Number.isFinite(kp)) continue;
    const day = dayStr.padStart(2, '0');
    rows.push([`${year}-${month}-${day}`, Math.round(kp * 10) / 10]);
  }
  return rows;
}

function readLocalSnapshot(): { hourly: KpHourlyRow[]; weekly: KpWeeklyRow[] } {
  try {
    const snapshotPath = path.join(process.cwd(), 'public', 'canvas-assets', 'noaa-kp-snapshot.json');
    const raw = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    return {
      hourly: Array.isArray(raw?.hourly) ? raw.hourly : [],
      weekly: Array.isArray(raw?.weekly) ? raw.weekly : [],
    };
  } catch {
    return { hourly: [], weekly: [] };
  }
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json, text/plain;q=0.9', 'User-Agent': 'NEBO-App/1.0' },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function getSpaceWeather(forceRefresh = false): Promise<SpaceWeatherPayload> {
  const now = Date.now();
  if (!forceRefresh && cachedWeather && now < cachedWeather.expiresAt) {
    return cachedWeather.data;
  }

  let hourly: KpHourlyRow[] = [];
  let weekly: KpWeeklyRow[] = [];

  try {
    const [hourlyRes, outlookRes] = await Promise.allSettled([
      fetchWithTimeout(NOAA_KP_FORECAST_URL),
      fetchWithTimeout(NOAA_27_DAY_OUTLOOK_URL),
    ]);

    if (hourlyRes.status === 'fulfilled' && hourlyRes.value.ok) {
      const json = await hourlyRes.value.json();
      hourly = parseNoaaKpForecast(json);
    }
    if (outlookRes.status === 'fulfilled' && outlookRes.value.ok) {
      const text = await outlookRes.value.text();
      weekly = parseNoaa27DayOutlook(text);
    }
  } catch {
    // Fallback handled below
  }

  const fallback = (!hourly.length || !weekly.length) ? readLocalSnapshot() : null;
  const finalHourly = hourly.length ? hourly : (fallback?.hourly ?? []);
  const finalWeekly = weekly.length ? weekly : (fallback?.weekly ?? []);
  const payload: SpaceWeatherPayload = {
    hourly: finalHourly,
    weekly: finalWeekly,
    updatedAt: new Date(now).toISOString(),
    source: hourly.length > 0 && weekly.length > 0 ? 'noaa-live' : 'snapshot-fallback',
  };

  cachedWeather = {
    data: payload,
    expiresAt: now + (payload.source === 'noaa-live' ? CACHE_TTL_MS : 10 * 60 * 1000),
  };

  return payload;
}
