import {
  deleteDriveFile,
  downloadDriveFileBlob,
  downloadDriveFileJson,
  DriveSyncFile,
  findDriveFileByNameInFolder,
  findOrCreateDriveFolder,
  listDriveFilesInFolder,
  safeHttpsUrl,
  uploadDriveMultipartFile,
} from './googleWorkspaceApi';
import { BookmarkedAyah } from '../contexts/BookmarkContext';
import { IQRO_SCORES_EVENT, IQRO_SCORES_KEY, IqroScoresStore } from '../utils/iqroScores';
import {
  getOfflineRecordingBlob,
  listOfflineRecordings,
  OfflineRecordingMeta,
  RecordingSource,
  saveRecordingOffline,
  updateOfflineRecordingDriveMeta,
} from '../utils/offlineRecordingStore';
import { SETORAN_HISTORY_EVENT, SetoranHistoryItem } from '../utils/setoranHistory';
import { SETORAN_SURAH_SCORES_EVENT, SetoranSurahScoreMap } from '../utils/setoranSurahScores';
import { LAST_SYNC_AT_KEY, SYNC_UPDATED_EVENT } from './syncService';

export const DRIVE_ROOT_FOLDER_NAME = 'IQRO QURAN';
export const DRIVE_RECORDINGS_FOLDER_NAME = 'Voice Recordings';
export const DRIVE_PROGRESS_FILE_NAME = 'iqro-quran-reading-progress.json';

export interface DriveReadingProgressBackup {
  schemaVersion: 1;
  app: 'IQRO QURAN Digital';
  exportedAt: string;
  studentName: string;
  readSurahs: number[];
  readingActivity: Record<string, number>;
  dailyGoal: { unit: 'pages' | 'surahs'; target: number };
  quizXp: number;
  bookmarks: BookmarkedAyah[];
  iqroProgress: Record<string, boolean>;
  iqroCompletedPages: Record<string, boolean>;
  iqroLastPages: Record<string, number>;
  iqroScores: IqroScoresStore;
  setoranSurahScores: SetoranSurahScoreMap;
  setoranHistory: SetoranHistoryItem[];
}

export interface LocalProgressSummary {
  readSurahsCount: number;
  iqroCompletedPagesCount: number;
  iqroCompletedItemsCount: number;
  bookmarksCount: number;
  setoranSurahsCount: number;
  quizXp: number;
  localRecordingsCount: number;
  unsyncedRecordingsCount: number;
}

export interface DriveSyncInventory {
  rootFolder: DriveSyncFile;
  recordingsFolder: DriveSyncFile;
  progressFile: DriveSyncFile | null;
  remoteProgressPreview: DriveReadingProgressBackup | null;
  remoteRecordings: DriveSyncFile[];
  localRecordings: OfflineRecordingMeta[];
  unsyncedLocalRecordings: OfflineRecordingMeta[];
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

function sanitizeString(value: unknown, maxLen: number, fallback = ''): string {
  const str = typeof value === 'string' ? value.trim() : fallback;
  return str.slice(0, maxLen);
}

function sanitizeInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function buildLocalDriveProgressBackup(): DriveReadingProgressBackup {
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
  ).sort((a, b) => a - b);

  const rawActivity = readJsonLocal<Record<string, unknown>>('quran_reading_activity', {});
  const readingActivity: Record<string, number> = {};
  if (rawActivity && typeof rawActivity === 'object') {
    for (const [dateKey, count] of Object.entries(rawActivity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        const val = sanitizeInt(count, 0, 5000, 0);
        if (val > 0) readingActivity[dateKey] = val;
      }
    }
  }

  const rawGoal = readJsonLocal<{ unit?: string; target?: number }>('quran_daily_goal', {});
  const dailyGoal: { unit: 'pages' | 'surahs'; target: number } = {
    unit: rawGoal?.unit === 'pages' ? 'pages' : 'surahs',
    target: sanitizeInt(rawGoal?.target, 1, 200, 1),
  };

  const quizXp = sanitizeInt(
    typeof window !== 'undefined' ? localStorage.getItem('quran_quiz_xp') : 0,
    0,
    1_000_000,
    0
  );

