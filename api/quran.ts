import type { IncomingMessage, ServerResponse } from 'node:http';

const ALQURAN_ALLOWED_PATH =
  /^\/(surah(\/\d{1,3}(\/(editions\/[a-zA-Z0-9.,_-]+|[a-zA-Z0-9._-]+))?)?|juz\/\d{1,2}\/[a-zA-Z0-9._-]+|page\/\d{1,3}(\/(editions\/[a-zA-Z0-9.,_-]+|[a-zA-Z0-9._-]+))?|ayah\/\d{1,4}(\/(editions\/[a-zA-Z0-9.,_-]+|[a-zA-Z0-9._-]+))?|edition(\/type\/[a-zA-Z0-9._-]+)?|search\/[^/]+\/(all|\d{1,3})\/[a-zA-Z0-9._-]+)$/;

const alquranCache = new Map<string, { payload: unknown; expiresAt: number }>();
const ALQURAN_CACHE_TTL_MS = 1000 * 60 * 60 * 12;
const ALQURAN_CACHE_MAX_ENTRIES = 300;

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

const TAFSIR_ENC_ENDPOINTS: Record<string, 'tafsir' | 'translation'> = {
  // Tafsir Al-Saadi (8 languages)
  arabic_saadi: 'tafsir',
  urdu_saadi: 'tafsir',
  turkish_saadi: 'tafsir',
  persian_saadi: 'translation',
  indonesian_saadi: 'tafsir',
  russian_saadi: 'tafsir',
  swahili_saadi: 'tafsir',
  chinese_saadi: 'tafsir',
  // Tafsir Al-Mukhtasar (29 languages)
  arabic_mokhtasar: 'translation',
  indonesian_mokhtasar: 'translation',
  persian_mokhtasar: 'translation',
  turkish_mokhtasar: 'translation',
  bosnian_mokhtasar: 'translation',
  bengali_mokhtasar: 'translation',
  malayalam_mokhtasar: 'translation',
  assamese_mokhtasar: 'translation',
  khmer_mokhtasar: 'translation',
  spanish_mokhtasar: 'translation',
  tagalog_mokhtasar: 'translation',
  vietnamese_mokhtasar: 'translation',
  italian_mokhtasar: 'translation',
  french_mokhtasar: 'translation',
  chinese_mokhtasar: 'translation',
  japanese_mokhtasar: 'translation',
  azeri_mokhtasar: 'translation',
  fulani_mokhtasar: 'translation',
  hindi_mokhtasar: 'translation',
  kurdish_mokhtasar: 'translation',
  kyrgyz_mokhtasar: 'translation',
  pashto_mokhtasar: 'translation',
  sinhalese_mokhtasar: 'translation',
  serbian_mokhtasar: 'translation',
  tamil_mokhtasar: 'translation',
  telugu_mokhtasar: 'translation',
  thai_mokhtasar: 'translation',
  uyghur_mokhtasar: 'translation',
  uzbek_mokhtasar: 'translation',
};

const tafsirEncCache = new Map<string, { payload: unknown; expiresAt: number }>();

export interface NormalizedTafsirEntry {
  id: string;
  fromAyah: number;
  toAyah: number;
  type?: string;
  arabicText?: string;
  text: string;
  footnotes?: string | null;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const url = new URL(req.url || '/api/quran', 'http://localhost');

  // 0. Server-side Tafsir Enc proxy: /api/tafsir-enc/:key/:surah
  const encKeyParam = url.searchParams.get('encKey');
  const encSurahParam = url.searchParams.get('encSurah');
  const encMatch = /^\/api\/tafsir-enc\/([a-z_]+)\/(\d{1,3})\/?$/.exec(url.pathname);
  if (encKeyParam || encMatch) {
    const editionKey = (encKeyParam || encMatch?.[1] || '').trim().toLowerCase();
    const surahNum = Number(encSurahParam || encMatch?.[2]);
    const endpointType = TAFSIR_ENC_ENDPOINTS[editionKey];

    if (!endpointType || !Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) {
      sendJson(res, 400, { error: 'Invalid tafsir edition or surah number.' });
      return;
    }

    const cacheKey = `${editionKey}:${surahNum}`;
    const cachedEnc = tafsirEncCache.get(cacheKey);
    if (cachedEnc && cachedEnc.expiresAt > Date.now()) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      sendJson(res, 200, cachedEnc.payload);
      return;
    }

