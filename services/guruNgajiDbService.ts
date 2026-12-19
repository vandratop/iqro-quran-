import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';

export type GuruNgajiRecordKind = 'classroom' | 'meet' | 'slides' | 'schedule' | 'form';
export type GuruNgajiRecordStatus = 'active' | 'scheduled' | 'completed' | 'archived';

export interface GuruNgajiRecord {
  recordId: string;
  uid: string;
  kind: GuruNgajiRecordKind;
  title: string;
  subtitle: string;
  externalId: string;
  externalUrl: string;
  status: GuruNgajiRecordStatus;
  createdAtIso: string;
  updatedAtIso: string;
  syncedToCloud: boolean;
}

export interface SaveGuruNgajiRecordInput {
  kind: GuruNgajiRecordKind;
  title: string;
  subtitle?: string;
  externalId?: string;
  externalUrl?: string;
  status?: GuruNgajiRecordStatus;
  dayLabel?: string;
  timeRange?: string;
}

const LOCAL_CACHE_PREFIX = 'iqro_guru_ngaji_records_v1_';
const MAX_LOCAL_RECORDS = 100;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  return (cleaned || `rec_${Date.now()}`).slice(0, 120);
}

function safeUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (/^https:\/\//i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  return '';
}

function getCacheKey(uidOrEmail?: string | null): string {
  const raw = (uidOrEmail || auth.currentUser?.uid || auth.currentUser?.email || 'guest')
    .trim()
    .toLowerCase();
  return `${LOCAL_CACHE_PREFIX}${raw.replace(/[^a-z0-9_-]/g, '_')}`;
}

function readLocalRecords(cacheKey: string): GuruNgajiRecord[] {
  try {
    const raw = localStorage.getItem(cacheKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuruNgajiRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(cacheKey: string, records: GuruNgajiRecord[]): void {
  try {
    localStorage.setItem(cacheKey, JSON.stringify(records.slice(0, MAX_LOCAL_RECORDS)));
  } catch {
    // Ignore storage quota errors
  }
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string' && val.trim()) return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as any).toDate === 'function') {
    try {
      return (val as any).toDate().toISOString();
    } catch {
      // ignore
    }
  }
  return new Date().toISOString();
}

export async function listUserGuruNgajiRecords(
  uidOverride?: string | null
): Promise<{ records: GuruNgajiRecord[]; source: 'firestore' | 'local' }> {
  const currentUser = auth.currentUser;
  const uid = uidOverride || currentUser?.uid || null;
  const cacheKey = getCacheKey(uid || currentUser?.email);
  const localRecords = readLocalRecords(cacheKey);

  if (!currentUser || !uid || !currentUser.emailVerified || uid !== currentUser.uid) {
    return {
      records: localRecords.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso)),
      source: 'local',
    };
  }

  try {
    const colRef = collection(db, 'users', uid, 'guruNgajiRecords');
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    const cloudRecords: GuruNgajiRecord[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        recordId: String(data.recordId || d.id),
        uid: String(data.uid || uid),
        kind: (['classroom', 'meet', 'slides', 'schedule', 'form'].includes(String(data.kind))
          ? String(data.kind)
          : 'classroom') as GuruNgajiRecordKind,
        title: String(data.title || 'Untitled'),
        subtitle: String(data.subtitle || ''),
        externalId: String(data.externalId || ''),
        externalUrl: safeUrl(String(data.externalUrl || '')),
        status: (['active', 'scheduled', 'completed', 'archived'].includes(String(data.status))
          ? String(data.status)
          : 'active') as GuruNgajiRecordStatus,
        createdAtIso: toIsoString(data.createdAt),
        updatedAtIso: toIsoString(data.updatedAt),
        syncedToCloud: true,
      };
    });

    // Keep any unsynced local-only records merged at top
    const cloudIds = new Set(cloudRecords.map((r) => r.recordId));
    const merged = [
      ...cloudRecords,
      ...localRecords.filter((r) => !r.syncedToCloud && !cloudIds.has(r.recordId)),
    ].sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    writeLocalRecords(cacheKey, merged);
    return { records: merged, source: 'firestore' };
  } catch (err) {
    console.warn('[GuruNgajiDB] Could not load Firestore records, using local cache:', err);
    return {
      records: localRecords.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso)),
      source: 'local',
    };
  }
}

export async function saveGuruNgajiRecord(
  input: SaveGuruNgajiRecordInput
): Promise<GuruNgajiRecord> {
  const currentUser = auth.currentUser;
  const uid = currentUser?.uid || 'local_user';
  const cacheKey = getCacheKey(currentUser?.uid || currentUser?.email);
  const recordId = sanitizeId(
    input.externalId ? `${input.kind}_${input.externalId}` : `${input.kind}_${Date.now()}`
  );
  const nowIso = new Date().toISOString();

  const record: GuruNgajiRecord = {
    recordId,
    uid,
    kind: input.kind,
    title: input.title.trim().slice(0, 200) || 'Untitled',
    subtitle: (input.subtitle || '').trim().slice(0, 300),
    externalId: (input.externalId || '').trim().slice(0, 200),
    externalUrl: safeUrl(input.externalUrl),
    status: input.status || (input.kind === 'schedule' ? 'scheduled' : 'active'),
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
    syncedToCloud: false,
  };

  if (currentUser && currentUser.emailVerified) {
    try {
      const ref = doc(db, 'users', currentUser.uid, 'guruNgajiRecords', recordId);
      await setDoc(ref, {
        recordId: record.recordId,
        uid: currentUser.uid,
        kind: record.kind,
        title: record.title,
        subtitle: record.subtitle,
        externalId: record.externalId,
        externalUrl: record.externalUrl,
        status: record.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      record.syncedToCloud = true;

      // Mirror schedule & scheduled meet items into teacher's shared teachingSchedule if active teacher
      if (input.kind === 'schedule' || (input.kind === 'meet' && input.dayLabel)) {
        try {
          const scheduleRef = doc(db, 'teachers', currentUser.uid, 'teachingSchedule', recordId);
          await setDoc(scheduleRef, {
            teacherUid: currentUser.uid,
            title: record.title.slice(0, 160),
            dayLabel: (input.dayLabel || nowIso.slice(0, 10)).slice(0, 60),
            timeRange: (input.timeRange || 'Flexible').slice(0, 60),
            meetLink: record.externalUrl.slice(0, 300),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-teacher accounts cannot write to /teachers/{uid}/teachingSchedule — safely ignore
        }
      }
    } catch (err) {
      console.warn('[GuruNgajiDB] Firestore write failed, saved to local cache:', err);
    }
  }

  const existing = readLocalRecords(cacheKey).filter((r) => r.recordId !== recordId);
  writeLocalRecords(cacheKey, [record, ...existing]);
  return record;
}

export async function deleteGuruNgajiRecord(recordId: string): Promise<void> {
  const currentUser = auth.currentUser;
  const cacheKey = getCacheKey(currentUser?.uid || currentUser?.email);
  const remaining = readLocalRecords(cacheKey).filter((r) => r.recordId !== recordId);
  writeLocalRecords(cacheKey, remaining);

  if (currentUser && currentUser.emailVerified) {
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'guruNgajiRecords', recordId));
    } catch (err) {
      console.warn('[GuruNgajiDB] Firestore delete skipped:', err);
    }
  }
}
