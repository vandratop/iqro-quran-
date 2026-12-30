import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  DocumentReference,
  DocumentSnapshot,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { BookmarkedAyah } from '../contexts/BookmarkContext';
import { IqroScoresStore, IQRO_SCORES_KEY, IQRO_SCORES_EVENT } from '../utils/iqroScores';
import type { IqroUserRole } from './accountAuthService';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const PENDING_SYNC_QUEUE_KEY = 'iqro_pending_sync_queue_v1';
const CLIENT_PROGRESS_TS_KEY = 'iqro_client_progress_updated_ms_v1';

export type SyncStatusMode = 'synced' | 'syncing' | 'offline';

function isTransientOfflineFirestoreError(err: unknown): boolean {
  const code = typeof (err as any)?.code === 'string' ? (err as any).code : '';
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err || '').toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('client is offline') ||
    msg.includes('failed to get document because') ||
    msg.includes('network')
  );
}

async function getDocWithRetry(
  ref: DocumentReference,
  path: string
): Promise<DocumentSnapshot> {
  try {
    return await getDoc(ref);
  } catch (err) {
    if (isTransientOfflineFirestoreError(err)) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      try {
        return await getDoc(ref);
      } catch (retryErr) {
        if (isTransientOfflineFirestoreError(retryErr)) {
          throw new Error(
            'Cloud backup could not be reached right now. Your local progress remains safely saved.'
          );
        }
        handleFirestoreError(retryErr, OperationType.GET, path);
      }
    }
    handleFirestoreError(err, OperationType.GET, path);
  }
}

function sanitizeString(value: unknown, maxLen: number, fallback = ''): string {
  const str = typeof value === 'string' ? value.trim() : fallback;
  return str.slice(0, maxLen);
}

function sanitizeInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function readJsonLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export interface CompactPageScore {
  p?: number;
  e?: number;
  l?: boolean;
}

export interface CloudLearningProgressData {
  studentName: string;
  readSurahs: number[];
  iqroCompletedItems: string[];
  iqroCompletedPages: string[];
  iqroLastPages: Record<string, number>;
  iqroPageScores: Record<string, CompactPageScore>;
  dailyGoalUnit: 'pages' | 'surahs';
  dailyGoalTarget: number;
  quizXp: number;
  currentStreak: number;
  lastSyncedAt: string;
}

/**
 * Pure non-destructive merge across two devices/snapshots:
 * - Never loses completed surahs, completed Iqro items/pages, or bookmarks.
 * - Keeps the highest page number per Iqro volume so a stale laptop on page 12
 *   cannot overwrite a smartphone that already reached page 15.
 * - Keeps the highest score & exam lock state per page and highest quiz XP/streak.
 */
