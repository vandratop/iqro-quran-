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
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { BookmarkedAyah } from '../contexts/BookmarkContext';
import { IqroScoresStore, IQRO_SCORES_KEY, IQRO_SCORES_EVENT } from '../utils/iqroScores';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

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

interface CompactPageScore {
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
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncLocalStateToCloud(user: User): Promise<string> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) {
    throw new Error('Verified Google account required for cloud sync.');
  }

  await upsertUserPrivateProfile(user);

  const payload = buildLocalProgressPayload();
  const summaryPath = `users/${user.uid}/learningProgress/summary`;
  const summaryRef = doc(db, 'users', user.uid, 'learningProgress', 'summary');

  const existingSummary = await getDocWithRetry(summaryRef, summaryPath);

  if (!existingSummary.exists()) {
    try {
      await setDoc(summaryRef, {
        uid: user.uid,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, summaryPath);
    }
  } else {
    try {
      await updateDoc(summaryRef, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, summaryPath);
    }
  }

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
    localStorage.setItem('iqro_last_sync_at', payload.lastSyncedAt);
    window.dispatchEvent(new Event('iqro-sync-updated'));
  } catch {
    // Ignore storage errors
  }

  return payload.lastSyncedAt;
}

export async function pullCloudStateAndMergeLocal(user: User): Promise<void> {
  if (!user.uid || !ID_PATTERN.test(user.uid) || !user.emailVerified) return;

  const summaryPath = `users/${user.uid}/learningProgress/summary`;
  const summaryRef = doc(db, 'users', user.uid, 'learningProgress', 'summary');

  const summarySnap = await getDocWithRetry(summaryRef, summaryPath);

  let changed = false;

  if (summarySnap.exists()) {
    const cloud = summarySnap.data() as Partial<CloudLearningProgressData>;

    if (cloud.studentName && !localStorage.getItem('user_name_for_certificate')) {
      localStorage.setItem('user_name_for_certificate', sanitizeString(cloud.studentName, 120));
      changed = true;
    }

    if (Array.isArray(cloud.readSurahs) && cloud.readSurahs.length > 0) {
      const localSurahs = readJsonLocal<number[]>('quran_surahs_read', []);
      const mergedSurahs = Array.from(
        new Set([...(Array.isArray(localSurahs) ? localSurahs : []), ...cloud.readSurahs])
      )
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
        .sort((a, b) => a - b);
      localStorage.setItem('quran_surahs_read', JSON.stringify(mergedSurahs));
      changed = true;
    }

    if (Array.isArray(cloud.iqroCompletedItems) && cloud.iqroCompletedItems.length > 0) {
      const localItems = readJsonLocal<Record<string, boolean>>('iqro_progress', {});
      const mergedItems: Record<string, boolean> = { ...localItems };
      for (const k of cloud.iqroCompletedItems) {
        if (typeof k === 'string') mergedItems[k] = true;
      }
      localStorage.setItem('iqro_progress', JSON.stringify(mergedItems));
      changed = true;
    }

    if (Array.isArray(cloud.iqroCompletedPages) && cloud.iqroCompletedPages.length > 0) {
      const localPages = readJsonLocal<Record<string, boolean>>('iqro_completed_pages_v1', {});
      const mergedPages: Record<string, boolean> = { ...localPages };
      for (const k of cloud.iqroCompletedPages) {
        if (typeof k === 'string') mergedPages[k] = true;
      }
      localStorage.setItem('iqro_completed_pages_v1', JSON.stringify(mergedPages));
      changed = true;
    }

    if (cloud.iqroLastPages && typeof cloud.iqroLastPages === 'object') {
      const localLast = readJsonLocal<Record<string, number>>('iqro_last_page_v1', {});
      const mergedLast: Record<string, number> = { ...localLast };
      for (const [k, v] of Object.entries(cloud.iqroLastPages)) {
        if (typeof v === 'number' && typeof mergedLast[k] !== 'number') {
          mergedLast[k] = v;
        }
      }
      localStorage.setItem('iqro_last_page_v1', JSON.stringify(mergedLast));
      changed = true;
    }

    if (cloud.iqroPageScores && typeof cloud.iqroPageScores === 'object') {
      const localScores = readJsonLocal<IqroScoresStore>(IQRO_SCORES_KEY, {});
      const mergedScores: IqroScoresStore = { ...localScores };
      for (const [pageKey, compact] of Object.entries(cloud.iqroPageScores)) {
        if (!compact || typeof compact !== 'object') continue;
        const cur = mergedScores[pageKey];
        mergedScores[pageKey] = {
          ...cur,
          ...(typeof compact.p === 'number'
            ? { practiceScore: Math.max(cur?.practiceScore ?? 0, compact.p) }
            : {}),
          ...(typeof compact.e === 'number'
            ? { examScore: Math.max(cur?.examScore ?? 0, compact.e) }
            : {}),
          ...(typeof compact.l === 'boolean'
            ? { examLocked: Boolean(cur?.examLocked || compact.l) }
            : {}),
          updatedAt: cur?.updatedAt || new Date().toISOString(),
        };
      }
      localStorage.setItem(IQRO_SCORES_KEY, JSON.stringify(mergedScores));
      changed = true;
    }

    if (typeof cloud.quizXp === 'number') {
      const localXp = Number(localStorage.getItem('quran_quiz_xp')) || 0;
      if (cloud.quizXp > localXp) {
        localStorage.setItem('quran_quiz_xp', String(cloud.quizXp));
        changed = true;
      }
    }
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
        changed = true;
      }
    }
    const mergedBm = Array.from(byNumber.values()).sort((a, b) => a.number - b.number);
    localStorage.setItem('quran_bookmarks', JSON.stringify(mergedBm));
  }

  if (changed && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('iqro-sync-updated'));
    window.dispatchEvent(new Event(IQRO_SCORES_EVENT));
    window.dispatchEvent(new Event('quran-reading-progress-updated'));
  }

  // Push merged snapshot back if local had newer/extra items or summary doc didn't exist yet
  await syncLocalStateToCloud(user);
}