  const rawBookmarks = readJsonLocal<BookmarkedAyah[]>('quran_bookmarks', []);
  const bookmarks = Array.isArray(rawBookmarks)
    ? rawBookmarks
        .filter((bm) => bm && typeof bm.number === 'number' && bm.number >= 1)
        .slice(0, 300)
    : [];

  const rawIqroProgress = readJsonLocal<Record<string, unknown>>('iqro_progress', {});
  const iqroProgress: Record<string, boolean> = {};
  if (rawIqroProgress && typeof rawIqroProgress === 'object') {
    for (const [k, v] of Object.entries(rawIqroProgress)) {
      if (Boolean(v) && k.length <= 48) {
        iqroProgress[k] = true;
      }
    }
  }

  const rawIqroPages = readJsonLocal<Record<string, unknown>>('iqro_completed_pages_v1', {});
  const iqroCompletedPages: Record<string, boolean> = {};
  if (rawIqroPages && typeof rawIqroPages === 'object') {
    for (const [k, v] of Object.entries(rawIqroPages)) {
      if (Boolean(v) && k.length <= 24) {
        iqroCompletedPages[k] = true;
      }
    }
  }

  const rawLastPages = readJsonLocal<Record<string, unknown>>('iqro_last_page_v1', {});
  const iqroLastPages: Record<string, number> = {};
  if (rawLastPages && typeof rawLastPages === 'object') {
    for (const [k, v] of Object.entries(rawLastPages)) {
      if (k.length <= 12) {
        iqroLastPages[k] = sanitizeInt(v, 0, 200, 0);
      }
    }
  }

  const iqroScores = readJsonLocal<IqroScoresStore>(IQRO_SCORES_KEY, {});
  const setoranSurahScores = readJsonLocal<SetoranSurahScoreMap>('setoran_surah_scores_v1', {});
  const setoranHistory = readJsonLocal<SetoranHistoryItem[]>('iqro_setoran_history_v1', []);

  return {
    schemaVersion: 1,
    app: 'IQRO QURAN Digital',
    exportedAt: new Date().toISOString(),
    studentName,
    readSurahs,
    readingActivity,
    dailyGoal,
    quizXp,
    bookmarks,
    iqroProgress,
    iqroCompletedPages,
    iqroLastPages,
    iqroScores: iqroScores && typeof iqroScores === 'object' ? iqroScores : {},
    setoranSurahScores:
      setoranSurahScores && typeof setoranSurahScores === 'object' ? setoranSurahScores : {},
    setoranHistory: Array.isArray(setoranHistory) ? setoranHistory.slice(0, 20) : [],
  };
}

export function getLocalProgressSummary(
  inventory?: Pick<DriveSyncInventory, 'localRecordings' | 'unsyncedLocalRecordings'> | null
): LocalProgressSummary {
  const backup = buildLocalDriveProgressBackup();
  const localRecs = inventory?.localRecordings ?? listOfflineRecordings();
  const unsyncedRecs =
    inventory?.unsyncedLocalRecordings ?? localRecs.filter((rec) => !rec.driveFileId);

  return {
    readSurahsCount: backup.readSurahs.length,
    iqroCompletedPagesCount: Object.values(backup.iqroCompletedPages).filter(Boolean).length,
    iqroCompletedItemsCount: Object.values(backup.iqroProgress).filter(Boolean).length,
    bookmarksCount: backup.bookmarks.length,
    setoranSurahsCount: Object.keys(backup.setoranSurahScores).length,
    quizXp: backup.quizXp,
    localRecordingsCount: localRecs.length,
    unsyncedRecordingsCount: unsyncedRecs.length,
  };
}

async function ensureAppFolders(accessToken: string): Promise<{
  rootFolder: DriveSyncFile;
  recordingsFolder: DriveSyncFile;
}> {
  const rootFolder = await findOrCreateDriveFolder(accessToken, DRIVE_ROOT_FOLDER_NAME);
  const recordingsFolder = await findOrCreateDriveFolder(
    accessToken,
    DRIVE_RECORDINGS_FOLDER_NAME,
    rootFolder.id
  );
  return { rootFolder, recordingsFolder };
}

