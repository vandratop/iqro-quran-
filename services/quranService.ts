import { Surah, Ayah, SurahDetail } from '../types';
import { stripLeadingBismillah } from '../utils/quranText';

const PROXY_BASE_URL = '/api/alquran';
const DIRECT_BASE_URL = 'https://api.alquran.cloud/v1';
const QF_PROXY_BASE_URL = '/api/quran/foundation';
const QURANENC_DIRECT_BASE_URL = 'https://quranenc.com/api/v1';
const ISLAMHOUSE_SERVICES_URL = 'https://s.islamhouse.com/api/v1/services';
const MP3QURAN_V4_BASE_URL = 'https://api.mp3quran.net/v4';
const MP3QURAN_V3_RECITERS_URL = 'https://www.mp3quran.net/api/v3/reciters';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const inMemoryDataCache = new Map<string, any>();
const LOCAL_CACHE_PREFIX = 'iqro_alquran_v1:';
const LOCAL_CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

// Track whether the optional Quran Foundation OAuth2 server proxy is unconfigured
// so frontend-only / unconfigured environments fail fast to AlQuran.cloud HTTPS.
let qfProxyUnavailableUntil = 0;

export interface QuranActiveSourceMeta {
  arabicSource: 'QuranEnc.com (Uthmani)' | 'Quran Foundation' | 'AlQuran.cloud (Uthmani)';
  translationSource: string;
  audioSource: 'MP3Quran.net v4' | 'Mp3Quran.net' | 'EveryAyah / Islamic Network';
}

const QURANENC_KEY_BY_EDITION: Record<string, string[]> = {
  'id.indonesian': ['indonesian_affairs', 'indonesian_complex'],
  'en.sahih': ['english_saheeh', 'english_rwwad'],
  'ms.basmeih': ['malay_basumayyah'],
  'fr.hamidullah': ['french_montada'],
  'es.cortes': ['spanish_montada_eu'],
  'ru.kuliev': ['russian_kuliev'],
  'tr.diyanet': ['turkish_shaban'],
  'ur.jalandhry': ['urdu_junagarhi'],
  'de.aburida': ['german_bubenheim'],
  'it.piccardo': ['italian_rwwad'],
  'pt.elhayek': ['portuguese_nasr'],
  'zh.majian': ['chinese_makin'],
  'ja.japanese': ['japanese_saeedsato'],
  'hi.hindi': ['hindi_omari'],
  'bn.bengali': ['bengali_zakaria', 'bengali_mokhtasar'],
  'fa.ayati': ['persian_ih'],
  'ku.asan': ['kurdish_bamoki'],
  'uz.sodik': ['uzbek_rwwad'],
  'th.thai': ['thai_complex'],
};

const QURANENC_LABEL_BY_KEY: Record<string, string> = {
  indonesian_affairs: 'QuranEnc / Kemenag RI',
  indonesian_complex: 'QuranEnc / Kompleks Raja Fahd',
  english_saheeh: 'QuranEnc / Saheeh International',
  english_rwwad: 'QuranEnc / Rowwad Center',
  malay_basumayyah: 'QuranEnc / Abdullah Basmeih',
  bengali_zakaria: 'QuranEnc / ড. আবূ বকর মুহাম্মাদ যাকারিয়া',
  bengali_mokhtasar: 'QuranEnc / আল-মুখতাসার (বাংলা)',
};

