import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase';

export type GuruNgajiRecordKind = 'classroom' | 'meet' | 'slides' | 'schedule' | 'form';
export type GuruNgajiRecordStatus = 'active' | 'scheduled' | 'completed' | 'archived';
export type GuruNgajiSharedLinkKind =
  | 'classroom'
  | 'meet'
  | 'forms'
  | 'calendar'
  | 'slides'
  | 'drive';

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

export interface GuruNgajiSharedLink {
  linkId: string;
  teacherUid: string;
  kind: GuruNgajiSharedLinkKind;
  title: string;
  description: string;
  externalUrl: string;
  classCode: string;
  scheduleLabel: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  createdAtIso: string;
  updatedAtIso: string;
  syncedToCloud: boolean;
}

export interface SaveTeacherSharedLinkInput {
  teacherUid: string;
  linkId?: string;
  kind: GuruNgajiSharedLinkKind;
  title: string;
  description?: string;
  externalUrl?: string;
  classCode?: string;
  scheduleLabel?: string;
  eventDate?: string;
  startTime?: string;
  endTime?: string;
}

const SHARED_LINKS_CACHE_PREFIX = 'iqro_guru_ngaji_shared_links_v1_';
const STUDENT_TEACHERS_CACHE_PREFIX = 'iqro_guru_ngaji_student_teachers_v1_';
const VALID_SHARED_LINK_KINDS: ReadonlySet<string> = new Set([
  'classroom',
  'meet',
  'forms',
  'calendar',
  'slides',
  'drive',
]);

/**
 * Validates and normalizes an HTTPS URL. Rejects http:, javascript:, data:, and malformed strings.
 */
export function validateHttpsUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1000) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    if (!parsed.hostname || /\s/.test(parsed.hostname)) return '';
    return parsed.toString().slice(0, 1000);
  } catch {
    return '';
  }
}

/**
 * Builds Classroom open URL and display code from either a Classroom invite URL or raw class code.
 */