export function mergeLearningProgressNonDestructive(
  local: Partial<CloudLearningProgressData>,
  cloud: Partial<CloudLearningProgressData>
): CloudLearningProgressData {
  const readSurahs = Array.from(
    new Set([
      ...(Array.isArray(local.readSurahs) ? local.readSurahs : []),
      ...(Array.isArray(cloud.readSurahs) ? cloud.readSurahs : []),
    ])
  )
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
    .sort((a, b) => a - b)
    .slice(0, 114);

  const iqroCompletedItems = Array.from(
    new Set([
      ...(Array.isArray(local.iqroCompletedItems) ? local.iqroCompletedItems : []),
      ...(Array.isArray(cloud.iqroCompletedItems) ? cloud.iqroCompletedItems : []),
    ])
  )
    .filter((k) => typeof k === 'string' && k.length > 0 && k.length <= 32)
    .slice(0, 2000);

  const iqroCompletedPages = Array.from(
    new Set([
      ...(Array.isArray(local.iqroCompletedPages) ? local.iqroCompletedPages : []),
      ...(Array.isArray(cloud.iqroCompletedPages) ? cloud.iqroCompletedPages : []),
    ])
  )
    .filter((k) => typeof k === 'string' && k.length > 0 && k.length <= 16)
    .slice(0, 300);

  const iqroLastPages: Record<string, number> = {};
  const allVolKeys = new Set([
    ...Object.keys(local.iqroLastPages || {}),
    ...Object.keys(cloud.iqroLastPages || {}),
  ]);
  for (const volKey of Array.from(allVolKeys).slice(0, 10)) {
    const safeVol = sanitizeString(volKey, 8);
    if (!safeVol) continue;
    const localPage = sanitizeInt(local.iqroLastPages?.[volKey], 0, 200, 0);
    const cloudPage = sanitizeInt(cloud.iqroLastPages?.[volKey], 0, 200, 0);
    iqroLastPages[safeVol] = Math.max(localPage, cloudPage);
  }

  const iqroPageScores: Record<string, CompactPageScore> = {};
  const allScoreKeys = new Set([
    ...Object.keys(local.iqroPageScores || {}),
    ...Object.keys(cloud.iqroPageScores || {}),
  ]);
  for (const pageKey of Array.from(allScoreKeys).slice(0, 250)) {
    const safePageKey = sanitizeString(pageKey, 16);
    if (!safePageKey) continue;
    const lEntry = local.iqroPageScores?.[pageKey];
    const cEntry = cloud.iqroPageScores?.[pageKey];
    const merged: CompactPageScore = {};
    const maxP = Math.max(
      typeof lEntry?.p === 'number' ? sanitizeInt(lEntry.p, 0, 100, 0) : -1,
      typeof cEntry?.p === 'number' ? sanitizeInt(cEntry.p, 0, 100, 0) : -1
    );
    if (maxP >= 0) merged.p = maxP;

    const maxE = Math.max(
      typeof lEntry?.e === 'number' ? sanitizeInt(lEntry.e, 0, 100, 0) : -1,
      typeof cEntry?.e === 'number' ? sanitizeInt(cEntry.e, 0, 100, 0) : -1
    );
    if (maxE >= 0) merged.e = maxE;

    if (lEntry?.l || cEntry?.l) merged.l = true;
    iqroPageScores[safePageKey] = merged;
  }

  const studentName =
    sanitizeString(local.studentName, 120) ||
    sanitizeString(cloud.studentName, 120) ||
    '';

  const dailyGoalUnit: 'pages' | 'surahs' =
    local.dailyGoalUnit === 'pages' || cloud.dailyGoalUnit === 'pages'
      ? local.dailyGoalUnit || cloud.dailyGoalUnit || 'surahs'
      : 'surahs';

  const dailyGoalTarget = Math.max(
    sanitizeInt(local.dailyGoalTarget, 1, 200, 1),
    sanitizeInt(cloud.dailyGoalTarget, 1, 200, 1)
  );

  const quizXp = Math.max(
    sanitizeInt(local.quizXp, 0, 1000000, 0),
    sanitizeInt(cloud.quizXp, 0, 1000000, 0)
  );

  const currentStreak = Math.max(
    sanitizeInt(local.currentStreak, 0, 10000, 0),
    sanitizeInt(cloud.currentStreak, 0, 10000, 0)
  );

  const lastSyncedAt = new Date().toISOString().slice(0, 40);

  return {
    studentName,
    readSurahs,
    iqroCompletedItems,
    iqroCompletedPages,
    iqroLastPages,
    iqroPageScores,
    dailyGoalUnit,
    dailyGoalTarget,
    quizXp,
    currentStreak,
    lastSyncedAt,
  };
}

