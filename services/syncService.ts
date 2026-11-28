import { fetchAllSurahs } from './quranService';
import {
  MUROTAL_AUDIO_CACHE,
  getCachedTracks,
  saveMurotalCatalogCache,
} from './murotalCacheService';

export const LAST_SYNC_AT_KEY = 'iqro_last_sync_at';
export const SYNC_UPDATED_EVENT = 'iqro-sync-updated';

export interface SyncSnapshot {
  lastSyncedAt: string | null;
  isOnline: boolean;
  offlineMurotalCount: number;
  readSurahsCount: number;
  iqroCompletedCount: number;
  bookmarksCount: number;
}

function safeParseJsonArrayLength(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function safeParseIqroCompletedCount(): number {
  try {
    const raw = localStorage.getItem('iqro_progress');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return 0;
    return Object.values(parsed).filter(Boolean).length;
  } catch {
    return 0;
  }
}

export function getSyncSnapshot(): SyncSnapshot {
  let lastSyncedAt: string | null = null;
  try {
    lastSyncedAt = localStorage.getItem(LAST_SYNC_AT_KEY);
  } catch {
    lastSyncedAt = null;
  }

  const offlineMurotalCount = getCachedTracks().length;
  const readSurahsCount = safeParseJsonArrayLength('quran_surahs_read');
  const iqroCompletedCount = safeParseIqroCompletedCount();
  const bookmarksCount =
    safeParseJsonArrayLength('bookmarks') + safeParseJsonArrayLength('iqro_bookmarks');

  return {
    lastSyncedAt,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    offlineMurotalCount,
    readSurahsCount,
    iqroCompletedCount,
    bookmarksCount,
  };
}

export function touchLastSync(): string {
  const nowIso = new Date().toISOString();
  try {
    localStorage.setItem(LAST_SYNC_AT_KEY, nowIso);
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SYNC_UPDATED_EVENT));
  }
  return nowIso;
}

export function notifySyncSnapshotChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SYNC_UPDATED_EVENT));
  }
}

async function reconcileOfflineMurotalMetadata(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const tracks = getCachedTracks();
    if (tracks.length === 0) return;

    const cache = await caches.open(MUROTAL_AUDIO_CACHE);
    const verifiedTracks = [];
    for (const track of tracks) {
      const match = await cache.match(track.audioUrl);
      if (match) {
        verifiedTracks.push(track);
      }
    }

    if (verifiedTracks.length !== tracks.length) {
      localStorage.setItem('murotal_offline_tracks_v1', JSON.stringify(verifiedTracks));
    }
  } catch (err) {
    console.warn('Offline murotal reconciliation warning:', err);
  }
}

export async function syncOfflineDataNow(): Promise<{
  ok: boolean;
  reason?: 'offline' | 'error';
  snapshot: SyncSnapshot;
}> {
  await reconcileOfflineMurotalMetadata();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    notifySyncSnapshotChanged();
    return {
      ok: false,
      reason: 'offline',
      snapshot: getSyncSnapshot(),
    };
  }

  try {
    const [healthRes, surahData, reciterData] = await Promise.all([
      fetch('/api/health', { cache: 'no-store' }).catch(() => null),
      fetchAllSurahs(),
      fetch('https://www.mp3quran.net/api/v3/reciters?language=eng')
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ]);

    if (healthRes && !healthRes.ok && (!surahData || surahData.length === 0)) {
      throw new Error('Sync health check failed');
    }

    if (Array.isArray(surahData) && Array.isArray(reciterData?.reciters)) {
      saveMurotalCatalogCache(surahData, reciterData.reciters);
    }

    touchLastSync();
    return {
      ok: true,
      snapshot: getSyncSnapshot(),
    };
  } catch (err) {
    console.warn('Manual sync failed:', err);
    notifySyncSnapshotChanged();
    return {
      ok: false,
      reason: 'error',
      snapshot: getSyncSnapshot(),
    };
  }
}