function readGenericLocalCache<T>(prefix: string, key: string): T | null {
  try {
    const raw = localStorage.getItem(`${prefix}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
      return (parsed.data as T) ?? null;
    }
    localStorage.removeItem(`${prefix}${key}`);
  } catch {
    // Ignore storage quota / parse errors
  }
  return null;
}

function writeGenericLocalCache(
  prefix: string,
  key: string,
  data: unknown,
  maxBytes: number = 260_000,
  ttlMs: number = LOCAL_CACHE_TTL_MS
): void {
  try {
    if (data === undefined || data === null) return;
    const serialized = JSON.stringify({
      expiresAt: Date.now() + ttlMs,
      data,
    });
    if (serialized.length > maxBytes) return;
    localStorage.setItem(`${prefix}${key}`, serialized);
  } catch {
    // Ignore storage quota errors (private browsing / full storage)
  }
}

function readLocalCache(path: string): any | null {
  return readGenericLocalCache<any>(LOCAL_CACHE_PREFIX, path);
}

function writeLocalCache(path: string, data: any): void {
  writeGenericLocalCache(LOCAL_CACHE_PREFIX, path, data, 260_000, LOCAL_CACHE_TTL_MS);
}

const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 12000
): Promise<Response> => {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timerId);
  }
};

const fetchWithRetry = async (
  url: string,
  options: RequestInit = {},
  retries: number = 2,
  timeoutMs: number = 12000
): Promise<Response> => {
  try {
    const response = await fetchWithTimeout(url, options, timeoutMs);
    if (!response.ok && retries > 0 && response.status !== 404 && response.status !== 400 && response.status !== 503) {
      await sleep(600);
      return fetchWithRetry(url, options, retries - 1, timeoutMs);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      await sleep(600);
      return fetchWithRetry(url, options, retries - 1, timeoutMs);
    }
    throw error;
  }
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    let errorMessage = `API Error: ${response.status}`;
    try {
      const text = await response.text();
      errorMessage += ` - ${text}`;
    } catch {
      // Ignore read body error
    }
    throw new Error(errorMessage);
  }
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json') && !contentType.includes('text/json')) {
    throw new Error(`Unexpected response content-type: ${contentType}`);
  }
  const data = await response.json();
  if (!data || data.data === undefined) {
    throw new Error('Invalid AlQuran API payload.');
  }
  return data.data;
};

// ============================================================
// LAYER 1 ADAPTER: Quran Foundation (Quran.com) OAuth2 Proxy
// Calls same-origin `/api/quran/foundation/...` so client_secret
// NEVER leaves the server. Returns null immediately if proxy is
// unconfigured (503) so caller transparently falls back to HTTPS
// AlQuran.cloud (`quran-uthmani`).
// ============================================================

const qfMemoryCache = new Map<string, any>();
const QF_CACHE_PREFIX = 'iqro_qf_v1:';

export async function fetchQuranFoundationData<T = any>(
  qfPath: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T | null> {
  if (Date.now() < qfProxyUnavailableUntil) {
    return null;
  }

  const normalizedPath = qfPath.startsWith('/') ? qfPath : `/${qfPath}`;
  const sp = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        sp.set(k, String(v));
      }
    });
  }
  const qs = sp.toString();
  const cacheKey = `${normalizedPath}${qs ? `?${qs}` : ''}`;

  if (qfMemoryCache.has(cacheKey)) {
    return qfMemoryCache.get(cacheKey) as T;
  }

  const localCached = readGenericLocalCache<T>(QF_CACHE_PREFIX, cacheKey);
  if (localCached !== null) {
    qfMemoryCache.set(cacheKey, localCached);
    return localCached;
  }

  try {
    const res = await fetchWithTimeout(`${QF_PROXY_BASE_URL}${cacheKey}`, { headers: { Accept: 'application/json' } }, 7000);
    if (res.status === 503 || res.status === 404) {
      // Proxy unconfigured on this deployment; skip QF attempts for 10 minutes
      qfProxyUnavailableUntil = Date.now() + 10 * 60 * 1000;
      return null;
    }
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const json = (await res.json()) as T;
    qfMemoryCache.set(cacheKey, json);
    writeGenericLocalCache(QF_CACHE_PREFIX, cacheKey, json, 240_000, LOCAL_CACHE_TTL_MS);
    return json;
  } catch {
    qfProxyUnavailableUntil = Date.now() + 2 * 60 * 1000;
    return null;
  }
}

/**
 * Fetches an AlQuran Cloud v1 endpoint path cleanly (strictly HTTPS):
 * 1) Checks in-memory and localStorage caches
 * 2) Tries same-origin `/api/alquran/...` backend proxy
 * 3) Falls back to direct `https://api.alquran.cloud/v1/...`
 */
async function fetchAlquranData(apiPath: string): Promise<any> {
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;

  if (inMemoryDataCache.has(normalizedPath)) {
    return inMemoryDataCache.get(normalizedPath);
  }

  const cachedLocal = readLocalCache(normalizedPath);
  if (cachedLocal !== null) {
    inMemoryDataCache.set(normalizedPath, cachedLocal);
    return cachedLocal;
  }

  let proxyError: unknown = null;
  try {
    const proxyRes = await fetchWithRetry(`${PROXY_BASE_URL}${normalizedPath}`, {}, 1, 12000);
    const data = await handleResponse(proxyRes);
    inMemoryDataCache.set(normalizedPath, data);
    writeLocalCache(normalizedPath, data);
    return data;
  } catch (err) {
    proxyError = err;
  }

  try {
    const directRes = await fetchWithRetry(`${DIRECT_BASE_URL}${normalizedPath}`, {}, 2, 12000);
    const data = await handleResponse(directRes);
    inMemoryDataCache.set(normalizedPath, data);
    writeLocalCache(normalizedPath, data);
    return data;
  } catch (directErr) {
    throw directErr || proxyError;
  }
}

// ============================================================
// LAYER 2: QuranEnc.com Official Translations & Brief Tafsir
// Supports both per-surah batch endpoint (preferred) and single
// ayah endpoint with in-memory + localStorage caching.
// ============================================================

export interface QuranEncTranslationItem {
  id: string;
  sura: number;
  aya: number;
  arabicText?: string;
  translation: string;
  footnotes?: string;
}

const quranEncTransCache = new Map<string, QuranEncTranslationItem[]>();
const QURANENC_TRANS_CACHE_PREFIX = 'iqro_quranenc_tr_v1:';
const quranEncListCache = new Map<string, any[]>();
const QURANENC_LIST_CACHE_PREFIX = 'iqro_quranenc_list_v1:';
const islamHouseCache = new Map<string, any>();
const ISLAMHOUSE_CACHE_PREFIX = 'iqro_islamhouse_v1:';

const CURATED_REFLECTION_SURAH_AYAH_MAP: Record<number, { surah: number; ayah: number }> = {
  193: { surah: 2, ayah: 186 },
  293: { surah: 2, ayah: 286 },
  432: { surah: 3, ayah: 139 },
  1286: { surah: 9, ayah: 51 },
  1735: { surah: 13, ayah: 28 },
  1757: { surah: 14, ayah: 7 },
  1998: { surah: 16, ayah: 97 },
  3409: { surah: 29, ayah: 69 },
  4111: { surah: 39, ayah: 53 },
  4914: { surah: 55, ayah: 13 },
  5219: { surah: 65, ayah: 2 },
  5220: { surah: 65, ayah: 3 },
  6084: { surah: 93, ayah: 5 },
  6095: { surah: 94, ayah: 5 },
  6096: { surah: 94, ayah: 6 },
  6222: { surah: 112, ayah: 1 },
};

export function getQuranEncKeysForEdition(edition: string): string[] {
  return QURANENC_KEY_BY_EDITION[edition] || [];
}

/**
 * Fetches available official QuranEnc.com translations list for a given language code.
 * Uses strictly HTTPS with in-memory + localStorage caching.
 */
export async function fetchQuranEncTranslationsList(langCode: string = 'id'): Promise<any[]> {
  const safeLang = String(langCode || 'id').trim().toLowerCase().split(/[-_]/)[0] || 'id';
  const mem = quranEncListCache.get(safeLang);
  if (mem) return mem;

  const cached = readGenericLocalCache<any[]>(QURANENC_LIST_CACHE_PREFIX, safeLang);
  if (cached && cached.length > 0) {
    quranEncListCache.set(safeLang, cached);
    return cached;
  }

  try {
    const res = await fetchWithTimeout(
      `${QURANENC_DIRECT_BASE_URL}/translations/list/${encodeURIComponent(safeLang)}`,
      { headers: { Accept: 'application/json' } },
      8000
    );
    if (!res.ok) return [];
    const json = await res.json();
    const list = Array.isArray(json?.translations) ? json.translations : [];
    if (list.length > 0) {
      quranEncListCache.set(safeLang, list);
      writeGenericLocalCache(QURANENC_LIST_CACHE_PREFIX, safeLang, list, 180_000, LOCAL_CACHE_TTL_MS);
    }
    return list;
  } catch {
    return [];
  }
}

/**
 * Fetches IslamHouse API v1 services catalog strictly via HTTPS with caching.
 * Non-blocking helper so UI never fails if upstream service is unreachable.
 */
export async function fetchIslamHouseServices(): Promise<any | null> {
  const cacheKey = 'services';
  if (islamHouseCache.has(cacheKey)) {
    return islamHouseCache.get(cacheKey);
  }
  const cached = readGenericLocalCache<any>(ISLAMHOUSE_CACHE_PREFIX, cacheKey);
  if (cached) {
    islamHouseCache.set(cacheKey, cached);
    return cached;
  }
  try {
    const res = await fetchWithTimeout(
      ISLAMHOUSE_SERVICES_URL,
      { headers: { Accept: 'application/json' } },
      7000
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (json) {
      islamHouseCache.set(cacheKey, json);
      writeGenericLocalCache(ISLAMHOUSE_CACHE_PREFIX, cacheKey, json, 180_000, LOCAL_CACHE_TTL_MS);
    }
    return json;
  } catch {
    return null;
  }
}

export async function fetchQuranEncTranslationSurah(
  translationKey: string,
  surahNumber: number
): Promise<QuranEncTranslationItem[]> {
  const safeSurah = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  const safeKey = translationKey.trim().toLowerCase();
  const cacheKey = `${safeKey}:${safeSurah}`;

  const mem = quranEncTransCache.get(cacheKey);
  if (mem) return mem;

  const cached = readGenericLocalCache<QuranEncTranslationItem[]>(
    QURANENC_TRANS_CACHE_PREFIX,
    cacheKey
  );
  if (cached && cached.length > 0) {
    quranEncTransCache.set(cacheKey, cached);
    return cached;
  }

  // Try same-origin proxy first (when available), then direct HTTPS QuranEnc API
  try {
    const proxyRes = await fetchWithTimeout(
      `/api/tafsir-enc/${encodeURIComponent(safeKey)}/${safeSurah}`,
      { headers: { Accept: 'application/json' } },
      9000
    );
    if (proxyRes.ok) {
      const ct = proxyRes.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const json = await proxyRes.json();
        const entries = Array.isArray(json?.data?.entries) ? json.data.entries : [];
        if (entries.length > 0) {
          const normalized: QuranEncTranslationItem[] = entries.map((e: any) => ({
            id: String(e.id ?? `${safeKey}_${safeSurah}_${e.fromAyah}`),
            sura: safeSurah,
            aya: Number(e.fromAyah || 1),
            arabicText: typeof e.arabicText === 'string' ? e.arabicText : undefined,
            translation: String(e.text || '').trim(),
            footnotes: typeof e.footnotes === 'string' && e.footnotes.trim() ? e.footnotes.trim() : undefined,
          }));
          quranEncTransCache.set(cacheKey, normalized);
          writeGenericLocalCache(QURANENC_TRANS_CACHE_PREFIX, cacheKey, normalized, 480_000);
          return normalized;
        }
      }
    }
  } catch {
    // Fall through to direct HTTPS QuranEnc API
  }

  try {
    const directRes = await fetchWithTimeout(
      `${QURANENC_DIRECT_BASE_URL}/translation/sura/${encodeURIComponent(safeKey)}/${safeSurah}`,
      { headers: { Accept: 'application/json' } },
      10000
    );
    if (!directRes.ok) return [];
    const json = await directRes.json();
    const rows = Array.isArray(json?.result) ? json.result : [];
    const normalized: QuranEncTranslationItem[] = rows
      .map((row: any, idx: number): QuranEncTranslationItem | null => {
        const tr = typeof row?.translation === 'string' ? row.translation.trim() : '';
        if (!tr) return null;
        const aya = Number(row?.aya ?? idx + 1) || idx + 1;
        return {
          id: String(row?.id ?? `${safeKey}_${safeSurah}_${aya}`),
          sura: safeSurah,
          aya,
          arabicText: typeof row?.arabic_text === 'string' ? row.arabic_text : undefined,
          translation: tr,
          footnotes: typeof row?.footnotes === 'string' && row.footnotes.trim() ? row.footnotes.trim() : undefined,
        };
      })
      .filter((item: QuranEncTranslationItem | null): item is QuranEncTranslationItem => item !== null);

    if (normalized.length > 0) {
      quranEncTransCache.set(cacheKey, normalized);
      writeGenericLocalCache(QURANENC_TRANS_CACHE_PREFIX, cacheKey, normalized, 480_000);
    }
    return normalized;
  } catch {
    return [];
  }
}

export async function fetchQuranEncTranslationAyah(
  translationKey: string,
  surahNumber: number,
  ayahNumber: number
): Promise<QuranEncTranslationItem | null> {
  const safeSurah = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  const safeAyah = Math.max(1, Math.floor(ayahNumber));
  const safeKey = translationKey.trim().toLowerCase();

  // Reuse cached surah payload if already loaded to save network requests
  const cachedSurah = quranEncTransCache.get(`${safeKey}:${safeSurah}`);
  if (cachedSurah) {
    const hit = cachedSurah.find((i) => i.aya === safeAyah);
    if (hit) return hit;
  }

  try {
    const res = await fetchWithTimeout(
      `${QURANENC_DIRECT_BASE_URL}/translation/aya/${encodeURIComponent(safeKey)}/${safeSurah}/${safeAyah}`,
      { headers: { Accept: 'application/json' } },
      8000
    );
    if (!res.ok) return null;
    const json = await res.json();
    const row = json?.result;
    if (!row || typeof row.translation !== 'string') return null;
    return {
      id: String(row.id ?? `${safeKey}_${safeSurah}_${safeAyah}`),
      sura: safeSurah,
      aya: safeAyah,
      arabicText: typeof row.arabic_text === 'string' ? row.arabic_text : undefined,
      translation: row.translation.trim(),
      footnotes: typeof row.footnotes === 'string' && row.footnotes.trim() ? row.footnotes.trim() : undefined,
    };
  } catch {
    return null;
  }
}

async function resolveQuranEncTranslationForSurah(
  surahNumber: number,
  edition: string
): Promise<{ items: QuranEncTranslationItem[]; label: string } | null> {
  const candidateKeys = getQuranEncKeysForEdition(edition);
  for (const key of candidateKeys) {
    const items = await fetchQuranEncTranslationSurah(key, surahNumber);
    if (items.length > 0) {
      return {
        items,
        label: QURANENC_LABEL_BY_KEY[key] || `QuranEnc (${key})`,
      };
    }
  }
  return null;
}

// ============================================================
// LAYER 3: Mp3Quran.net API v4 (Full-Surah Audio + Timings)
// Provides millisecond ayah-timings & word-timings for accurate
// auto-highlight with automatic fallback to existing audio URLs.
// ============================================================

export interface Mp3QuranAyahTiming {
  ayah: number;
  startMs: number;
  endMs: number;
}

export interface Mp3QuranWordTiming {
  ayah: number;
  wordPosition: number;
  startMs: number;
  endMs: number;
  occurrence: number;
}

export interface Mp3QuranV4SurahTimingData {
  recitationCode: string;
  surahNumber: number;
  audioUrl: string | null;
  ayahTimings: Mp3QuranAyahTiming[];
  wordTimings: Mp3QuranWordTiming[];
}

const mp3QuranRecitationCodeCache = new Map<string, string | null>();
const mp3QuranTimingCache = new Map<string, Mp3QuranV4SurahTimingData | null>();
const MP3QURAN_TIMING_CACHE_PREFIX = 'iqro_mp3q_v4_t_v1:';

function parseAyahTimingsPayload(raw: any): Mp3QuranAyahTiming[] {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : Array.isArray(raw?.timings) ? raw.timings : [];
  const parsed: Mp3QuranAyahTiming[] = [];
  for (const row of list) {
    if (Array.isArray(row) && row.length >= 3) {
      const ayah = Number(row[0]);
      const startMs = Number(row[1]);
      const endMs = Number(row[2]);
      if (Number.isFinite(ayah) && Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        parsed.push({ ayah, startMs, endMs });
      }
    } else if (row && typeof row === 'object') {
      const ayah = Number(row.ayah ?? row.ayah_number ?? row.verse ?? row.number);
      const startMs = Number(row.start_ms ?? row.startMs ?? row.start_time ?? row.start);
      const endMs = Number(row.end_ms ?? row.endMs ?? row.end_time ?? row.end);
      if (Number.isFinite(ayah) && Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        parsed.push({ ayah, startMs, endMs });
      }
    }
  }
  return parsed;
}

function parseWordTimingsPayload(raw: any): Mp3QuranWordTiming[] {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : Array.isArray(raw?.timings) ? raw.timings : [];
  const parsed: Mp3QuranWordTiming[] = [];
  for (const row of list) {
    if (Array.isArray(row) && row.length >= 4) {
      const ayah = Number(row[0]);
      const wordPosition = Number(row[1]);
      const startMs = Number(row[2]);
      const endMs = Number(row[3]);
      const occurrence = row.length >= 5 ? Number(row[4]) || 1 : 1;
      if (Number.isFinite(ayah) && Number.isFinite(wordPosition) && Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        parsed.push({ ayah, wordPosition, startMs, endMs, occurrence });
      }
    } else if (row && typeof row === 'object') {
      const ayah = Number(row.ayah ?? row.ayah_number ?? row.verse);
      const wordPosition = Number(row.word_position ?? row.word ?? row.position);
      const startMs = Number(row.start_ms ?? row.startMs ?? row.start_time ?? row.start);
      const endMs = Number(row.end_ms ?? row.endMs ?? row.end_time ?? row.end);
      const occurrence = Number(row.occurrence ?? 1) || 1;
      if (Number.isFinite(ayah) && Number.isFinite(wordPosition) && Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        parsed.push({ ayah, wordPosition, startMs, endMs, occurrence });
      }
    }
  }
  return parsed;
}

async function resolveMp3QuranV4RecitationCode(queryOrCode: string): Promise<string | null> {
  const clean = queryOrCode.trim();
  if (!clean) return null;
  // Already looks like an explicit recitation slug/id (e.g. 'mahmoud-husary/r1' or '7')
  if (clean.includes('/') || /^\d+$/.test(clean)) {
    return clean;
  }

  const key = clean.toLowerCase();
  if (mp3QuranRecitationCodeCache.has(key)) {
    return mp3QuranRecitationCodeCache.get(key) ?? null;
  }

  try {
    const recRes = await fetchWithTimeout(
      `${MP3QURAN_V4_BASE_URL}/reciters?q=${encodeURIComponent(clean)}`,
      { headers: { Accept: 'application/json' } },
      6500
    );
    if (!recRes.ok) {
      mp3QuranRecitationCodeCache.set(key, null);
      return null;
    }
    const recJson = await recRes.json();
    const reciters = Array.isArray(recJson?.data)
      ? recJson.data
      : Array.isArray(recJson?.reciters)
      ? recJson.reciters
      : Array.isArray(recJson)
      ? recJson
      : [];
    const first = reciters[0];
    const reciterId = first?.code || first?.slug || first?.id;
    if (!reciterId) {
      mp3QuranRecitationCodeCache.set(key, null);
      return null;
    }

    const rRes = await fetchWithTimeout(
      `${MP3QURAN_V4_BASE_URL}/recitations?reciter=${encodeURIComponent(String(reciterId))}`,
      { headers: { Accept: 'application/json' } },
      6500
    );
    if (!rRes.ok) {
      mp3QuranRecitationCodeCache.set(key, null);
      return null;
    }
    const rJson = await rRes.json();
    const recitations = Array.isArray(rJson?.data)
      ? rJson.data
      : Array.isArray(rJson?.recitations)
      ? rJson.recitations
      : Array.isArray(rJson)
      ? rJson
      : [];
    const code = recitations[0]?.code || recitations[0]?.id || null;
    const finalCode = code ? String(code) : null;
    mp3QuranRecitationCodeCache.set(key, finalCode);
    return finalCode;
  } catch {
    mp3QuranRecitationCodeCache.set(key, null);
    return null;
  }
}

export async function fetchMp3QuranV4SurahTimings(
  recitationCodeOrQuery: string,
  surahNumber: number
): Promise<Mp3QuranV4SurahTimingData | null> {
  const safeSurah = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  const resolvedCode = await resolveMp3QuranV4RecitationCode(recitationCodeOrQuery);
  if (!resolvedCode) return null;

  const cacheKey = `${resolvedCode}:${safeSurah}`;
  if (mp3QuranTimingCache.has(cacheKey)) {
    return mp3QuranTimingCache.get(cacheKey) ?? null;
  }

  const cachedLocal = readGenericLocalCache<Mp3QuranV4SurahTimingData>(
    MP3QURAN_TIMING_CACHE_PREFIX,
    cacheKey
  );
  if (cachedLocal) {
    mp3QuranTimingCache.set(cacheKey, cachedLocal);
    return cachedLocal;
  }

  const encodedCode = resolvedCode
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const basePath = `${MP3QURAN_V4_BASE_URL}/recitations/${encodedCode}/surahs/${safeSurah}`;

  try {
    const [metaRes, ayahRes, wordRes] = await Promise.all([
      fetchWithTimeout(basePath, { headers: { Accept: 'application/json' } }, 7000).catch(() => null),
      fetchWithTimeout(`${basePath}/ayah-timings`, { headers: { Accept: 'application/json' } }, 7000).catch(() => null),
      fetchWithTimeout(`${basePath}/word-timings`, { headers: { Accept: 'application/json' } }, 7000).catch(() => null),
    ]);

    let audioUrl: string | null = null;
    if (metaRes && metaRes.ok) {
      const metaJson = await metaRes.json().catch(() => null);
      audioUrl =
        metaJson?.data?.files?.original?.url ||
        metaJson?.data?.files?.mp3_64?.url ||
        metaJson?.data?.audio_url ||
        metaJson?.audio_url ||
        null;
      if (audioUrl && !audioUrl.startsWith('https://')) {
        audioUrl = audioUrl.startsWith('http://') ? audioUrl.replace('http://', 'https://') : null;
      }
    }

    const ayahTimings =
      ayahRes && ayahRes.ok ? parseAyahTimingsPayload(await ayahRes.json().catch(() => null)) : [];
    const wordTimings =
      wordRes && wordRes.ok ? parseWordTimingsPayload(await wordRes.json().catch(() => null)) : [];

    if (!audioUrl && ayahTimings.length === 0 && wordTimings.length === 0) {
      mp3QuranTimingCache.set(cacheKey, null);
      return null;
    }

    const result: Mp3QuranV4SurahTimingData = {
      recitationCode: resolvedCode,
      surahNumber: safeSurah,
      audioUrl,
      ayahTimings,
      wordTimings,
    };
    mp3QuranTimingCache.set(cacheKey, result);
    writeGenericLocalCache(MP3QURAN_TIMING_CACHE_PREFIX, cacheKey, result, 240_000, LOCAL_CACHE_TTL_MS * 3);
    return result;
  } catch {
    mp3QuranTimingCache.set(cacheKey, null);
    return null;
  }
}

export function findActiveAyahFromTimings(
  ayahTimings: Mp3QuranAyahTiming[],
  currentTimeMs: number
): number | null {
  for (const t of ayahTimings) {
    if (currentTimeMs >= t.startMs && currentTimeMs <= t.endMs) {
      return t.ayah;
    }
  }
  return null;
}

export function findActiveWordIndexFromTimings(
  wordTimings: Mp3QuranWordTiming[],
  ayahNumberInSurah: number,
  currentTimeMs: number
): number | undefined {
  const wordsForAyah = wordTimings.filter((w) => w.ayah === ayahNumberInSurah);
  if (wordsForAyah.length === 0) return undefined;
  const active = wordsForAyah.find((w) => currentTimeMs >= w.startMs && currentTimeMs <= w.endMs);
  if (active) {
    return Math.max(0, active.wordPosition - 1);
  }
  // If between words, highlight the most recently spoken word in this ayah
  for (let i = wordsForAyah.length - 1; i >= 0; i--) {
    if (currentTimeMs > wordsForAyah[i].endMs) {
      return Math.max(0, wordsForAyah[i].wordPosition - 1);
    }
  }
  return undefined;
}

export interface Mp3QuranReciterMoshaf {
  id: number;
  name: string;
  server: string;
  surah_total: number;
  surah_list: string;
}

export interface Mp3QuranReciterAdapterItem {
  id: number;
  name: string;
  moshaf: Mp3QuranReciterMoshaf[];
  v4Code?: string;
}

function normalizeHttpsUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const clean = url.trim();
  if (clean.startsWith('https://')) return clean;
  if (clean.startsWith('http://')) return clean.replace('http://', 'https://');
  return '';
}

function ensureTrailingSlash(url: string): string {
  return url && !url.endsWith('/') ? `${url}/` : url;
}

/**
 * Fetches reciters list prioritizing MP3Quran.net API v4 (`https://api.mp3quran.net/v4/reciters`)
 * and normalizing results to the UI adapter schema `{ id, name, moshaf[] }`.
 * Silently falls back to MP3Quran.net v3 HTTPS endpoint if v4 schema omits server URLs or is unreachable.
 */
export async function fetchMp3QuranV4Reciters(lang: string = 'eng'): Promise<Mp3QuranReciterAdapterItem[]> {
  const safeLang = encodeURIComponent(lang || 'eng');

  // 1) Try MP3Quran.net API v4 first
  try {
    const v4Res = await fetchWithTimeout(
      `${MP3QURAN_V4_BASE_URL}/reciters?language=${safeLang}`,
      { headers: { Accept: 'application/json' } },
      7000
    );
    if (v4Res.ok) {
      const json = await v4Res.json();
      const rows = Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.reciters)
        ? json.reciters
        : Array.isArray(json)
        ? json
        : [];
      const adapted: Mp3QuranReciterAdapterItem[] = rows
        .map((r: any, idx: number): Mp3QuranReciterAdapterItem | null => {
          const name = String(r?.name || r?.title || '').trim();
          if (!name) return null;
          const numericId = Number(r?.id);
          const id = Number.isFinite(numericId) && numericId > 0 ? numericId : idx + 1;
          const rawMoshaf = Array.isArray(r?.moshaf)
            ? r.moshaf
            : Array.isArray(r?.recitations)
            ? r.recitations
            : [];
          const moshaf: Mp3QuranReciterMoshaf[] = rawMoshaf
            .map((m: any, mIdx: number): Mp3QuranReciterMoshaf | null => {
              const rawServer = normalizeHttpsUrl(m?.server || m?.audio_base_url || m?.url);
              if (!rawServer) return null;
              return {
                id: Number(m?.id) || mIdx + 1,
                name: String(m?.name || m?.riwayah || 'Murattal'),
                server: ensureTrailingSlash(rawServer),
                surah_total: Number(m?.surah_total || 114),
                surah_list: String(m?.surah_list || ''),
              };
            })
            .filter((x: Mp3QuranReciterMoshaf | null): x is Mp3QuranReciterMoshaf => x !== null);
          if (moshaf.length === 0) return null;
          return {
            id,
            name,
            moshaf,
            v4Code: typeof r?.code === 'string' ? r.code : typeof r?.slug === 'string' ? r.slug : undefined,
          };
        })
        .filter((x: Mp3QuranReciterAdapterItem | null): x is Mp3QuranReciterAdapterItem => x !== null);

      if (adapted.length > 0) {
        return adapted;
      }
    }
  } catch {
    // Fall through to v3 HTTPS endpoint below
  }

  // 2) Fallback: MP3Quran.net v3 HTTPS (normalized to same adapter shape)
  const v3Res = await fetchWithTimeout(
    `${MP3QURAN_V3_RECITERS_URL}?language=${safeLang}`,
    { headers: { Accept: 'application/json' } },
    10000
  );
  if (!v3Res.ok) {
    throw new Error(`MP3Quran reciters error: ${v3Res.status}`);
  }
  const v3Json = await v3Res.json();
  const v3Rows = Array.isArray(v3Json?.reciters) ? v3Json.reciters : [];
  return v3Rows
    .map((r: any, idx: number): Mp3QuranReciterAdapterItem | null => {
      const name = String(r?.name || '').trim();
      if (!name) return null;
      const moshaf: Mp3QuranReciterMoshaf[] = (Array.isArray(r?.moshaf) ? r.moshaf : [])
        .map((m: any, mIdx: number): Mp3QuranReciterMoshaf | null => {
          const server = ensureTrailingSlash(normalizeHttpsUrl(m?.server));
          if (!server) return null;
          return {
            id: Number(m?.id) || mIdx + 1,
            name: String(m?.name || 'Murattal'),
            server,
            surah_total: Number(m?.surah_total || 114),
            surah_list: String(m?.surah_list || ''),
          };
        })
        .filter((x: Mp3QuranReciterMoshaf | null): x is Mp3QuranReciterMoshaf => x !== null);
      if (moshaf.length === 0) return null;
      return {
        id: Number(r?.id) || idx + 1,
        name,
        moshaf,
      };
    })
    .filter((x: Mp3QuranReciterAdapterItem | null): x is Mp3QuranReciterAdapterItem => x !== null);
}

// ============================================================
// PUBLIC SURAH / JUZ / EDITION APIs
// (Backward-compatible signatures + Hybrid layered fetching)
// ============================================================

let surahCache: Surah[] | null = null;

export const fetchAllSurahs = async (): Promise<Surah[]> => {
  if (surahCache) return surahCache;
  const data = await fetchAlquranData('/surah');
  surahCache = data;
  return data;
};

export const fetchSurahWithTranslation = async (
  surahNumber: number,
  lang: string = 'id.indonesian'
): Promise<any> => {
  const editions = ['quran-uthmani', lang, 'en.transliteration'];

  // Kick off QuranEnc official translation + optional Quran Foundation Uthmani text in parallel
  const quranEncPromise = resolveQuranEncTranslationForSurah(surahNumber, lang);
  const qfArabicPromise = fetchQuranFoundationData<{
    verses?: Array<{ verse_key: string; verse_number: number; text_uthmani?: string }>;
  }>(`/verses/by_chapter/${surahNumber}`, {
    fields: 'text_uthmani',
    per_page: 300,
  });

  let baseEditions: any[] | null = null;

  // Prefer single batched request (`/surah/:n/editions/...`) to avoid bursting upstream rate limits
  try {
    const batched = await fetchAlquranData(`/surah/${surahNumber}/editions/${editions.join(',')}`);
    if (Array.isArray(batched) && batched.length === editions.length && batched[0]?.ayahs) {
      baseEditions = batched;
    }
  } catch {
    // Fall back to individual edition requests or English translation fallback
  }

  if (!baseEditions) {
    try {
      baseEditions = await Promise.all(
        editions.map((edition) => fetchAlquranData(`/surah/${surahNumber}/${edition}`))
      );
    } catch (err) {
      if (lang !== 'en.sahih') {
        const fallbackEditions = ['quran-uthmani', 'en.sahih', 'en.transliteration'];
        const batchedFallback = await fetchAlquranData(
          `/surah/${surahNumber}/editions/${fallbackEditions.join(',')}`
        );
        if (
          Array.isArray(batchedFallback) &&
          batchedFallback.length === fallbackEditions.length &&
          batchedFallback[0]?.ayahs
        ) {
          baseEditions = batchedFallback;
        }
      }
      if (!baseEditions) throw err;
    }
  }

  const [quranEncResult, qfArabicResult] = await Promise.all([quranEncPromise, qfArabicPromise]);

  // Clone top-level array/objects so we don't mutate cached AlQuran.cloud payloads
  const arabicEditionObj = {
    ...baseEditions[0],
    ayahs: [...(baseEditions[0]?.ayahs || [])],
  };
  const translationEditionObj = {
    ...baseEditions[1],
    ayahs: [...(baseEditions[1]?.ayahs || [])],
  };
  const transliterationEditionObj = baseEditions[2];

  let arabicSource: QuranActiveSourceMeta['arabicSource'] = 'AlQuran.cloud (Uthmani)';
  let translationSource: string =
    translationEditionObj?.englishName || translationEditionObj?.name || `AlQuran.cloud (${lang})`;

  // Upgrade Arabic text to Quran Foundation Uthmani if proxy returned complete verses
  if (
    qfArabicResult?.verses &&
    qfArabicResult.verses.length === arabicEditionObj.ayahs.length
  ) {
    const qfByNum = new Map<number, string>();
    for (const v of qfArabicResult.verses) {
      if (v.text_uthmani && Number.isFinite(v.verse_number)) {
        qfByNum.set(v.verse_number, v.text_uthmani);
      }
    }
    if (qfByNum.size === arabicEditionObj.ayahs.length) {
      arabicEditionObj.ayahs = arabicEditionObj.ayahs.map((ayah: any) => ({
        ...ayah,
        text: qfByNum.get(ayah.numberInSurah) || ayah.text,
      }));
      arabicSource = 'Quran Foundation';
    }
  }

  // Prioritize QuranEnc.com official Arabic text (arabic_text) & official translation when complete
  if (quranEncResult && quranEncResult.items.length >= arabicEditionObj.ayahs.length) {
    const encTransByAya = new Map<number, string>();
    const encArabicByAya = new Map<number, string>();
    for (const item of quranEncResult.items) {
      if (item.translation) {
        encTransByAya.set(item.aya, item.translation);
      }
      if (item.arabicText && item.arabicText.trim()) {
        encArabicByAya.set(item.aya, stripLeadingBismillah(item.arabicText.trim(), surahNumber, item.aya));
      }
    }
    const coveredTransCount = arabicEditionObj.ayahs.filter((a: any) =>
      encTransByAya.has(a.numberInSurah)
    ).length;
    if (coveredTransCount === arabicEditionObj.ayahs.length) {
      translationEditionObj.ayahs = translationEditionObj.ayahs.map((ayah: any, idx: number) => {
        const ayahNum = ayah?.numberInSurah ?? arabicEditionObj.ayahs[idx]?.numberInSurah;
        return {
          ...ayah,
          text: encTransByAya.get(ayahNum) || ayah.text,
        };
      });
      translationSource = quranEncResult.label;
    }

    const coveredArabicCount = arabicEditionObj.ayahs.filter((a: any) =>
      encArabicByAya.has(a.numberInSurah)
    ).length;
    if (coveredArabicCount === arabicEditionObj.ayahs.length) {
      arabicEditionObj.ayahs = arabicEditionObj.ayahs.map((ayah: any) => ({
        ...ayah,
        text: encArabicByAya.get(ayah.numberInSurah) || ayah.text,
      }));
      arabicSource = 'QuranEnc.com (Uthmani)';
    }
  }

  const result = [arabicEditionObj, translationEditionObj, transliterationEditionObj] as any[];
  // Attach lightweight non-breaking source metadata for UI attribution badges
  (result as any)._sourceMeta = {
    arabicSource,
    translationSource,
    audioSource: 'MP3Quran.net v4',
  } satisfies QuranActiveSourceMeta;

  return result;
};

export const fetchTafsir = async (
  surahNumber: number,
  tafsirEdition: string = 'id.jalalayn'
): Promise<any> => {
  return fetchAlquranData(`/surah/${surahNumber}/${tafsirEdition}`);
};

export interface TafsirEncEntry {
  id: string;
  fromAyah: number;
  toAyah: number;
  type?: string;
  arabicText?: string;
  text: string;
  footnotes?: string;
}

export interface TafsirEncResponse {
  edition: string;
  endpointType: 'tafsir' | 'translation';
  surahNumber: number;
  entries: TafsirEncEntry[];
}

const tafsirEncMemoryCache = new Map<string, TafsirEncResponse>();
const TAFSIR_ENC_CACHE_PREFIX = 'iqro_tafsir_enc_v1:';

export const fetchTafsirEnc = async (
  editionKey: string,
  surahNumber: number
): Promise<TafsirEncResponse> => {
  const safeKey = encodeURIComponent(editionKey);
  const safeSurah = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  const cacheKey = `${editionKey}:${safeSurah}`;

  const mem = tafsirEncMemoryCache.get(cacheKey);
  if (mem) return mem;

  const cached = readGenericLocalCache<TafsirEncResponse>(TAFSIR_ENC_CACHE_PREFIX, cacheKey);
  if (cached) {
    tafsirEncMemoryCache.set(cacheKey, cached);
    return cached;
  }

  const response = await fetchWithRetry(
    `/api/tafsir-enc/${safeKey}/${safeSurah}`,
    {},
    1,
    16000
  );
  const data = (await handleResponse(response)) as TafsirEncResponse;
  tafsirEncMemoryCache.set(cacheKey, data);
  writeGenericLocalCache(TAFSIR_ENC_CACHE_PREFIX, cacheKey, data, 320_000);
  return data;
};

export const fetchTranslationEditions = async (): Promise<any[]> => {
  return fetchAlquranData('/edition/type/translation');
};

export const fetchJuz = async (juzNumber: number, lang: string = 'id.indonesian') => {
  const editions = ['quran-uthmani', lang, 'en.transliteration'];
  const fetched = await Promise.all(
    editions.map((edition) => fetchAlquranData(`/juz/${juzNumber}/${edition}`))
  );

  // Enrich Juz translations from QuranEnc per unique surah in the Juz when available
  const quranEncKeys = getQuranEncKeysForEdition(lang);
  if (quranEncKeys.length > 0 && fetched[0]?.ayahs && fetched[1]?.ayahs) {
    const surahNums = Array.from(
      new Set(
        (fetched[0].ayahs as any[])
          .map((a) => Number(a?.surah?.number))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
      )
    );
    const encMaps = new Map<number, Map<number, string>>();
    const encArabicMaps = new Map<number, Map<number, string>>();
    let usedLabel = '';
    await Promise.all(
      surahNums.map(async (sNum) => {
        const res = await resolveQuranEncTranslationForSurah(sNum, lang);
        if (res && res.items.length > 0) {
          const m = new Map<number, string>();
          const arMap = new Map<number, string>();
          res.items.forEach((it) => {
            if (it.translation) m.set(it.aya, it.translation);
            if (it.arabicText && it.arabicText.trim()) {
              arMap.set(it.aya, stripLeadingBismillah(it.arabicText.trim(), sNum, it.aya));
            }
          });
          encMaps.set(sNum, m);
          if (arMap.size > 0) encArabicMaps.set(sNum, arMap);
          usedLabel = res.label;
        }
      })
    );
    if (encMaps.size > 0) {
      const updatedArabicAyahs = (fetched[0].ayahs as any[]).map((ayah: any) => {
        const sNum = Number(ayah?.surah?.number);
        const aNum = Number(ayah?.numberInSurah);
        const encAr = encArabicMaps.get(sNum)?.get(aNum);
        return encAr ? { ...ayah, text: encAr } : ayah;
      });
      const updatedTranslationAyahs = (fetched[1].ayahs as any[]).map((ayah: any, idx: number) => {
        const arAyah = fetched[0].ayahs[idx];
        const sNum = Number(arAyah?.surah?.number ?? ayah?.surah?.number);
        const aNum = Number(arAyah?.numberInSurah ?? ayah?.numberInSurah);
        const encText = encMaps.get(sNum)?.get(aNum);
        return encText ? { ...ayah, text: encText } : ayah;
      });
      const result = [
        { ...fetched[0], ayahs: updatedArabicAyahs },
        { ...fetched[1], ayahs: updatedTranslationAyahs },
        fetched[2],
      ] as any[];
      (result as any)._sourceMeta = {
        arabicSource: encArabicMaps.size > 0 ? 'QuranEnc.com (Uthmani)' : 'AlQuran.cloud (Uthmani)',
        translationSource: usedLabel || `AlQuran.cloud (${lang})`,
        audioSource: 'MP3Quran.net v4',
      } satisfies QuranActiveSourceMeta;
      return result;
    }
  }

  return fetched;
};

export const searchQuran = async (keyword: string, surah: number | 'all', language: string) => {
  return fetchAlquranData(`/search/${encodeURIComponent(keyword)}/${surah}/${language}`);
};

export const fetchDailyAyah = async () => {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const ayahNumber = (dayOfYear % 6236) + 1;
  return fetchAlquranData(`/ayah/${ayahNumber}/editions/quran-uthmani,id.indonesian`);
};

export interface RandomAyahResult {
  number: number;
  numberInSurah: number;
  arabic: string;
  audio?: string;
  translationId: string;
  translationEn: string;
  translationLocalized?: string;
  translationEdition?: string;
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  surahEnglishTranslation: string;
}

export const fetchRandomAyah = async (
  specificAyahNumber?: number,
  translationEdition?: string
): Promise<RandomAyahResult> => {
  const ayahNumber = specificAyahNumber ?? Math.floor(Math.random() * 6236) + 1;
  const editionsList = ['quran-uthmani', 'id.indonesian', 'en.sahih', 'ar.alafasy'];
  if (
    translationEdition &&
    translationEdition !== 'id.indonesian' &&
    translationEdition !== 'en.sahih'
  ) {
    editionsList.push(translationEdition);
  }

  // If this is a curated reflection ayah, fetch QuranEnc arabic_text & official translations in parallel
  const mappedCoord = CURATED_REFLECTION_SURAH_AYAH_MAP[ayahNumber];
  const localizedEncKey = translationEdition
    ? getQuranEncKeysForEdition(translationEdition)[0]
    : undefined;

  const [editions, encId, encEn, encLocalized] = await Promise.all([
    fetchAlquranData(`/ayah/${ayahNumber}/editions/${editionsList.join(',')}`),
    mappedCoord
      ? fetchQuranEncTranslationAyah('indonesian_affairs', mappedCoord.surah, mappedCoord.ayah)
      : Promise.resolve(null),
    mappedCoord
      ? fetchQuranEncTranslationAyah('english_saheeh', mappedCoord.surah, mappedCoord.ayah)
      : Promise.resolve(null),
    mappedCoord && localizedEncKey && localizedEncKey !== 'indonesian_affairs' && localizedEncKey !== 'english_saheeh'
      ? fetchQuranEncTranslationAyah(localizedEncKey, mappedCoord.surah, mappedCoord.ayah)
      : Promise.resolve(null),
  ]);

  const arabicEd = editions?.[0];
  const idEd = editions?.[1];
  const enEd = editions?.[2];
  const audioEd = editions?.[3];
  const localizedEd = editionsList.length > 4 ? editions?.[4] : undefined;

  if (!arabicEd || !arabicEd.text) {
    throw new Error('Failed to parse random ayah response.');
  }

  const surahNum = arabicEd.surah?.number || mappedCoord?.surah || 1;
  const ayahInSurah = arabicEd.numberInSurah || mappedCoord?.ayah || 1;
  const rawQuranEncArabic = encId?.arabicText || encEn?.arabicText || encLocalized?.arabicText;
  const preferredArabic = rawQuranEncArabic
    ? stripLeadingBismillah(rawQuranEncArabic.trim(), surahNum, ayahInSurah)
    : arabicEd.text;

  return {
    number: arabicEd.number,
    numberInSurah: ayahInSurah,
    arabic: preferredArabic,
    audio:
      audioEd?.audio ||
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${arabicEd.number}.mp3`,
    translationId: encId?.translation || idEd?.text || enEd?.text || '',
    translationEn: encEn?.translation || enEd?.text || idEd?.text || '',
    translationLocalized: encLocalized?.translation || localizedEd?.text,
    translationEdition,
    surahNumber: surahNum,
    surahName: arabicEd.surah?.name || '',
    surahEnglishName: arabicEd.surah?.englishName || '',
    surahEnglishTranslation: arabicEd.surah?.englishNameTranslation || '',
  };
};

export const fetchSurah = async (
  surahNumber: number,
  translationEdition: string = 'en.sahih'
): Promise<SurahDetail> => {
  const editionsToFetch = [
    'quran-uthmani',
    translationEdition,
    'en.transliteration',
    'ar.alafasy',
  ];

  let fetchedEditions: any[] | null = null;
  try {
    const batched = await fetchAlquranData(
      `/surah/${surahNumber}/editions/${editionsToFetch.join(',')}`
    );
    if (Array.isArray(batched) && batched.length === editionsToFetch.length) {
      fetchedEditions = batched;
    }
  } catch {
    // Fall back to individual edition calls below
  }

  if (!fetchedEditions) {
    fetchedEditions = await Promise.all(
      editionsToFetch.map((editionIdentifier) =>
        fetchAlquranData(`/surah/${surahNumber}/${editionIdentifier}`)
      )
    );
  }

  const surahInfo = fetchedEditions[0];
  if (fetchedEditions.some((edition) => !edition || !edition.ayahs)) {
    throw new Error('Failed to fetch one or more required editions for the surah.');
  }

  const quranEncResult = await resolveQuranEncTranslationForSurah(surahNumber, translationEdition);
  const encByAya = new Map<number, string>();
  const encArabicByAya = new Map<number, string>();
  if (quranEncResult) {
    for (const item of quranEncResult.items) {
      if (item.translation) encByAya.set(item.aya, item.translation);
      if (item.arabicText && item.arabicText.trim()) {
        encArabicByAya.set(item.aya, stripLeadingBismillah(item.arabicText.trim(), surahNumber, item.aya));
      }
    }
  }

  const combineAyahData = (editionsData: any[]): Ayah[] => {
    const textEdition = editionsData[0].ayahs;
    const translationEditionData = editionsData[1].ayahs;
    const transliterationEdition = editionsData[2].ayahs;
    const audioEdition = editionsData[3].ayahs;

    return textEdition.map((textAyah: any, index: number): Ayah => {
      return {
        number: textAyah.number,
        text: encArabicByAya.get(textAyah.numberInSurah) || textAyah.text,
        translation:
          encByAya.get(textAyah.numberInSurah) ||
          translationEditionData[index]?.text ||
          '',
        textLatin: transliterationEdition[index]?.text || '',
        audio:
          audioEdition[index]?.audio ||
          `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${textAyah.number}.mp3`,
        numberInSurah: textAyah.numberInSurah,
        juz: textAyah.juz,
        manzil: textAyah.manzil,
        page: textAyah.page,
        ruku: textAyah.ruku,
        hizbQuarter: textAyah.hizbQuarter,
        sajda: typeof textAyah.sajda === 'boolean' ? textAyah.sajda : false,
      };
    });
  };

  return {
    number: surahInfo.number,
    name: surahInfo.name,
    englishName: surahInfo.englishName,
    englishNameTranslation: surahInfo.englishNameTranslation,
    numberOfAyahs: surahInfo.numberOfAyahs,
    revelationType: surahInfo.revelationType,
    ayahs: combineAyahData(fetchedEditions),
  };
};

// ============================================================
// MUSHAF PAGE APIs (QF Proxy -> AlQuran.cloud HTTPS + QuranEnc)
// ============================================================

export interface QuranPageAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | { id: number; recommended: boolean; obligatory: boolean };
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: 'Meccan' | 'Medinan';
    numberOfAyahs: number;
  };
}

export interface QuranPageResponse {
  number: number;
  ayahs: QuranPageAyah[];
  surahs: Record<
    string,
    {
      number: number;
      name: string;
      englishName: string;
      englishNameTranslation: string;
      revelationType: 'Meccan' | 'Medinan';
      numberOfAyahs: number;
    }
  >;
  edition?: {
    identifier: string;
    language: string;
    name: string;
    englishName: string;
    format: string;
    type: string;
  };
  _sourceLabel?: string;
}

export const fetchQuranPage = async (
  pageNumber: number,
  edition: string = 'quran-uthmani',
  offset?: number,
  limit?: number
): Promise<QuranPageResponse> => {
  const safePage = Math.max(1, Math.min(604, Math.floor(pageNumber)));
  const editionSegment = edition ? `/${encodeURIComponent(edition)}` : '';
  const params: string[] = [];
  if (typeof offset === 'number' && Number.isInteger(offset) && offset >= 0) {
    params.push(`offset=${offset}`);
  }
  if (typeof limit === 'number' && Number.isInteger(limit) && limit > 0) {
    params.push(`limit=${limit}`);
  }
  const queryStr = params.length > 0 ? `?${params.join('&')}` : '';
  const apiPath = `/page/${safePage}${editionSegment}${queryStr}`;

  const pageData = (await fetchAlquranData(apiPath)) as QuranPageResponse;

  // Clone safely before optional layered enrichment
  const result: QuranPageResponse = {
    ...pageData,
    ayahs: Array.isArray(pageData?.ayahs) ? [...pageData.ayahs] : [],
  };

  // Layer 1 (optional): Enrich Uthmani Arabic text via server-side Quran Foundation proxy when configured
  if (edition === 'quran-uthmani' && params.length === 0 && result.ayahs.length > 0) {
    const qfPage = await fetchQuranFoundationData<{
      verses?: Array<{ verse_key: string; text_uthmani?: string }>;
    }>(`/verses/by_page/${safePage}`, {
      fields: 'text_uthmani',
      per_page: 100,
    });
    if (qfPage?.verses && qfPage.verses.length > 0) {
      const qfMap = new Map<string, string>();
      for (const v of qfPage.verses) {
        if (v.verse_key && v.text_uthmani) {
          qfMap.set(v.verse_key, v.text_uthmani);
        }
      }
      if (qfMap.size > 0) {
        result.ayahs = result.ayahs.map((ayah) => ({
          ...ayah,
          text: qfMap.get(`${ayah.surah.number}:${ayah.numberInSurah}`) || ayah.text,
        }));
        result._sourceLabel = 'Quran Foundation';
        return result;
      }
    }
    result._sourceLabel = 'AlQuran.cloud (Uthmani)';
    return result;
  }

  // Layer 2 (Translation pages): Prioritize QuranEnc official translation when available
  const quranEncKeys = getQuranEncKeysForEdition(edition);
  if (quranEncKeys.length > 0 && params.length === 0 && result.ayahs.length > 0) {
    const uniqueSurahs = Array.from(new Set(result.ayahs.map((a) => a.surah.number)));
    const encSurahMaps = new Map<number, Map<number, string>>();
    let activeLabel = '';
    await Promise.all(
      uniqueSurahs.map(async (sNum) => {
        const enc = await resolveQuranEncTranslationForSurah(sNum, edition);
        if (enc && enc.items.length > 0) {
          const map = new Map<number, string>();
          enc.items.forEach((it) => {
            if (it.translation) map.set(it.aya, it.translation);
          });
          encSurahMaps.set(sNum, map);
          activeLabel = enc.label;
        }
      })
    );
    if (encSurahMaps.size > 0) {
      result.ayahs = result.ayahs.map((ayah) => {
        const encText = encSurahMaps.get(ayah.surah.number)?.get(ayah.numberInSurah);
        return encText ? { ...ayah, text: encText } : ayah;
      });
      result._sourceLabel = activeLabel;
      return result;
    }
  }

  result._sourceLabel = result.edition?.englishName || edition;
  return result;
};

export interface QuranComChapterInfo {
  id: number;
  chapterId: number;
  languageName: string;
  shortText: string;
  source: string;
  text: string;
}

const chapterInfoCache = new Map<string, QuranComChapterInfo | null>();

export const fetchQuranComChapterInfo = async (
  chapterId: number,
  langCode: string = 'id'
): Promise<QuranComChapterInfo | null> => {
  const safeId = Math.max(1, Math.min(114, Math.floor(chapterId)));
  const baseLang = (langCode || 'id').toLowerCase().split(/[-_]/)[0];
  const apiLang = baseLang === 'ms' ? 'id' : baseLang === 'ar' ? 'ar' : baseLang === 'en' ? 'en' : baseLang === 'bn' ? 'bn' : 'id';
  const cacheKey = `${safeId}:${apiLang}`;
  if (chapterInfoCache.has(cacheKey)) {
    return chapterInfoCache.get(cacheKey) || null;
  }

  try {
    // Prefer server-side Quran Foundation proxy when configured, otherwise public Quran.com v4
    const qfJson = await fetchQuranFoundationData<any>(`/chapters/${safeId}/info`, {
      language: apiLang,
    });
    const json =
      qfJson ??
      (await fetchWithTimeout(
        `https://api.quran.com/api/v4/chapters/${safeId}/info?language=${encodeURIComponent(apiLang)}`,
        { headers: { Accept: 'application/json' } },
        8000
      ).then((r) => (r.ok ? r.json() : null)));

    const info = json?.chapter_info;
    if (!info) {
      chapterInfoCache.set(cacheKey, null);
      return null;
    }
    const parsed: QuranComChapterInfo = {
      id: info.id,
      chapterId: info.chapter_id || safeId,
      languageName: info.language_name || apiLang,
      shortText: info.short_text || '',
      source: info.source || 'Quran.com',
      text: info.text || '',
    };
    chapterInfoCache.set(cacheKey, parsed);
    return parsed;
  } catch {
    chapterInfoCache.set(cacheKey, null);
    return null;
  }
};

