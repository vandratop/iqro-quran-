import type { IncomingMessage, ServerResponse } from 'node:http';

const ALQURAN_ALLOWED_PATH =
  /^\/(surah(\/\d{1,3}(\/(editions\/[a-zA-Z0-9.,_-]+|[a-zA-Z0-9._-]+))?)?|juz\/\d{1,2}\/[a-zA-Z0-9._-]+|ayah\/\d{1,4}\/editions\/[a-zA-Z0-9.,_-]+|edition\/type\/[a-zA-Z0-9._-]+|search\/[^/]+\/(all|\d{1,3})\/[a-zA-Z0-9._-]+)$/;

const alquranCache = new Map<string, { payload: unknown; expiresAt: number }>();
const ALQURAN_CACHE_TTL_MS = 1000 * 60 * 60 * 12;
const ALQURAN_CACHE_MAX_ENTRIES = 300;

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const url = new URL(req.url || '/api/quran', 'http://localhost');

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
  const cached = alquranCache.get(rawPath);
  if (cached && cached.expiresAt > now) {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    sendJson(res, 200, cached.payload);
    return;
  }

  const upstreamUrl = `https://api.alquran.cloud/v1${rawPath}`;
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
