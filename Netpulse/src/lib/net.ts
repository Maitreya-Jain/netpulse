export type Section = 'Dashboard' | 'Speed Test' | 'Stability' | 'Network Analysis' | 'History & Analytics' | 'Troubleshooting' | 'Settings';
export type Status = 'Passed' | 'Warning' | 'Failed' | 'Unavailable';
export type TestProfile = 'quick' | 'standard' | 'detailed';
export interface NetworkResult {
  id: string; date: string; download: number; upload: number; response: number;
  jitter: number | null; failureRate: number | null; status: 'Completed'; durationMs: number;
  profile: TestProfile; requestCount: number; method: string;
}
export interface Probe { at: number; ms: number | null; ok: boolean; status?: number }
export interface Settings {
  profile: TestProfile; interval: number; probeCount: number; endpoint: string;
}
export const DEFAULT_SETTINGS: Settings = { profile: 'standard', interval: 3, probeCount: 8, endpoint: 'https://speed.cloudflare.com' };
const DB_NAME = 'netpulse-local';
const STORE = 'tests';
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB is unavailable in this browser.'));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open local history.'));
  });
}
export async function getResults(): Promise<NetworkResult[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
    request.onsuccess = () => resolve((request.result as NetworkResult[]).filter(isValidResult).sort((a, b) => b.date.localeCompare(a.date)));
    request.onerror = () => reject(request.error ?? new Error('Could not read local history.'));
  });
}
export function isValidResult(value: unknown): value is NetworkResult {
  if (!value || typeof value !== 'object') return false;
  const r = value as Partial<NetworkResult>;
  return typeof r.id === 'string' && typeof r.date === 'string' && Number.isFinite(r.download) && Number.isFinite(r.upload) && Number.isFinite(r.response) && (r.jitter === null || Number.isFinite(r.jitter)) && (r.failureRate === null || Number.isFinite(r.failureRate)) && r.status === 'Completed';
}
export async function saveResult(result: NetworkResult): Promise<void> {
  if (!isValidResult(result)) throw new Error('Invalid result; it was not saved.');
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(result);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not save the result.'));
  });
}
export async function clearResults(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).clear();
    tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error ?? new Error('Could not clear history.'));
  });
}
export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem('netpulse-settings');
    if (!raw) return DEFAULT_SETTINGS;
    const s = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...s, interval: [1, 3, 5, 10].includes(Number(s.interval)) ? Number(s.interval) : 3, probeCount: [4, 8, 12, 20].includes(Number(s.probeCount)) ? Number(s.probeCount) : 8, profile: ['quick', 'standard', 'detailed'].includes(String(s.profile)) ? s.profile as TestProfile : 'standard' };
  } catch { return DEFAULT_SETTINGS; }
}
export function storeSettings(settings: Settings) { localStorage.setItem('netpulse-settings', JSON.stringify(settings)); }
const TIMEOUT_MS = 12_000;
async function probeUrl(url: string, signal?: AbortSignal): Promise<Probe> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = performance.now();
  try {
    const response = await fetch(url, { cache: 'no-store', mode: 'cors', signal: controller.signal });
    await response.arrayBuffer();
    return { at: Date.now(), ms: performance.now() - start, ok: response.ok, status: response.status };
  } catch {
    if (signal?.aborted) throw new DOMException('Request cancelled', 'AbortError');
    return { at: Date.now(), ms: null, ok: false };
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', abort); }
}
export function probe(endpoint: string, signal?: AbortSignal): Promise<Probe> {
  return probeUrl(`${endpoint}/__down?bytes=1&cacheBust=${crypto.randomUUID()}`, signal);
}
export function probeHostname(hostname: string, signal?: AbortSignal): Promise<Probe> {
  return probeUrl(`https://${hostname}/?netpulse=${crypto.randomUUID()}`, signal);
}

const profileSizes: Record<TestProfile, [number, number]> = { quick: [2_000_000, 500_000], standard: [8_000_000, 2_000_000], detailed: [20_000_000, 5_000_000] };
export async function runSpeedTest(profile: TestProfile, endpoint: string, onStage: (stage: string, progress: number, live?: number) => void, signal: AbortSignal): Promise<NetworkResult> {
  const began = Date.now(); const [downBytes, upBytes] = profileSizes[profile];
  const fetchWithTimeout = async (url: string, init: RequestInit) => {
    const c = new AbortController(); const abort = () => c.abort(); signal.addEventListener('abort', abort, { once: true });
    const timer = window.setTimeout(() => c.abort(), 25_000);
    try { return await fetch(url, { ...init, signal: c.signal }); }
    finally { clearTimeout(timer); signal.removeEventListener('abort', abort); }
  };
  onStage('Checking connection', 8);
  const initial = await probe(endpoint, signal);
  if (!initial.ok || initial.ms === null) throw new Error('The speed-test endpoint could not be reached. Check your connection, then try again.');
  onStage('Measuring download', 20);
  const d0 = performance.now();
  const down = await fetchWithTimeout(`${endpoint}/__down?bytes=${downBytes}&cacheBust=${crypto.randomUUID()}`, { cache: 'no-store', mode: 'cors' });
  if (!down.ok) throw new Error(`Download request returned HTTP ${down.status}.`);
  const blob = await down.blob();
  if (blob.size < downBytes * 0.8) throw new Error('The download was incomplete; no result was saved.');
  const download = blob.size * 8 / (performance.now() - d0) / 1000;
  onStage('Upload request', 52, download);
  const payload = new Blob([new Uint8Array(upBytes)], { type: 'application/octet-stream' });
  const u0 = performance.now();
  const up = await fetchWithTimeout(`${endpoint}/__up?cacheBust=${crypto.randomUUID()}`, { method: 'POST', body: payload, cache: 'no-store', mode: 'cors' });
  if (!up.ok) throw new Error(`Upload request returned HTTP ${up.status}; upload could not be measured.`);
  await up.arrayBuffer();
  const upload = upBytes * 8 / (performance.now() - u0) / 1000;
  onStage('Measuring response time', 72, upload);
  const samples: number[] = [];
  for (let i = 0; i < 5; i++) {
    if (signal.aborted) throw new DOMException('Test cancelled', 'AbortError');
    const p = await probe(endpoint, signal); if (p.ok && p.ms !== null) samples.push(p.ms);
    onStage('Measuring response time', 72 + Math.round((i + 1) * 4), p.ms ?? undefined);
  }
  if (!samples.length) throw new Error('No response-time samples succeeded; no result was saved.');
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const jitter = samples.length > 1 ? samples.slice(1).reduce((sum, v, i) => sum + Math.abs(v - samples[i]), 0) / (samples.length - 1) : null;
  onStage('Saving result', 96);
  return { id: crypto.randomUUID(), date: new Date().toISOString(), download, upload, response: mean, jitter, failureRate: (5 - samples.length) / 5, status: 'Completed', durationMs: Date.now() - began, profile, requestCount: samples.length + 3, method: 'Timed browser HTTP transfer; Cloudflare Speed Test endpoint' };
}
export function stats(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return { avg: values.reduce((a, b) => a + b, 0) / values.length, min: sorted[0], max: sorted.at(-1)! };
}
export function csvEscape(value: string | number | null) { return `"${String(value ?? '').replaceAll('"', '""')}"`; }