export interface QuranComWordItem {
  id: number;
  position: number;
  textUthmani: string;
  transliteration: string;
  translation: string;
  charTypeName: string;
}

const wbwCache = new Map<string, Record<string, QuranComWordItem[]>>();

export const fetchQuranComWordByWord = async (
  surahNumber: number,
  langCode: string = 'id'
): Promise<Record<string, QuranComWordItem[]>> => {
  const safeId = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  const baseLang = (langCode || 'id').toLowerCase().split(/[-_]/)[0];
  const apiLang = ['id', 'en', 'ur', 'bn', 'tr', 'fa', 'hi', 'ta', 'de', 'fr', 'ru', 'ml'].includes(baseLang)
    ? baseLang
    : baseLang === 'ms'
    ? 'id'
    : 'en';
  const cacheKey = `${safeId}:${apiLang}`;
  const cached = wbwCache.get(cacheKey);
  if (cached) return cached;

  try {
    const qfJson = await fetchQuranFoundationData<any>(`/verses/by_chapter/${safeId}`, {
      language: apiLang,
      words: true,
      word_fields: 'text_uthmani,transliteration,translation',
      per_page: 300,
    });
    const json =
      qfJson ??
      (await fetchWithTimeout(
        `https://api.quran.com/api/v4/verses/by_chapter/${safeId}?language=${encodeURIComponent(apiLang)}&words=true&word_fields=text_uthmani,transliteration,translation&per_page=300`,
        { headers: { Accept: 'application/json' } },
        10000
      ).then((r) => (r.ok ? r.json() : null)));

    if (!json) return {};
    const map: Record<string, QuranComWordItem[]> = {};
    const verses = Array.isArray(json?.verses) ? json.verses : [];
    for (const v of verses) {
      const key = String(v?.verse_key || '');
      if (!key) continue;
      const words: QuranComWordItem[] = (Array.isArray(v?.words) ? v.words : [])
        .filter((w: any) => w?.char_type_name === 'word')
        .map((w: any) => ({
          id: w.id,
          position: w.position,
          textUthmani: w.text_uthmani || w.text || '',
          transliteration: w.transliteration?.text || '',
          translation: w.translation?.text || '',
          charTypeName: w.char_type_name || 'word',
        }));
      map[key] = words;
    }
    wbwCache.set(cacheKey, map);
    return map;
  } catch {
    return {};
  }
};