export function buildClassroomDisplayInfo(rawUrl?: string | null, rawCode?: string | null): {
  openUrl: string;
  classCode: string;
  isDirectUrl: boolean;
} {
  const cleanCode = (rawCode || '').trim().replace(/\s+/g, '').slice(0, 64);
  const validUrl = validateHttpsUrl(rawUrl);
  if (validUrl) {
    return { openUrl: validUrl, classCode: cleanCode, isDirectUrl: true };
  }
  const codeFromRaw = cleanCode || (rawUrl || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return {
    openUrl: 'https://classroom.google.com/',
    classCode: codeFromRaw,
    isDirectUrl: false,
  };
}

/**
 * Converts a Google Forms share/view URL into an iframe-safe embed URL, or returns '' if not a supported Google Forms URL.
 */
export function buildGoogleFormsEmbedUrl(rawUrl?: string | null): string {
  const valid = validateHttpsUrl(rawUrl);
  if (!valid) return '';
  try {
    const parsed = new URL(valid);
    const host = parsed.hostname.toLowerCase();
    if (host !== 'docs.google.com') {
      return '';
    }
    if (!parsed.pathname.includes('/forms/')) return '';
    parsed.searchParams.set('embedded', 'true');
    if (parsed.pathname.endsWith('/edit')) {
      parsed.pathname = parsed.pathname.replace(/\/edit$/, '/viewform');
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Converts a Google Slides share/edit/publish URL into an iframe-safe embed URL, or returns '' if not a supported Slides URL.
 */
export function buildGoogleSlidesEmbedUrl(rawUrl?: string | null): string {
  const valid = validateHttpsUrl(rawUrl);
  if (!valid) return '';
  try {
    const parsed = new URL(valid);
    const host = parsed.hostname.toLowerCase();
    if (host !== 'docs.google.com') return '';
    if (!parsed.pathname.includes('/presentation/')) return '';
    if (parsed.pathname.includes('/pubembed') || parsed.pathname.includes('/embed')) {
      return parsed.toString();
    }
    if (/\/pub\/?$/.test(parsed.pathname)) {
      parsed.pathname = parsed.pathname.replace(/\/pub\/?$/, '/embed');
      parsed.searchParams.set('start', 'false');
      parsed.searchParams.set('loop', 'false');
      parsed.searchParams.set('delayms', '3000');
      return parsed.toString();
    }
    const idMatch = parsed.pathname.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/);
    if (idMatch?.[1]) {
      return `https://docs.google.com/presentation/d/${idMatch[1]}/embed?start=false&loop=false&delayms=3000`;
    }
    return '';
  } catch {
    return '';
  }
}

function formatGoogleCalendarDatePart(dateStr: string, timeStr: string): string {
  const cleanDate = dateStr.trim().replace(/-/g, '');
  if (!/^\d{8}$/.test(cleanDate)) return '';
  const matchTime = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  const hh = matchTime ? matchTime[1].padStart(2, '0') : '09';
  const mm = matchTime ? matchTime[2].padStart(2, '0') : '00';
  return `${cleanDate}T${hh}${mm}00`;
}

/**
 * Generates a standard Google Calendar template URL without any OAuth API calls.
 */
export function buildGoogleCalendarTemplateUrl(params: {
  title: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  description?: string;
  location?: string;
}): string {
  const start = formatGoogleCalendarDatePart(params.eventDate, params.startTime || '09:00');
  const end = formatGoogleCalendarDatePart(params.eventDate, params.endTime || params.startTime || '10:00');
  if (!start || !end) return '';
  const search = new URLSearchParams({
    action: 'TEMPLATE',
    text: (params.title || 'Jadwal Belajar IQRO').trim().slice(0, 200),
    dates: `${start}/${end}`,
  });
  if (params.description?.trim()) {
    search.set('details', params.description.trim().slice(0, 600));
  }
  if (params.location?.trim()) {
    search.set('location', params.location.trim().slice(0, 200));
  }
  return `https://calendar.google.com/calendar/render?${search.toString()}`;
}

function getSharedLinksCacheKey(teacherUid: string): string {
  return `${SHARED_LINKS_CACHE_PREFIX}${sanitizeId(teacherUid)}`;
}

function readLocalSharedLinks(teacherUid: string): GuruNgajiSharedLink[] {
  try {
    const raw = localStorage.getItem(getSharedLinksCacheKey(teacherUid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuruNgajiSharedLink[]) : [];
  } catch {
    return [];
  }
}

function writeLocalSharedLinks(teacherUid: string, links: GuruNgajiSharedLink[]): void {
  try {
    localStorage.setItem(getSharedLinksCacheKey(teacherUid), JSON.stringify(links.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedStudentTeacherUids(studentUid: string): string[] {
  if (!studentUid) return [];
  try {
    const raw = localStorage.getItem(`${STUDENT_TEACHERS_CACHE_PREFIX}${sanitizeId(studentUid)}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(v))
      : [];
  } catch {
    return [];
  }
}

export function saveStudentTeacherUid(studentUid: string, teacherUid: string): string[] {
  const cleanTeacher = teacherUid.trim();
  if (!studentUid || !/^[a-zA-Z0-9_-]{1,128}$/.test(cleanTeacher)) {
    return getSavedStudentTeacherUids(studentUid);
  }
  const existing = getSavedStudentTeacherUids(studentUid);
  const next = Array.from(new Set([cleanTeacher, ...existing])).slice(0, 10);
  try {
    localStorage.setItem(`${STUDENT_TEACHERS_CACHE_PREFIX}${sanitizeId(studentUid)}`, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function removeStudentTeacherUid(studentUid: string, teacherUid: string): string[] {
  const next = getSavedStudentTeacherUids(studentUid).filter((id) => id !== teacherUid);
  try {
    localStorage.setItem(`${STUDENT_TEACHERS_CACHE_PREFIX}${sanitizeId(studentUid)}`, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export async function discoverAssignedTeacherUids(studentUid: string): Promise<string[]> {
  const localUids = getSavedStudentTeacherUids(studentUid);
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified || currentUser.uid !== studentUid) {
    return localUids;
  }
  try {
    const q = query(
      collectionGroup(db, 'students'),
      where('studentUid', '==', studentUid),
      where('status', '==', 'active'),
      limit(20)
    );
    const snap = await getDocs(q);
    const remoteUids = snap.docs
      .map((d) => String(d.data().teacherUid || ''))
      .filter((id) => /^[a-zA-Z0-9_-]{1,128}$/.test(id));
    return Array.from(new Set([...remoteUids, ...localUids]));
  } catch {
    return localUids;
  }
}

export async function listTeacherSharedLinks(
  teacherUid: string
): Promise<{ links: GuruNgajiSharedLink[]; source: 'firestore' | 'local' }> {
  const cleanTeacherUid = teacherUid.trim();
  if (!cleanTeacherUid || !/^[a-zA-Z0-9_-]{1,128}$/.test(cleanTeacherUid)) {
    return { links: [], source: 'local' };
  }
  const localLinks = readLocalSharedLinks(cleanTeacherUid);
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return {
      links: localLinks.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso)),
      source: 'local',
    };
  }
  try {
    const q = query(
      collection(db, 'teachers', cleanTeacherUid, 'sharedLinks'),
      where('teacherUid', '==', cleanTeacherUid),
      limit(100)
    );
    const snap = await getDocs(q);
    const cloudLinks: GuruNgajiSharedLink[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const rawKind = String(data.kind || 'classroom');
      return {
        linkId: String(data.linkId || d.id),
        teacherUid: String(data.teacherUid || cleanTeacherUid),
        kind: (VALID_SHARED_LINK_KINDS.has(rawKind)
          ? rawKind
          : 'classroom') as GuruNgajiSharedLinkKind,
        title: String(data.title || 'Untitled'),
        description: String(data.description || ''),
        externalUrl: validateHttpsUrl(String(data.externalUrl || '')),
        classCode: String(data.classCode || ''),
        scheduleLabel: String(data.scheduleLabel || ''),
        eventDate: String(data.eventDate || ''),
        startTime: String(data.startTime || ''),
        endTime: String(data.endTime || ''),
        createdAtIso: toIsoString(data.createdAt),
        updatedAtIso: toIsoString(data.updatedAt),
        syncedToCloud: true,
      };
    });
    const sorted = cloudLinks.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
    writeLocalSharedLinks(cleanTeacherUid, sorted);
    return { links: sorted, source: 'firestore' };
  } catch (err) {
    console.warn('[GuruNgajiDB] Could not load teacher sharedLinks:', err);
    return {
      links: localLinks.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso)),
      source: 'local',
    };
  }
}

export async function saveTeacherSharedLink(
  input: SaveTeacherSharedLinkInput
): Promise<GuruNgajiSharedLink> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified || currentUser.uid !== input.teacherUid) {
    throw new Error('PERMISSION_DENIED');
  }
  const cleanUrl = input.externalUrl?.trim() ? validateHttpsUrl(input.externalUrl) : '';
  if (input.externalUrl?.trim() && !cleanUrl) {
    throw new Error('INVALID_HTTPS_URL');
  }
  const cleanTitle = input.title.trim().slice(0, 200);
  if (!cleanTitle) {
    throw new Error('TITLE_REQUIRED');
  }
  const isUpdate = Boolean(input.linkId && /^[a-zA-Z0-9_-]{1,128}$/.test(input.linkId));
  const linkId = isUpdate
    ? String(input.linkId)
    : sanitizeId(`${input.kind}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
  const nowIso = new Date().toISOString();

  const item: GuruNgajiSharedLink = {
    linkId,
    teacherUid: currentUser.uid,
    kind: input.kind,
    title: cleanTitle,
    description: (input.description || '').trim().slice(0, 600),
    externalUrl: cleanUrl,
    classCode: (input.classCode || '').trim().slice(0, 64),
    scheduleLabel: (input.scheduleLabel || '').trim().slice(0, 120),
    eventDate: (input.eventDate || '').trim().slice(0, 20),
    startTime: (input.startTime || '').trim().slice(0, 10),
    endTime: (input.endTime || '').trim().slice(0, 10),
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
    syncedToCloud: false,
  };

  const docRef = doc(db, 'teachers', currentUser.uid, 'sharedLinks', linkId);
  if (isUpdate) {
    const existingLocal = readLocalSharedLinks(currentUser.uid).find((l) => l.linkId === linkId);
    await updateDoc(docRef, {
      title: item.title,
      description: item.description,
      externalUrl: item.externalUrl,
      classCode: item.classCode,
      scheduleLabel: item.scheduleLabel,
      eventDate: item.eventDate,
      startTime: item.startTime,
      endTime: item.endTime,
      updatedAt: serverTimestamp(),
    });
    if (existingLocal) {
      item.createdAtIso = existingLocal.createdAtIso;
    }
  } else {
    await setDoc(docRef, {
      linkId: item.linkId,
      teacherUid: item.teacherUid,
      kind: item.kind,
      title: item.title,
      description: item.description,
      externalUrl: item.externalUrl,
      classCode: item.classCode,
      scheduleLabel: item.scheduleLabel,
      eventDate: item.eventDate,
      startTime: item.startTime,
      endTime: item.endTime,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  item.syncedToCloud = true;

  const rest = readLocalSharedLinks(currentUser.uid).filter((l) => l.linkId !== linkId);
  writeLocalSharedLinks(currentUser.uid, [item, ...rest]);
  return item;
}

export async function deleteTeacherSharedLink(
  teacherUid: string,
  linkId: string
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified || currentUser.uid !== teacherUid) {
    throw new Error('PERMISSION_DENIED');
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(linkId)) return;
  await deleteDoc(doc(db, 'teachers', teacherUid, 'sharedLinks', linkId));
  const remaining = readLocalSharedLinks(teacherUid).filter((l) => l.linkId !== linkId);
  writeLocalSharedLinks(teacherUid, remaining);
}