export async function fetchDriveSyncInventory(
  accessToken: string
): Promise<DriveSyncInventory> {
  const { rootFolder, recordingsFolder } = await ensureAppFolders(accessToken);

  const [progressFile, remoteRecordingsRaw] = await Promise.all([
    findDriveFileByNameInFolder(accessToken, rootFolder.id, DRIVE_PROGRESS_FILE_NAME),
    listDriveFilesInFolder(accessToken, recordingsFolder.id, 100),
  ]);

  let remoteProgressPreview: DriveReadingProgressBackup | null = null;
  if (progressFile) {
    try {
      const parsed = await downloadDriveFileJson<DriveReadingProgressBackup>(
        accessToken,
        progressFile.id
      );
      if (parsed && typeof parsed === 'object') {
        remoteProgressPreview = parsed;
      }
    } catch {
      remoteProgressPreview = null;
    }
  }

  const remoteRecordings = remoteRecordingsRaw.filter(
    (f) =>
      f.mimeType?.startsWith('audio/') ||
      f.mimeType === 'video/webm' ||
      /\.(webm|m4a|mp3|ogg|wav)$/i.test(f.name)
  );

  // Reconcile local recording Drive IDs against remote files
  const remoteByLocalId = new Map<string, DriveSyncFile>();
  const remoteById = new Map<string, DriveSyncFile>();
  const remoteByName = new Map<string, DriveSyncFile>();
  for (const rf of remoteRecordings) {
    remoteById.set(rf.id, rf);
    remoteByName.set(rf.name, rf);
    const localId = rf.appProperties?.iqroLocalId;
    if (localId) {
      remoteByLocalId.set(localId, rf);
    }
  }

  const rawLocal = listOfflineRecordings();
  const localRecordings: OfflineRecordingMeta[] = rawLocal.map((rec) => {
    const matched =
      (rec.driveFileId ? remoteById.get(rec.driveFileId) : undefined) ||
      remoteByLocalId.get(rec.id) ||
      remoteByName.get(rec.fileName);

    if (matched) {
      if (rec.driveFileId !== matched.id || (!rec.driveWebViewLink && matched.webViewLink)) {
        const updated = updateOfflineRecordingDriveMeta(rec.id, {
          driveFileId: matched.id,
          driveWebViewLink: safeHttpsUrl(matched.webViewLink) || undefined,
          driveSyncedAt: matched.modifiedTime || rec.driveSyncedAt || new Date().toISOString(),
        });
        if (updated) return updated;
      }
      return rec;
    }
    return rec;
  });

  const unsyncedLocalRecordings = localRecordings.filter(
    (rec) => !rec.driveFileId || !remoteById.has(rec.driveFileId)
  );

  return {
    rootFolder,
    recordingsFolder,
    progressFile,
    remoteProgressPreview,
    remoteRecordings,
    localRecordings,
    unsyncedLocalRecordings,
  };
}