function computeLocalStreakDays(activity: Record<string, number>): number {
  const keys = Object.keys(activity).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && activity[k] > 0);
  if (keys.length === 0) return 0;
  keys.sort();
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 3650; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    if (activity[key] && activity[key] > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function buildLocalProgressPayload(): CloudLearningProgressData {
  const studentName = sanitizeString(
    typeof window !== 'undefined' ? localStorage.getItem('user_name_for_certificate') : '',
    120,
    ''
  );

  const rawSurahs = readJsonLocal<unknown[]>('quran_surahs_read', []);
  const readSurahs = Array.from(
    new Set(
      (Array.isArray(rawSurahs) ? rawSurahs : [])
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
    )
  )
    .sort((a, b) => a - b)
    .slice(0, 114);

  const rawProgress = readJsonLocal<Record<string, boolean>>('iqro_progress', {});
  const iqroCompletedItems = Object.entries(rawProgress || {})
    .filter(([k, v]) => Boolean(v) && typeof k === 'string' && k.length <= 32)
    .map(([k]) => k)
    .slice(0, 2000);

  const rawPages = readJsonLocal<Record<string, boolean>>('iqro_completed_pages_v1', {});
  const iqroCompletedPages = Object.entries(rawPages || {})
    .filter(([k, v]) => Boolean(v) && typeof k === 'string' && k.length <= 16)
    .map(([k]) => k)
    .slice(0, 300);

  const rawLastPages = readJsonLocal<Record<string, unknown>>('iqro_last_page_v1', {});
  const iqroLastPages: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawLastPages || {}).slice(0, 10)) {
    const safeKey = sanitizeString(k, 8);
    if (safeKey) {
      iqroLastPages[safeKey] = sanitizeInt(v, 0, 200, 0);
    }
  }

  const rawScores = readJsonLocal<IqroScoresStore>(IQRO_SCORES_KEY, {});
  const iqroPageScores: Record<string, CompactPageScore> = {};
  for (const [k, entry] of Object.entries(rawScores || {}).slice(0, 250)) {
    const safeKey = sanitizeString(k, 16);
    if (!safeKey || !entry || typeof entry !== 'object') continue;
    const compact: CompactPageScore = {};
    if (typeof entry.practiceScore === 'number') {
      compact.p = sanitizeInt(entry.practiceScore, 0, 100, 0);
    }
    if (typeof entry.examScore === 'number') {
      compact.e = sanitizeInt(entry.examScore, 0, 100, 0);
    }
    if (typeof entry.examLocked === 'boolean') {
      compact.l = entry.examLocked;
    }
    iqroPageScores[safeKey] = compact;
  }

  const rawGoal = readJsonLocal<{ unit?: string; target?: number }>('quran_daily_goal', {});
  const dailyGoalUnit: 'pages' | 'surahs' = rawGoal?.unit === 'pages' ? 'pages' : 'surahs';
  const dailyGoalTarget = sanitizeInt(rawGoal?.target, 1, 200, 1);

  const quizXp = sanitizeInt(
    typeof window !== 'undefined' ? localStorage.getItem('quran_quiz_xp') : 0,
    0,
    1000000,
    0
  );

  const activity = readJsonLocal<Record<string, number>>('quran_reading_activity', {});
  const currentStreak = sanitizeInt(computeLocalStreakDays(activity || {}), 0, 10000, 0);

  return {
    studentName,
    readSurahs,
    iqroCompletedItems,
    iqroCompletedPages,
    iqroLastPages,
    iqroPageScores,
    dailyGoalUnit,
    dailyGoalTarget,
    quizXp,
    currentStreak,
    lastSyncedAt: new Date().toISOString().slice(0, 40),
  };
}