export const fetchQuranComTafsirByAyah = async (
  ayahKey: string,
  tafsirId: number = 169
): Promise<{ text: string; resourceName: string } | null> => {
  try {
    const qfJson = await fetchQuranFoundationData<any>(
      `/tafsirs/${tafsirId}/by_ayah/${encodeURIComponent(ayahKey)}`
    );
    const json =
      qfJson ??
      (await fetchWithTimeout(
        `https://api.quran.com/api/v4/tafsirs/${tafsirId}/by_ayah/${encodeURIComponent(ayahKey)}`,
        { headers: { Accept: 'application/json' } },
        9000
      ).then((r) => (r.ok ? r.json() : null)));

    const t = json?.tafsir;
    if (!t || !t.text) return null;
    return {
      text: String(t.text),
      resourceName: String(t.resource_name || 'Quran.com Tafsir'),
    };
  } catch {
    return null;
  }
};

export const fetchAyahSingleEditions = async (
  surahNumber: number,
  ayahInSurah: number,
  translationEdition: string = 'id.indonesian'
): Promise<{ arabic: string; translation: string; transliteration: string; globalAyahNumber: number } | null> => {
  try {
    const ref = `${surahNumber}:${ayahInSurah}`;
    const quranEncKeys = getQuranEncKeysForEdition(translationEdition);
    const [editions, encAyah] = await Promise.all([
      fetchAlquranData(`/ayah/${ref}/editions/quran-uthmani,${translationEdition},en.transliteration`),
      quranEncKeys.length > 0
        ? fetchQuranEncTranslationAyah(quranEncKeys[0], surahNumber, ayahInSurah)
        : Promise.resolve(null),
    ]);
    if (Array.isArray(editions) && editions.length >= 2) {
      const preferredArabic =
        encAyah?.arabicText && encAyah.arabicText.trim()
          ? stripLeadingBismillah(encAyah.arabicText.trim(), surahNumber, ayahInSurah)
          : editions[0]?.text || '';
      return {
        arabic: preferredArabic,
        translation: encAyah?.translation || editions[1]?.text || '',
        transliteration: editions[2]?.text || '',
        globalAyahNumber: editions[0]?.number || 1,
      };
    }
    return null;
  } catch {
    return null;
  }
};

let csvIndexPromise: Promise<Map<string, string>> | null = null;

/**
 * Lazy-loads the attached Uthmani Quran CSV (/assets/aistudio/Quran_text_b8a49f90.csv)
 * as an offline Arabic fallback index keyed by `${surah}:${ayah}`.
 */
export const loadLocalUthmaniCsvFallback = async (): Promise<Map<string, string>> => {
  if (csvIndexPromise) return csvIndexPromise;
  csvIndexPromise = (async () => {
    const map = new Map<string, string>();
    try {
      const res = await fetch('/assets/aistudio/Quran_text_b8a49f90.csv');
      if (!res.ok) return map;
      const csvText = await res.text();
      const lines = csvText.split(/\r?\n/);
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        // Format: "id","sura","aya","uthmani"
        const match = /^"?(\d+)"?,"?(\d+)"?,"?(\d+)"?,"(.*)"$/.exec(line);
        if (match) {
          map.set(`${match[2]}:${match[3]}`, match[4]);
        }
      }
    } catch {
      // Ignore if asset unavailable
    }
    return map;
  })();
  return csvIndexPromise;
};