export async function syncReadingProgressToDrive(
  accessToken: string,
  existingRootFolderId?: string
): Promise<{ file: DriveSyncFile; backup: DriveReadingProgressBackup }> {
  const rootFolder = existingRootFolderId
    ? { id: existingRootFolderId, name: DRIVE_ROOT_FOLDER_NAME, mimeType: 'application/vnd.google-apps.folder' }
    : await findOrCreateDriveFolder(accessToken, DRIVE_ROOT_FOLDER_NAME);

  const existingFile = await findDriveFileByNameInFolder(
    accessToken,
    rootFolder.id,
    DRIVE_PROGRESS_FILE_NAME
  );

  const backup = buildLocalDriveProgressBackup();
  const file = await uploadDriveMultipartFile(accessToken, {
    name: DRIVE_PROGRESS_FILE_NAME,
    mimeType: 'application/json',
    data: JSON.stringify(backup, null, 2),
    folderId: rootFolder.id,
    existingFileId: existingFile?.id,
    description: 'IQRO QURAN Digital - Reading Progress, Bookmarks & Scores Backup',
    appProperties: {
      iqroType: 'reading_progress',
      schemaVersion: '1',
    },
  });

  try {
    localStorage.setItem(LAST_SYNC_AT_KEY, backup.exportedAt);
    window.dispatchEvent(new Event(SYNC_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }

  return { file, backup };
}

export async function restoreReadingProgressFromDrive(
  accessToken: string,
  fileId: string
): Promise<DriveReadingProgressBackup> {
  const parsed = await downloadDriveFileJson<Partial<DriveReadingProgressBackup>>(
    accessToken,
    fileId
  );
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid progress backup file in Google Drive.');
  }

  if (parsed.studentName && !localStorage.getItem('user_name_for_certificate')) {
    localStorage.setItem(
      'user_name_for_certificate',
      sanitizeString(parsed.studentName, 120)
    );
  }

  if (Array.isArray(parsed.readSurahs)) {
    const localSurahs = readJsonLocal<number[]>('quran_surahs_read', []);
    const merged = Array.from(
      new Set([
        ...(Array.isArray(localSurahs) ? localSurahs : []),
        ...parsed.readSurahs
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114),
      ])
    ).sort((a, b) => a - b);
    localStorage.setItem('quran_surahs_read', JSON.stringify(merged));
  }

  if (parsed.readingActivity && typeof parsed.readingActivity === 'object') {
    const localAct = readJsonLocal<Record<string, number>>('quran_reading_activity', {});
    const mergedAct: Record<string, number> = { ...localAct };
    for (const [k, v] of Object.entries(parsed.readingActivity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
        const val = sanitizeInt(v, 0, 5000, 0);
        mergedAct[k] = Math.max(mergedAct[k] ?? 0, val);
      }
    }
    localStorage.setItem('quran_reading_activity', JSON.stringify(mergedAct));
  }

  if (parsed.dailyGoal && typeof parsed.dailyGoal === 'object') {
    const unit = parsed.dailyGoal.unit === 'pages' ? 'pages' : 'surahs';
    const target = sanitizeInt(parsed.dailyGoal.target, 1, 200, 1);
    localStorage.setItem('quran_daily_goal', JSON.stringify({ unit, target }));
  }

  if (typeof parsed.quizXp === 'number') {
    const localXp = Number(localStorage.getItem('quran_quiz_xp')) || 0;
    localStorage.setItem(
      'quran_quiz_xp',
      String(Math.max(localXp, sanitizeInt(parsed.quizXp, 0, 1_000_000, 0)))
    );
  }

  if (Array.isArray(parsed.bookmarks)) {
    const localBm = readJsonLocal<BookmarkedAyah[]>('quran_bookmarks', []);
    const byNumber = new Map<number, BookmarkedAyah>();
    for (const bm of Array.isArray(localBm) ? localBm : []) {
      if (bm && typeof bm.number === 'number') byNumber.set(bm.number, bm);
    }
    for (const bm of parsed.bookmarks) {
      if (bm && typeof bm.number === 'number' && !byNumber.has(bm.number)) {
        byNumber.set(bm.number, bm);
      }
    }
    localStorage.setItem(
      'quran_bookmarks',
      JSON.stringify(Array.from(byNumber.values()).sort((a, b) => a.number - b.number))
    );
  }

  if (parsed.iqroProgress && typeof parsed.iqroProgress === 'object') {
    const localProg = readJsonLocal<Record<string, boolean>>('iqro_progress', {});
    const mergedProg: Record<string, boolean> = { ...localProg };
    for (const [k, v] of Object.entries(parsed.iqroProgress)) {
      if (Boolean(v) && k.length <= 48) mergedProg[k] = true;
    }
    localStorage.setItem('iqro_progress', JSON.stringify(mergedProg));
  }

  if (parsed.iqroCompletedPages && typeof parsed.iqroCompletedPages === 'object') {
    const localPages = readJsonLocal<Record<string, boolean>>('iqro_completed_pages_v1', {});
    const mergedPages: Record<string, boolean> = { ...localPages };
    for (const [k, v] of Object.entries(parsed.iqroCompletedPages)) {
      if (Boolean(v) && k.length <= 24) mergedPages[k] = true;
    }
    localStorage.setItem('iqro_completed_pages_v1', JSON.stringify(mergedPages));
  }

  if (parsed.iqroLastPages && typeof parsed.iqroLastPages === 'object') {
    const localLast = readJsonLocal<Record<string, number>>('iqro_last_page_v1', {});
    const mergedLast: Record<string, number> = { ...localLast };
    for (const [k, v] of Object.entries(parsed.iqroLastPages)) {
      if (k.length <= 12) {
        mergedLast[k] = Math.max(mergedLast[k] ?? 0, sanitizeInt(v, 0, 200, 0));
      }
    }
    localStorage.setItem('iqro_last_page_v1', JSON.stringify(mergedLast));
  }

  if (parsed.iqroScores && typeof parsed.iqroScores === 'object') {
    const localScores = readJsonLocal<IqroScoresStore>(IQRO_SCORES_KEY, {});
    const mergedScores: IqroScoresStore = { ...localScores };
    for (const [pageKey, entry] of Object.entries(parsed.iqroScores)) {
      if (!entry || typeof entry !== 'object') continue;
      const cur = mergedScores[pageKey];
      mergedScores[pageKey] = {
        ...cur,
        ...entry,
        ...(typeof entry.practiceScore === 'number'
          ? { practiceScore: Math.max(cur?.practiceScore ?? 0, entry.practiceScore) }
          : {}),
        ...(typeof entry.examScore === 'number'
          ? { examScore: Math.max(cur?.examScore ?? 0, entry.examScore) }
          : {}),
        ...(cur?.examLocked || entry.examLocked ? { examLocked: true } : {}),
        updatedAt: entry.updatedAt || cur?.updatedAt || new Date().toISOString(),
      };
    }
    localStorage.setItem(IQRO_SCORES_KEY, JSON.stringify(mergedScores));
  }

  if (parsed.setoranSurahScores && typeof parsed.setoranSurahScores === 'object') {
    const localSetoran = readJsonLocal<SetoranSurahScoreMap>('setoran_surah_scores_v1', {});
    const mergedSetoran: SetoranSurahScoreMap = { ...localSetoran };
    for (const [surahKey, ayahsMap] of Object.entries(parsed.setoranSurahScores)) {
      if (!ayahsMap || typeof ayahsMap !== 'object') continue;
      const curSurah = mergedSetoran[surahKey] || {};
      const nextSurah = { ...curSurah };
      for (const [ayahKey, entry] of Object.entries(ayahsMap)) {
        if (!entry || typeof entry !== 'object' || typeof entry.score !== 'number') continue;
        const prev = nextSurah[ayahKey];
        if (!prev || entry.score >= prev.score) {
          nextSurah[ayahKey] = entry;
        }
      }
      mergedSetoran[surahKey] = nextSurah;
    }
    localStorage.setItem('setoran_surah_scores_v1', JSON.stringify(mergedSetoran));
  }

  if (Array.isArray(parsed.setoranHistory)) {
    const localHist = readJsonLocal<SetoranHistoryItem[]>('iqro_setoran_history_v1', []);
    const byId = new Map<string, SetoranHistoryItem>();
    for (const item of [...(Array.isArray(localHist) ? localHist : []), ...parsed.setoranHistory]) {
      if (item && typeof item.id === 'string' && typeof item.score === 'number') {
        byId.set(item.id, item);
      }
    }
    const mergedHist = Array.from(byId.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
    localStorage.setItem('iqro_setoran_history_v1', JSON.stringify(mergedHist));
  }

  try {
    localStorage.setItem(LAST_SYNC_AT_KEY, new Date().toISOString());
    window.dispatchEvent(new Event(SYNC_UPDATED_EVENT));
    window.dispatchEvent(new Event(IQRO_SCORES_EVENT));
    window.dispatchEvent(new Event('quran-reading-progress-updated'));
    window.dispatchEvent(new Event(SETORAN_SURAH_SCORES_EVENT));
    window.dispatchEvent(new Event(SETORAN_HISTORY_EVENT));
  } catch {
    // Ignore storage/event errors
  }

  return buildLocalDriveProgressBackup();
}

export async function syncLocalRecordingToDrive(
  accessToken: string,
  recMeta: OfflineRecordingMeta,
  recordingsFolderIdOverride?: string
): Promise<DriveSyncFile> {
  const blob = await getOfflineRecordingBlob(recMeta.id);
  if (!blob) {
    throw new Error(`Audio data for "${recMeta.fileName}" was not found locally.`);
  }

  let folderId = recordingsFolderIdOverride;
  if (!folderId) {
    const { recordingsFolder } = await ensureAppFolders(accessToken);
    folderId = recordingsFolder.id;
  }

  const existingRemote = recMeta.driveFileId
    ? { id: recMeta.driveFileId }
    : await findDriveFileByNameInFolder(accessToken, folderId, recMeta.fileName);

  const appProperties: Record<string, string> = {
    iqroLocalId: recMeta.id,
    source: recMeta.source || (recMeta.level > 0 ? 'iqro' : 'rekam'),
    level: String(recMeta.level ?? 0),
  };
  if (recMeta.surahNumber) appProperties.surahNumber = String(recMeta.surahNumber);
  if (recMeta.ayahNumber) appProperties.ayahNumber = String(recMeta.ayahNumber);
  if (typeof recMeta.score === 'number') appProperties.score = String(Math.round(recMeta.score));

  const uploaded = await uploadDriveMultipartFile(accessToken, {
    name: recMeta.fileName,
    mimeType: recMeta.mimeType || blob.type || 'audio/webm',
    data: blob,
    folderId,
    existingFileId: existingRemote?.id,
    description: `IQRO QURAN Voice Recording (${appProperties.source})`,
    appProperties,
  });

  updateOfflineRecordingDriveMeta(recMeta.id, {
    driveFileId: uploaded.id,
    driveWebViewLink: safeHttpsUrl(uploaded.webViewLink) || undefined,
    driveSyncedAt: uploaded.modifiedTime || new Date().toISOString(),
  });

  return uploaded;
}

export async function syncAllVoiceRecordingsToDrive(
  accessToken: string
): Promise<{
  uploadedCount: number;
  skippedCount: number;
  failedCount: number;
  inventory: DriveSyncInventory;
}> {
  const initialInventory = await fetchDriveSyncInventory(accessToken);
  const toUpload = initialInventory.unsyncedLocalRecordings;
  let uploadedCount = 0;
  let failedCount = 0;

  for (const rec of toUpload) {
    try {
      await syncLocalRecordingToDrive(
        accessToken,
        rec,
        initialInventory.recordingsFolder.id
      );
      uploadedCount += 1;
    } catch {
      failedCount += 1;
    }
  }

  const refreshed = await fetchDriveSyncInventory(accessToken);
  try {
    localStorage.setItem(LAST_SYNC_AT_KEY, new Date().toISOString());
    window.dispatchEvent(new Event(SYNC_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }

  return {
    uploadedCount,
    skippedCount: initialInventory.localRecordings.length - toUpload.length,
    failedCount,
    inventory: refreshed,
  };
}

export async function downloadAndSaveDriveRecordingLocally(
  accessToken: string,
  driveFile: DriveSyncFile
): Promise<OfflineRecordingMeta> {
  const blob = await downloadDriveFileBlob(accessToken, driveFile.id);
  const srcRaw = driveFile.appProperties?.source;
  const source: RecordingSource =
    srcRaw === 'setoran' || srcRaw === 'rekam' || srcRaw === 'iqro'
      ? srcRaw
      : 'rekam';
  const level = sanitizeInt(driveFile.appProperties?.level, 0, 6, 0);
  const surahNumber = driveFile.appProperties?.surahNumber
    ? sanitizeInt(driveFile.appProperties.surahNumber, 1, 114, 1)
    : undefined;
  const ayahNumber = driveFile.appProperties?.ayahNumber
    ? sanitizeInt(driveFile.appProperties.ayahNumber, 1, 286, 1)
    : undefined;
  const score = driveFile.appProperties?.score
    ? sanitizeInt(driveFile.appProperties.score, 0, 100, 0)
    : undefined;

  const saved = await saveRecordingOffline({
    blob,
    level,
    pageIndex: 0,
    itemId: `drive_${driveFile.id}`,
    arabicText: '',
    latinText: '',
    score,
    source,
    title: driveFile.name.replace(/\.(webm|m4a|mp3|ogg|wav)$/i, ''),
    surahNumber,
    ayahNumber,
    fileNameOverride: driveFile.name,
  });

  const updated = updateOfflineRecordingDriveMeta(saved.id, {
    driveFileId: driveFile.id,
    driveWebViewLink: safeHttpsUrl(driveFile.webViewLink) || undefined,
    driveSyncedAt: driveFile.modifiedTime || new Date().toISOString(),
  });

  return updated || saved;
}

export async function deleteDriveSyncedFile(
  accessToken: string,
  fileId: string
): Promise<void> {
  await deleteDriveFile(accessToken, fileId);
}