function applyCloudSummaryToLocalStorage(cloud: Partial<CloudLearningProgressData>): boolean {
  if (typeof window === 'undefined') return false;
  const localBefore = buildLocalProgressPayload();
  const merged = mergeLearningProgressNonDestructive(localBefore, cloud);
  let changed = false;

  if (merged.studentName && localStorage.getItem('user_name_for_certificate') !== merged.studentName) {
    localStorage.setItem('user_name_for_certificate', merged.studentName);
    changed = true;
  }

  if (JSON.stringify(merged.readSurahs) !== JSON.stringify(localBefore.readSurahs)) {
    localStorage.setItem('quran_surahs_read', JSON.stringify(merged.readSurahs));
    changed = true;
  }

  if (merged.iqroCompletedItems.length > localBefore.iqroCompletedItems.length) {
    const localItems = readJsonLocal<Record<string, boolean>>('iqro_progress', {});
    for (const k of merged.iqroCompletedItems) {
      localItems[k] = true;
    }
    localStorage.setItem('iqro_progress', JSON.stringify(localItems));
    changed = true;
  }

  if (merged.iqroCompletedPages.length > localBefore.iqroCompletedPages.length) {
    const localPages = readJsonLocal<Record<string, boolean>>('iqro_completed_pages_v1', {});
    for (const k of merged.iqroCompletedPages) {
      localPages[k] = true;
    }
    localStorage.setItem('iqro_completed_pages_v1', JSON.stringify(localPages));
    changed = true;
  }

  const localLast = readJsonLocal<Record<string, number>>('iqro_last_page_v1', {});
  let lastPagesChanged = false;
  for (const [vol, page] of Object.entries(merged.iqroLastPages)) {
    if (typeof localLast[vol] !== 'number' || page > localLast[vol]) {
      localLast[vol] = page;
      lastPagesChanged = true;
    }
  }
  if (lastPagesChanged) {
    localStorage.setItem('iqro_last_page_v1', JSON.stringify(localLast));
    changed = true;
  }

  const localScores = readJsonLocal<IqroScoresStore>(IQRO_SCORES_KEY, {});
  let scoresChanged = false;
  for (const [pageKey, compact] of Object.entries(merged.iqroPageScores)) {
    const cur = localScores[pageKey];
    const nextP = typeof compact.p === 'number' ? Math.max(cur?.practiceScore ?? 0, compact.p) : cur?.practiceScore;
    const nextE = typeof compact.e === 'number' ? Math.max(cur?.examScore ?? 0, compact.e) : cur?.examScore;
    const nextL = Boolean(cur?.examLocked || compact.l);
    if (nextP !== cur?.practiceScore || nextE !== cur?.examScore || nextL !== Boolean(cur?.examLocked)) {
      localScores[pageKey] = {
        ...cur,
        ...(typeof nextP === 'number' ? { practiceScore: nextP } : {}),
        ...(typeof nextE === 'number' ? { examScore: nextE } : {}),
        ...(nextL ? { examLocked: true } : {}),
        updatedAt: cur?.updatedAt || new Date().toISOString(),
      };
      scoresChanged = true;
    }
  }
  if (scoresChanged) {
    localStorage.setItem(IQRO_SCORES_KEY, JSON.stringify(localScores));
    changed = true;
  }

  const localXp = Number(localStorage.getItem('quran_quiz_xp')) || 0;
  if (merged.quizXp > localXp) {
    localStorage.setItem('quran_quiz_xp', String(merged.quizXp));
    changed = true;
  }

  if (changed) {
    window.dispatchEvent(new Event('iqro-sync-updated'));
    window.dispatchEvent(new Event(IQRO_SCORES_EVENT));
    window.dispatchEvent(new Event('quran-reading-progress-updated'));
  }

  return changed;
}

function enqueuePendingSync(reason: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(PENDING_SYNC_QUEUE_KEY);
    const list: Array<{ reason: string; queuedAt: number }> = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(list) ? list : [];
    if (!safeList.some((entry) => entry.reason === reason)) {
      safeList.push({ reason, queuedAt: Date.now() });
      localStorage.setItem(PENDING_SYNC_QUEUE_KEY, JSON.stringify(safeList.slice(-10)));
    }
  } catch {
    // Ignore localStorage quota failures
  }
}