    const upstreamUrl = `https://quranenc.com/api/v1/${endpointType}/sura/${editionKey}/${surahNum}`;
    try {
      const upstreamRes = await fetch(upstreamUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(14000),
      });
      if (!upstreamRes.ok) {
        sendJson(res, upstreamRes.status >= 400 ? upstreamRes.status : 502, {
          error: `Upstream tafsir service returned status ${upstreamRes.status}.`,
        });
        return;
      }
      const rawJson = (await upstreamRes.json()) as { result?: Array<Record<string, unknown>> };
      const rows = Array.isArray(rawJson?.result) ? rawJson.result : [];
      const entries: NormalizedTafsirEntry[] = rows
        .map((row, idx): NormalizedTafsirEntry | null => {
          if (endpointType === 'tafsir') {
            const text = typeof row.text === 'string' ? row.text.trim() : '';
            if (!text) return null;
            return {
              id: String(row.id ?? `${editionKey}_${surahNum}_${idx}`),
              fromAyah: Number(row.from_aya ?? 0) || 0,
              toAyah: Number(row.to_aya ?? row.from_aya ?? 0) || 0,
              type: typeof row.type === 'string' ? row.type : undefined,
              text,
            };
          }
          const text = typeof row.translation === 'string' ? row.translation.trim() : '';
          if (!text) return null;
          const aya = Number(row.aya ?? idx + 1) || idx + 1;
          return {
            id: String(row.id ?? `${editionKey}_${surahNum}_${aya}`),
            fromAyah: aya,
            toAyah: aya,
            arabicText: typeof row.arabic_text === 'string' ? row.arabic_text : undefined,
            text,
            footnotes: typeof row.footnotes === 'string' && row.footnotes.trim() ? row.footnotes.trim() : null,
          };
        })
        .filter((item): item is NormalizedTafsirEntry => item !== null);

      const normalizedPayload = {
        data: {
          edition: editionKey,
          endpointType,
          surahNumber: surahNum,
          entries,
        },
      };

