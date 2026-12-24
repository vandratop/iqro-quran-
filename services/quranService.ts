import { Surah, Ayah, SurahDetail } from '../types';

const PROXY_BASE_URL = '/api/alquran';
const DIRECT_BASE_URL = 'https://api.alquran.cloud/v1';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const inMemoryDataCache = new Map<string, any>();
const LOCAL_CACHE_PREFIX = 'iqro_alquran_v1:';
const LOCAL_CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function readLocalCache(path: string): any | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_CACHE_PREFIX}${path}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
      return parsed.data ?? null;
    }
    localStorage.removeItem(`${LOCAL_CACHE_PREFIX}${path}`);
  } catch {
    // Ignore storage quota / parse errors
  }
  return null;
}

function writeLocalCache(path: string, data: any): void {
  try {
    if (!data) return;
    const serialized = JSON.stringify({
      expiresAt: Date.now() + LOCAL_CACHE_TTL_MS,
      data,
    });
    // Avoid bloating localStorage with oversized multi-hundred-KB surahs
    if (serialized.length > 260_000) return;
    localStorage.setItem(`${LOCAL_CACHE_PREFIX}${path}`, serialized);
  } catch {
    // Ignore storage quota errors (private browsing / full storage)
  }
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
    if (!response.ok && retries > 0 && response.status !== 404 && response.status !== 400) {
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

/**
 * Fetches an AlQuran Cloud v1 endpoint path cleanly:
 * 1) Checks in-memory and localStorage caches
 * 2) Tries same-origin `/api/alquran/...` backend proxy (eliminates CORS, iframe, SW, and burst rate-limit errors)
 * 3) Falls back to direct `https://api.alquran.cloud/v1/...` if the proxy is unreachable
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

  // Prefer single batched request (`/surah/:n/editions/...`) to avoid bursting upstream rate limits
  try {
    const batched = await fetchAlquranData(`/surah/${surahNumber}/editions/${editions.join(',')}`);
    if (Array.isArray(batched) && batched.length === editions.length && batched[0]?.ayahs) {
      return batched;
    }
  } catch {
    // Fall back to individual edition requests or English translation fallback
  }

  try {
    return await Promise.all(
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
        return batchedFallback;
      }
    }
    throw err;
  }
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

  try {
    const raw = localStorage.getItem(`${TAFSIR_ENC_CACHE_PREFIX}${cacheKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now() && parsed.data) {
        tafsirEncMemoryCache.set(cacheKey, parsed.data as TafsirEncResponse);
        return parsed.data as TafsirEncResponse;
      }
      localStorage.removeItem(`${TAFSIR_ENC_CACHE_PREFIX}${cacheKey}`);
    }
  } catch {
    // Ignore storage quota or parse errors
  }

  const response = await fetchWithRetry(
    `/api/tafsir-enc/${safeKey}/${safeSurah}`,
    {},
    1,
    16000
  );
  const data = (await handleResponse(response)) as TafsirEncResponse;
  tafsirEncMemoryCache.set(cacheKey, data);

  try {
    const serialized = JSON.stringify({
      expiresAt: Date.now() + LOCAL_CACHE_TTL_MS,
      data,
    });
    if (serialized.length <= 320_000) {
      localStorage.setItem(`${TAFSIR_ENC_CACHE_PREFIX}${cacheKey}`, serialized);
    }
  } catch {
    // Ignore storage quota errors
  }

  return data;
};

export const fetchTranslationEditions = async (): Promise<any[]> => {
  return fetchAlquranData('/edition/type/translation');
};

export const fetchJuz = async (juzNumber: number, lang: string = 'id.indonesian') => {
  const editions = ['quran-uthmani', lang, 'en.transliteration'];
  return Promise.all(editions.map((edition) => fetchAlquranData(`/juz/${juzNumber}/${edition}`)));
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
  const editions = await fetchAlquranData(`/ayah/${ayahNumber}/editions/${editionsList.join(',')}`);
  const arabicEd = editions?.[0];
  const idEd = editions?.[1];
  const enEd = editions?.[2];
  const audioEd = editions?.[3];
  const localizedEd = editionsList.length > 4 ? editions?.[4] : undefined;

  if (!arabicEd || !arabicEd.text) {
    throw new Error('Failed to parse random ayah response.');
  }

  return {
    number: arabicEd.number,
    numberInSurah: arabicEd.numberInSurah,
    arabic: arabicEd.text,
    audio:
      audioEd?.audio ||
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${arabicEd.number}.mp3`,
    translationId: idEd?.text || enEd?.text || '',
    translationEn: enEd?.text || idEd?.text || '',
    translationLocalized: localizedEd?.text,
    translationEdition,
    surahNumber: arabicEd.surah?.number || 1,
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

  const combineAyahData = (editionsData: any[]): Ayah[] => {
    const textEdition = editionsData[0].ayahs;
    const translationEditionData = editionsData[1].ayahs;
    const transliterationEdition = editionsData[2].ayahs;
    const audioEdition = editionsData[3].ayahs;

    return textEdition.map((textAyah: any, index: number): Ayah => {
      return {
        number: textAyah.number,
        text: textAyah.text,
        translation: translationEditionData[index]?.text || '',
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
// MUSHAF PAGE APIs (alquran.cloud /v1/page/:page/:edition)
// + Quran.com public v4 supplementary APIs (info, tafsir, words)
// + Local CSV Uthmani fallback (/assets/aistudio/Quran_text_b8a49f90.csv)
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
  return fetchAlquranData(apiPath) as Promise<QuranPageResponse>;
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
  const apiLang = langCode === 'ms' ? 'id' : langCode === 'ar' ? 'ar' : langCode === 'en' ? 'en' : 'id';
  const cacheKey = `${safeId}:${apiLang}`;
  if (chapterInfoCache.has(cacheKey)) {
    return chapterInfoCache.get(cacheKey) || null;
  }

  try {
    const res = await fetchWithTimeout(
      `https://api.quran.com/api/v4/chapters/${safeId}/info?language=${encodeURIComponent(apiLang)}`,
      { headers: { Accept: 'application/json' } },
      8000
    );
    if (!res.ok) {
      chapterInfoCache.set(cacheKey, null);
      return null;
    }
    const json = await res.json();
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
  const apiLang = ['id', 'en', 'ur', 'bn', 'tr', 'fa', 'hi', 'ta', 'de', 'fr', 'ru', 'ml'].includes(langCode)
    ? langCode
    : langCode === 'ms'
    ? 'id'
    : 'en';
  const cacheKey = `${safeId}:${apiLang}`;
  const cached = wbwCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetchWithTimeout(
      `https://api.quran.com/api/v4/verses/by_chapter/${safeId}?language=${encodeURIComponent(apiLang)}&words=true&word_fields=text_uthmani,transliteration,translation&per_page=300`,
      { headers: { Accept: 'application/json' } },
      10000
    );
    if (!res.ok) return {};
    const json = await res.json();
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
    const res = await fetchWithTimeout(
      `https://api.quran.com/api/v4/tafsirs/${tafsirId}/by_ayah/${encodeURIComponent(ayahKey)}`,
      { headers: { Accept: 'application/json' } },
      9000
    );
    if (!res.ok) return null;
    const json = await res.json();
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
    const editions = await fetchAlquranData(
      `/ayah/${ref}/editions/quran-uthmani,${translationEdition},en.transliteration`
    );
    if (Array.isArray(editions) && editions.length >= 2) {
      return {
        arabic: editions[0]?.text || '',
        translation: editions[1]?.text || '',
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