export async function ensureUserRoleAndProfile(user: User): Promise<IqroUserRole> {
  if (!user?.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) {
    return 'siswa';
  }
  const roleRef = doc(db, 'userRoles', user.uid);
  try {
    const snap = await getDoc(roleRef);
    if (snap.exists()) {
      const rawRole = String(snap.data()?.role || 'siswa');
      if (rawRole === 'guru_admin' || rawRole === 'kepala_sekolah') return rawRole;
      if (rawRole === 'admin' || rawRole === 'teacher') return 'guru_admin';
      return 'siswa';
    }
    const detectedProvider = user.providerData?.some(
      (p) => p?.providerId === 'facebook.com'
    )
      ? 'facebook'
      : 'google';
    await setDoc(roleRef, {
      uid: user.uid,
      role: 'siswa',
      status: 'active',
      displayName: sanitizeString(user.displayName, 120, 'IQRO Learner') || 'IQRO Learner',
      email: sanitizeString(user.email, 160, ''),
      emailVerified: Boolean(user.emailVerified),
      authProvider: detectedProvider,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Graceful when offline or rules block duplicate writes
  }
  return 'siswa';
}

export async function upsertUserPrivateProfile(user: User): Promise<void> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) return;
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  const mutableFields = {
    displayName: sanitizeString(user.displayName, 120, 'IQRO Learner'),
    email: sanitizeString(user.email, 160, ''),
    photoURL: sanitizeString(user.photoURL, 500, ''),
  };

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!existingSnap.exists()) {
    try {
      await setDoc(ref, {
        uid: user.uid,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }
}

export async function pushBookmarkToCloud(
  user: User,
  bookmark: BookmarkedAyah
): Promise<void> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) return;
  const ayahNumber = sanitizeInt(bookmark.number, 1, 6236, 0);
  if (ayahNumber < 1) return;
  const bookmarkId = String(ayahNumber);
  const path = `users/${user.uid}/bookmarks/${bookmarkId}`;
  const ref = doc(db, 'users', user.uid, 'bookmarks', bookmarkId);

  const mutableFields = {
    numberInSurah: sanitizeInt(bookmark.numberInSurah, 1, 286, 1),
    surahNumber: sanitizeInt(bookmark.surahNumber, 1, 114, 1),
    surahName: sanitizeString(bookmark.surahName, 100, `Surah ${bookmark.surahNumber || 1}`) || 'Surah',
    text: sanitizeString(bookmark.text, 4000, '...') || '...',
    translation: sanitizeString(bookmark.translation, 4000, ''),
  };

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (err) {
    if (isTransientOfflineFirestoreError(err)) {
      enqueuePendingSync('bookmarks');
      return;
    }
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!existingSnap.exists()) {
    try {
      await setDoc(ref, {
        uid: user.uid,
        ayahNumber,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      if (isTransientOfflineFirestoreError(err)) {
        enqueuePendingSync('bookmarks');
        return;
      }
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      if (isTransientOfflineFirestoreError(err)) {
        enqueuePendingSync('bookmarks');
        return;
      }
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }
}

export async function removeBookmarkFromCloud(
  user: User,
  ayahNumberInQuran: number
): Promise<void> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) return;
  const ayahNumber = sanitizeInt(ayahNumberInQuran, 1, 6236, 0);
  if (ayahNumber < 1) return;
  const bookmarkId = String(ayahNumber);
  const path = `users/${user.uid}/bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', bookmarkId));
  } catch (err) {
    if (isTransientOfflineFirestoreError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

async function syncPerUnitAndPreferences(
  user: User,
  merged: CloudLearningProgressData
): Promise<void> {
  const clientMs = Math.max(
    Date.now(),
    Number(typeof window !== 'undefined' ? localStorage.getItem(CLIENT_PROGRESS_TS_KEY) : 0) || 0
  );
  if (typeof window !== 'undefined') {
    localStorage.setItem(CLIENT_PROGRESS_TS_KEY, String(clientMs));
  }

  // 1. Per-unit: Iqro
  const iqroRef = doc(db, 'users', user.uid, 'learningProgress', 'iqro');
  const iqroSnap = await getDoc(iqroRef).catch(() => null);
  const existingIqroMs = Number(iqroSnap?.data()?.clientUpdatedAtMs || 0);
  const iqroPayload = {
    completedItemsCount: merged.iqroCompletedItems.length,
    completedPagesCount: merged.iqroCompletedPages.length,
    lastPages: merged.iqroLastPages,
  };
  if (!iqroSnap?.exists()) {
    await setDoc(iqroRef, {
      uid: user.uid,
      unitId: 'iqro',
      clientUpdatedAtMs: clientMs,
      payload: iqroPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
  } else if (clientMs >= existingIqroMs) {
    await updateDoc(iqroRef, {
      clientUpdatedAtMs: clientMs,
      payload: iqroPayload,
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
  }

  // 2. Per-unit: Quran
  const quranRef = doc(db, 'users', user.uid, 'learningProgress', 'quran');
  const quranSnap = await getDoc(quranRef).catch(() => null);
  const existingQuranMs = Number(quranSnap?.data()?.clientUpdatedAtMs || 0);
  const quranPayload = {
    readSurahsCount: merged.readSurahs.length,
    readSurahs: merged.readSurahs.slice(0, 114),
    quizXp: merged.quizXp,
    currentStreak: merged.currentStreak,
  };
  if (!quranSnap?.exists()) {
    await setDoc(quranRef, {
      uid: user.uid,
      unitId: 'quran',
      clientUpdatedAtMs: clientMs,
      payload: quranPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
  } else if (clientMs >= existingQuranMs) {
    await updateDoc(quranRef, {
      clientUpdatedAtMs: clientMs,
      payload: quranPayload,
      updatedAt: serverTimestamp(),
    }).catch(() => undefined);
  }

  // 3. Preferences + Last Learning Position
  if (typeof window !== 'undefined') {
    const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    const language = sanitizeString(localStorage.getItem('iqro_language') || 'en', 16, 'en') || 'en';
    const lastLearning = readJsonLocal<Record<string, unknown>>('iqro_last_learning_v1', {});
    const prefRef = doc(db, 'users', user.uid, 'preferences', 'settings');
    const prefSnap = await getDoc(prefRef).catch(() => null);
    const existingPrefMs = Number(prefSnap?.data()?.clientUpdatedAtMs || 0);
    if (!prefSnap?.exists()) {
      await setDoc(prefRef, {
        uid: user.uid,
        theme,
        language,
        lastLearning: typeof lastLearning === 'object' && lastLearning ? lastLearning : {},
        clientUpdatedAtMs: clientMs,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    } else if (clientMs >= existingPrefMs) {
      await updateDoc(prefRef, {
        theme,
        language,
        lastLearning: typeof lastLearning === 'object' && lastLearning ? lastLearning : {},
        clientUpdatedAtMs: clientMs,
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }
  }

  // 4. Today's daily progress counter (monotonic non-decreasing)
  const now = new Date();
  const dateId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const activity = readJsonLocal<Record<string, number>>('quran_reading_activity', {});
  const localTodayCount = sanitizeInt(activity?.[dateId] ?? 0, 0, 5000, 0);
  if (localTodayCount > 0) {
    const dailyRef = doc(db, 'users', user.uid, 'dailyProgress', dateId);
    const dailySnap = await getDoc(dailyRef).catch(() => null);
    if (!dailySnap?.exists()) {
      await setDoc(dailyRef, {
        uid: user.uid,
        dateId,
        count: localTodayCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    } else {
      const existingCount = sanitizeInt(dailySnap.data()?.count ?? 0, 0, 5000, 0);
      const nextCount = Math.max(existingCount, localTodayCount);
      if (nextCount >= existingCount) {
        await updateDoc(dailyRef, {
          count: nextCount,
          updatedAt: serverTimestamp(),
        }).catch(() => undefined);
      }
    }
  }
}

export async function syncLocalStateToCloud(user: User): Promise<string> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) {
    throw new Error('Verified Google account required for cloud sync.');
  }

  try {
    await ensureUserRoleAndProfile(user);
    await upsertUserPrivateProfile(user);

    const localPayload = buildLocalProgressPayload();
    const summaryPath = `users/${user.uid}/learningProgress/summary`;
    const summaryRef = doc(db, 'users', user.uid, 'learningProgress', 'summary');

    const existingSummary = await getDocWithRetry(summaryRef, summaryPath);
    const cloudData = existingSummary.exists()
      ? (existingSummary.data() as Partial<CloudLearningProgressData>)
      : {};
    const mergedPayload = mergeLearningProgressNonDestructive(localPayload, cloudData);

    // Apply any higher cloud numbers locally first before pushing merged summary
    applyCloudSummaryToLocalStorage(mergedPayload);

    if (!existingSummary.exists()) {
      try {
        await setDoc(summaryRef, {
          uid: user.uid,
          ...mergedPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, summaryPath);
      }
    } else {
      try {
        await updateDoc(summaryRef, {
          ...mergedPayload,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, summaryPath);
      }
    }

    await syncPerUnitAndPreferences(user, mergedPayload);

    // Sync local bookmarks using bounded query + batch write (only missing bookmarks)
    const bookmarksColPath = `users/${user.uid}/bookmarks`;
    const localBookmarks = readJsonLocal<BookmarkedAyah[]>('quran_bookmarks', []).slice(0, 100);
    if (localBookmarks.length > 0) {
      let existingDocs;
      try {
        const q = query(
          collection(db, 'users', user.uid, 'bookmarks'),
          where('uid', '==', user.uid),
          limit(100)
        );
        existingDocs = await getDocs(q);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, bookmarksColPath);
      }

      const existingIds = new Set(existingDocs.docs.map((d) => d.id));
      const batch = writeBatch(db);
      let batchCount = 0;

      for (const bm of localBookmarks) {
        const ayahNumber = sanitizeInt(bm.number, 1, 6236, 0);
        if (ayahNumber < 1) continue;
        const docId = String(ayahNumber);
        if (existingIds.has(docId)) continue;

        const bmRef = doc(db, 'users', user.uid, 'bookmarks', docId);
        batch.set(bmRef, {
          uid: user.uid,
          ayahNumber,
          numberInSurah: sanitizeInt(bm.numberInSurah, 1, 286, 1),
          surahNumber: sanitizeInt(bm.surahNumber, 1, 114, 1),
          surahName: sanitizeString(bm.surahName, 100, `Surah ${bm.surahNumber || 1}`) || 'Surah',
          text: sanitizeString(bm.text, 4000, '...') || '...',
          translation: sanitizeString(bm.translation, 4000, ''),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batchCount += 1;
      }

      if (batchCount > 0) {
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, bookmarksColPath);
        }
      }
    }

    try {
      localStorage.setItem('iqro_last_sync_at', mergedPayload.lastSyncedAt);
      localStorage.removeItem(PENDING_SYNC_QUEUE_KEY);
      window.dispatchEvent(new Event('iqro-sync-updated'));
    } catch {
      // Ignore storage errors
    }

    return mergedPayload.lastSyncedAt;
  } catch (err) {
    enqueuePendingSync('summary');
    throw err;
  }
}

export async function pullCloudStateAndMergeLocal(user: User): Promise<void> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) return;

  await ensureUserRoleAndProfile(user);

  const summaryPath = `users/${user.uid}/learningProgress/summary`;
  const summaryRef = doc(db, 'users', user.uid, 'learningProgress', 'summary');

  const summarySnap = await getDocWithRetry(summaryRef, summaryPath);

  if (summarySnap.exists()) {
    const cloud = summarySnap.data() as Partial<CloudLearningProgressData>;
    applyCloudSummaryToLocalStorage(cloud);
  }

  // Merge cloud bookmarks with local bookmarks
  const bookmarksColPath = `users/${user.uid}/bookmarks`;
  let bmSnap;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'bookmarks'),
      where('uid', '==', user.uid),
      limit(100)
    );
    bmSnap = await getDocs(q);
  } catch (err) {
    if (isTransientOfflineFirestoreError(err)) {
      enqueuePendingSync('pull_bookmarks');
      throw new Error(
        'Cloud backup could not be reached right now. Your local progress remains safely saved.'
      );
    }
    handleFirestoreError(err, OperationType.LIST, bookmarksColPath);
  }

  if (!bmSnap.empty) {
    const localBm = readJsonLocal<BookmarkedAyah[]>('quran_bookmarks', []);
    const byNumber = new Map<number, BookmarkedAyah>();
    for (const b of localBm) {
      if (b && typeof b.number === 'number') byNumber.set(b.number, b);
    }
    let bmChanged = false;
    for (const d of bmSnap.docs) {
      const row = d.data() as Record<string, unknown>;
      const ayahNum = Number(row.ayahNumber);
      if (!Number.isInteger(ayahNum) || ayahNum < 1) continue;
      if (!byNumber.has(ayahNum)) {
        byNumber.set(ayahNum, {
          number: ayahNum,
          numberInSurah: Number(row.numberInSurah) || 1,
          surahNumber: Number(row.surahNumber) || 1,
          surahName: String(row.surahName || `Surah ${row.surahNumber || 1}`),
          text: String(row.text || ''),
          translation: String(row.translation || ''),
        } as BookmarkedAyah);
        bmChanged = true;
      }
    }
    if (bmChanged) {
      const mergedBm = Array.from(byNumber.values()).sort((a, b) => a.number - b.number);
      localStorage.setItem('quran_bookmarks', JSON.stringify(mergedBm));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('iqro-sync-updated'));
      }
    }
  }

  // Push merged snapshot back if local had newer/extra items or summary doc didn't exist yet
  await syncLocalStateToCloud(user);
}

export function subscribeToCloudSync(
  user: User,
  callbacks: {
    onStatusChange?: (status: SyncStatusMode) => void;
    onRemoteDataApplied?: (lastSyncedAt?: string) => void;
  }
): Unsubscribe {
  if (!user?.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) {
    return () => {};
  }

  const summaryRef = doc(db, 'users', user.uid, 'learningProgress', 'summary');
  const prefRef = doc(db, 'users', user.uid, 'preferences', 'settings');
  const bookmarksQuery = query(
    collection(db, 'users', user.uid, 'bookmarks'),
    where('uid', '==', user.uid),
    limit(100)
  );

  const unsubSummary = onSnapshot(
    summaryRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      const status: SyncStatusMode = snapshot.metadata.hasPendingWrites
        ? 'syncing'
        : snapshot.metadata.fromCache
        ? 'offline'
        : 'synced';
      callbacks.onStatusChange?.(status);

      if (snapshot.exists()) {
        const cloud = snapshot.data() as Partial<CloudLearningProgressData>;
        applyCloudSummaryToLocalStorage(cloud);
        if (typeof cloud.lastSyncedAt === 'string' && typeof window !== 'undefined') {
          localStorage.setItem('iqro_last_sync_at', cloud.lastSyncedAt);
        }
        callbacks.onRemoteDataApplied?.(cloud.lastSyncedAt);
      }
    },
    () => {
      callbacks.onStatusChange?.('offline');
    }
  );

  const unsubPrefs = onSnapshot(
    prefRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.exists() || typeof window === 'undefined') return;
      const data = snapshot.data() as {
        lastLearning?: Record<string, unknown>;
        clientUpdatedAtMs?: number;
      };
      const localMs = Number(localStorage.getItem(CLIENT_PROGRESS_TS_KEY) || 0);
      if (
        data.lastLearning &&
        typeof data.lastLearning === 'object' &&
        typeof data.clientUpdatedAtMs === 'number' &&
        data.clientUpdatedAtMs > localMs
      ) {
        localStorage.setItem('iqro_last_learning_v1', JSON.stringify(data.lastLearning));
        localStorage.setItem(CLIENT_PROGRESS_TS_KEY, String(data.clientUpdatedAtMs));
        window.dispatchEvent(new Event('iqro-sync-updated'));
      }
    },
    () => undefined
  );

  const unsubBookmarks = onSnapshot(
    bookmarksQuery,
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.empty || typeof window === 'undefined') return;
      const localBm = readJsonLocal<BookmarkedAyah[]>('quran_bookmarks', []);
      const byNumber = new Map<number, BookmarkedAyah>();
      for (const b of localBm) {
        if (b && typeof b.number === 'number') byNumber.set(b.number, b);
      }
      let bmChanged = false;
      for (const d of snap.docs) {
        const row = d.data() as Record<string, unknown>;
        const ayahNum = Number(row.ayahNumber);
        if (!Number.isInteger(ayahNum) || ayahNum < 1) continue;
        if (!byNumber.has(ayahNum)) {
          byNumber.set(ayahNum, {
            number: ayahNum,
            numberInSurah: Number(row.numberInSurah) || 1,
            surahNumber: Number(row.surahNumber) || 1,
            surahName: String(row.surahName || `Surah ${row.surahNumber || 1}`),
            text: String(row.text || ''),
            translation: String(row.translation || ''),
          } as BookmarkedAyah);
          bmChanged = true;
        }
      }
      if (bmChanged) {
        const mergedBm = Array.from(byNumber.values()).sort((a, b) => a.number - b.number);
        localStorage.setItem('quran_bookmarks', JSON.stringify(mergedBm));
        window.dispatchEvent(new Event('iqro-sync-updated'));
      }
    },
    () => undefined
  );

  return () => {
    unsubSummary();
    unsubPrefs();
    unsubBookmarks();
  };
}

export async function flushPendingSyncQueue(user: User): Promise<boolean> {
  if (!user?.uid || !user.emailVerified) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  const queued = readJsonLocal<Array<{ reason: string }>>(PENDING_SYNC_QUEUE_KEY, []);
  if (!Array.isArray(queued) || queued.length === 0) return true;
  try {
    await syncLocalStateToCloud(user);
    return true;
  } catch {
    return false;
  }
}

export function clearSensitiveUserSessionCaches(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_SYNC_QUEUE_KEY);
  } catch {
    // Ignore storage cleanup errors
  }
}