      if (tafsirEncCache.size >= ALQURAN_CACHE_MAX_ENTRIES) {
        const oldestKey = tafsirEncCache.keys().next().value;
        if (oldestKey) tafsirEncCache.delete(oldestKey);
      }
      tafsirEncCache.set(cacheKey, {
        payload: normalizedPayload,
        expiresAt: Date.now() + ALQURAN_CACHE_TTL_MS,
      });
      res.setHeader('Cache-Control', 'public, max-age=3600');
      sendJson(res, 200, normalizedPayload);
      return;
    } catch (err: any) {
      sendJson(res, 502, { error: err?.message || 'Failed to load tafsir content.' });
      return;
    }
  }

  // 1. Quran ayah audio proxy: /api/quran-audio/:ayahNum
  const audioAyahParam = url.searchParams.get('audioAyah');
  const audioMatch = /^\/api\/quran-audio\/(\d{1,4})\/?$/.exec(url.pathname);
  if (audioAyahParam || audioMatch) {
    const ayahNum = Number(audioAyahParam || audioMatch?.[1]);
    if (!Number.isInteger(ayahNum) || ayahNum < 1 || ayahNum > 6236) {
      sendJson(res, 400, { error: 'Invalid ayah number.' });
      return;
    }

    const surahNum = Number(url.searchParams.get('surah'));
    const ayahInSurah = Number(url.searchParams.get('ayah'));
    const hasValidSurahAyah =
      Number.isInteger(surahNum) &&
      surahNum >= 1 &&
      surahNum <= 114 &&
      Number.isInteger(ayahInSurah) &&
      ayahInSurah >= 1 &&
      ayahInSurah <= 286;

    const candidates: string[] = [
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayahNum}.mp3`,
    ];
    if (hasValidSurahAyah) {
      const sPad = String(surahNum).padStart(3, '0');
      const aPad = String(ayahInSurah).padStart(3, '0');
      candidates.push(`https://everyayah.com/data/Alafasy_128kbps/${sPad}${aPad}.mp3`);
    }
    candidates.push(`https://cdn.islamic.network/quran/audio/64/ar.alafasy/${ayahNum}.mp3`);

    for (const upstreamUrl of candidates) {
      try {
        const upstreamRes = await fetch(upstreamUrl, { signal: AbortSignal.timeout(8000) });
        if (!upstreamRes.ok) continue;
        const contentType = upstreamRes.headers.get('content-type') || 'audio/mpeg';
        if (!contentType.includes('audio') && !contentType.includes('octet-stream')) continue;

        const arrayBuf = await upstreamRes.arrayBuffer();
        if (arrayBuf.byteLength < 128) continue;

        const buf = Buffer.from(arrayBuf);
        const total = buf.length;
        const rangeHeader = req.headers.range;

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=86400');

        if (typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
          const match = /^bytes=(\d+)-(\d*)/.exec(rangeHeader.trim());
          if (match) {
            const start = Number(match[1]);
            const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
            if (!Number.isNaN(start) && start < total && end >= start) {
              const sliced = buf.subarray(start, end + 1);
              res.statusCode = 206;
              res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
              res.setHeader('Content-Length', String(sliced.length));
              res.end(sliced);
              return;
            }
          }
        }

        res.statusCode = 200;
        res.setHeader('Content-Length', String(total));
        res.end(buf);
        return;
      } catch {
        // Try next mirror
      }
    }

    sendJson(res, 502, { error: 'Unable to load Quran audio from upstream mirrors.' });
    return;
  }

  // 2. AlQuran Cloud proxy: /api/alquran/...
  const queryAlquranPath = url.searchParams.get('alquranPath');
  const rawPath = queryAlquranPath
    ? (queryAlquranPath.startsWith('/') ? queryAlquranPath : `/${queryAlquranPath}`)
    : url.pathname.replace(/^\/api\/alquran/, '') || '/';
  if (!ALQURAN_ALLOWED_PATH.test(rawPath)) {
    sendJson(res, 400, { error: 'Invalid AlQuran API path.' });
    return;
  }

  const now = Date.now();
  const offsetParam = url.searchParams.get('offset');
  const limitParam = url.searchParams.get('limit');
  const queryParts: string[] = [];
  if (offsetParam !== null && /^\d+$/.test(offsetParam)) {
    queryParts.push(`offset=${offsetParam}`);
  }
  if (limitParam !== null && /^\d+$/.test(limitParam)) {
    queryParts.push(`limit=${limitParam}`);
  }
  const querySuffix = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
  const cacheKeyPath = `${rawPath}${querySuffix}`;

  const cached = alquranCache.get(cacheKeyPath);
  if (cached && cached.expiresAt > now) {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    sendJson(res, 200, cached.payload);
    return;
  }

  const upstreamUrl = `https://api.alquran.cloud/v1${cacheKeyPath}`;
  let lastStatus = 502;
  let lastError = 'Failed to fetch AlQuran data from upstream.';

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const upstreamRes = await fetch(upstreamUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      lastStatus = upstreamRes.status;
      if (!upstreamRes.ok) {
        lastError = `Upstream AlQuran API returned status ${upstreamRes.status}`;
        if (upstreamRes.status === 404 || upstreamRes.status === 400) break;
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      const payload = await upstreamRes.json();
      if (alquranCache.size >= ALQURAN_CACHE_MAX_ENTRIES) {
        const oldestKey = alquranCache.keys().next().value;
        if (oldestKey) alquranCache.delete(oldestKey);
      }
      alquranCache.set(rawPath, {
        payload,
        expiresAt: Date.now() + ALQURAN_CACHE_TTL_MS,
      });
      res.setHeader('Cache-Control', 'public, max-age=3600');
      sendJson(res, 200, payload);
      return;
    } catch (err: any) {
      lastError = err?.message || lastError;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }

  sendJson(res, lastStatus >= 400 ? lastStatus : 502, { error: lastError });
}
