export const MUROTAL_AUDIO_CACHE = 'iqro-murotal-audio-v1';
const OFFLINE_TRACKS_META_KEY = 'murotal_offline_tracks_v1';
const OFFLINE_CATALOG_CACHE_KEY = 'murotal_catalog_cache_v1';

function recordOfflineSyncTimestamp(): void {
  try {
    localStorage.setItem('iqro_last_sync_at', new Date().toISOString());
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('iqro-sync-updated'));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export interface CachedMurotalTrack {
  audioUrl: string;
  surahNumber: number;
  surahName: string;
  arabicName: string;
  reciterId: number;
  reciterName: string;
  cachedAt: string;
  sizeBytes?: number;
}

export function getCachedTracks(): CachedMurotalTrack[] {
  try {
    const raw = localStorage.getItem(OFFLINE_TRACKS_META_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCachedTracksMeta(tracks: CachedMurotalTrack[]): void {
  try {
    localStorage.setItem(OFFLINE_TRACKS_META_KEY, JSON.stringify(tracks));
  } catch (err) {
    console.warn('Failed to persist offline track metadata:', err);
  }
}

export async function isTrackCachedOffline(audioUrl: string): Promise<boolean> {
  if (!audioUrl) return false;
  if ('caches' in window) {
    try {
      const cache = await caches.open(MUROTAL_AUDIO_CACHE);
      const match = await cache.match(audioUrl);
      if (match) return true;
    } catch {
      // Fallback to metadata check
    }
  }
  return getCachedTracks().some((t) => t.audioUrl === audioUrl);
}

export async function cacheTrackOffline(
  track: Omit<CachedMurotalTrack, 'cachedAt' | 'sizeBytes'>
): Promise<CachedMurotalTrack> {
  if (!('caches' in window)) {
    throw new Error('Browser Cache Storage is not supported.');
  }

  const response = await fetch(track.audioUrl, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Failed to fetch audio (${response.status})`);
  }

  const blob = await response.blob();
  const sizeBytes = blob.size;
  const contentType = response.headers.get('content-type') || 'audio/mpeg';

  const cache = await caches.open(MUROTAL_AUDIO_CACHE);
  await cache.put(
    track.audioUrl,
    new Response(blob, {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(sizeBytes),
      },
    })
  );

  // Notify active service worker if present
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'MUROTAL_TRACK_CACHED',
      url: track.audioUrl,
    });
  }

  const entry: CachedMurotalTrack = {
    ...track,
    cachedAt: new Date().toISOString(),
    sizeBytes,
  };

  const existing = getCachedTracks().filter((t) => t.audioUrl !== track.audioUrl);
  saveCachedTracksMeta([entry, ...existing]);
  recordOfflineSyncTimestamp();
  return entry;
}

export async function removeCachedTrack(audioUrl: string): Promise<void> {
  if ('caches' in window) {
    try {
      const cache = await caches.open(MUROTAL_AUDIO_CACHE);
      await cache.delete(audioUrl);
    } catch (err) {
      console.warn('Failed to delete track from Cache Storage:', err);
    }
  }
  const updated = getCachedTracks().filter((t) => t.audioUrl !== audioUrl);
  saveCachedTracksMeta(updated);
  recordOfflineSyncTimestamp();
}

export async function getPlayableAudioSource(
  audioUrl: string
): Promise<{ src: string; isOfflineCached: boolean; isObjectUrl: boolean }> {
  if (!audioUrl) {
    return { src: '', isOfflineCached: false, isObjectUrl: false };
  }

  if ('caches' in window) {
    try {
      const cache = await caches.open(MUROTAL_AUDIO_CACHE);
      const cached = await cache.match(audioUrl);
      if (cached) {
        const blob = await cached.blob();
        const objectUrl = URL.createObjectURL(blob);
        return { src: objectUrl, isOfflineCached: true, isObjectUrl: true };
      }
    } catch (err) {
      console.warn('Failed reading offline audio cache:', err);
    }
  }

  return { src: audioUrl, isOfflineCached: false, isObjectUrl: false };
}

export function saveMurotalCatalogCache(surahs: unknown[], reciters: unknown[]): void {
  try {
    localStorage.setItem(
      OFFLINE_CATALOG_CACHE_KEY,
      JSON.stringify({ surahs, reciters, savedAt: Date.now() })
    );
  } catch (err) {
    console.warn('Failed to cache murotal catalog:', err);
  }
}

export function loadMurotalCatalogCache<TSurah, TReciter>(): {
  surahs: TSurah[];
  reciters: TReciter[];
} | null {
  try {
    const raw = localStorage.getItem(OFFLINE_CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.surahs) && Array.isArray(parsed?.reciters)) {
      return { surahs: parsed.surahs, reciters: parsed.reciters };
    }
    return null;
  } catch {
    return null;
  }
}
