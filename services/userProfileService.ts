import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

export type UserGender = 'Laki-laki' | 'Perempuan' | 'male' | 'female' | '';
export type UserDirectoryRole =
  | 'siswa'
  | 'santri'
  | 'guru'
  | 'teacher'
  | 'guru_admin'
  | 'kepala_sekolah'
  | 'ustadz'
  | 'ustadzah'
  | 'admin';
export type UserDirectoryStatus = 'active' | 'aktif' | 'pending' | 'rejected' | 'suspended';
export type TeacherStudentRelationStatus = 'pending' | 'active' | 'rejected' | 'inactive';

export type TeachingPlaceType = 'Private' | 'TPA' | 'School' | 'University';
export type TeachingModeOption = 'online' | 'offline' | 'both' | '';
export type ScheduleDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface TeachingExperienceItem {
  placeType: TeachingPlaceType;
  institution: string;
}

export interface TeachingScheduleSlot {
  mode: 'Online' | 'Offline';
  day: ScheduleDay;
  timeSlot: string;
}

export const SCHEDULE_DAYS: readonly ScheduleDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const SCHEDULE_TIME_SLOTS: readonly string[] = [
  '05:00 - 06:30',
  '07:00 - 08:30',
  '09:00 - 10:30',
  '13:00 - 14:30',
  '15:30 - 17:00',
  '18:30 - 20:00',
  '20:00 - 21:30',
];

export const MAX_PHOTO_DATA_URL_LENGTH = 120000;
export const MAX_TEACHING_EXPERIENCES = 20;
export const MAX_TEACHING_SCHEDULES = 20;

export interface UserDirectoryProfile {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  photoURL: string;
  gender: UserGender;
  city: string;
  country: string;
  whatsapp: string;
  role: UserDirectoryRole;
  status: UserDirectoryStatus;
  lastEducation?: string;
  hasCertificate?: 'yes' | 'no' | '';
  certificateInstitution?: string;
  teachingExperiences?: TeachingExperienceItem[];
  teachingMode?: TeachingModeOption;
  teachingSchedules?: TeachingScheduleSlot[];
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CreateUserProfileInput {
  uid: string;
  username: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  gender: UserGender;
  city: string;
  country: string;
  whatsapp?: string;
  role: 'siswa' | 'guru_admin' | 'guru';
}

export interface UpdateUserProfilePatch {
  username?: string;
  displayName?: string;
  photoURL?: string;
  gender?: UserGender;
  city?: string;
  country?: string;
  whatsapp?: string;
  lastEducation?: string;
  hasCertificate?: 'yes' | 'no' | '';
  certificateInstitution?: string;
  teachingExperiences?: TeachingExperienceItem[];
  teachingMode?: TeachingModeOption;
  teachingSchedules?: TeachingScheduleSlot[];
}

export interface TeacherStudentRelation {
  teacherUid: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  studentUsername: string;
  status: TeacherStudentRelationStatus;
  assignedBy: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface TeacherRatingRecord {
  teacherUid: string;
  studentUid: string;
  stars: number;
  updatedAtIso: string;
}

export interface TeacherRatingSummary {
  average: number;
  count: number;
  myRating: number;
}

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export const COUNTRY_OPTIONS: readonly string[] = [
  'Indonesia',
  'Malaysia',
  'Singapura',
  'Brunei Darussalam',
  'Saudi Arabia',
  'Uni Emirat Arab',
  'Turki',
  'Mesir',
  'United Kingdom',
  'United States',
  'Australia',
  'Japan',
  'Russia',
  'Germany',
  'Netherlands',
  'Thailand',
  'Philippines',
  'India',
  'Pakistan',
  'Bangladesh',
  'Nigeria',
  'Morocco',
  'Lainnya / Other',
];

export const TEACHER_ROLE_LIST: readonly UserDirectoryRole[] = [
  'guru',
  'teacher',
  'guru_admin',
  'kepala_sekolah',
  'ustadz',
  'ustadzah',
  'admin',
];

export function normalizeUsername(raw: string): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 32);
  return cleaned;
}

export function formatUsernameHandle(raw?: string | null): string {
  const clean = normalizeUsername(raw || '');
  return clean ? `@${clean}` : '';
}

export function sanitizeWhatsapp(raw: string): string {
  return (raw || '').trim().replace(/[^0-9+\-\s()]/g, '').slice(0, 32);
}

export function validateWhatsappForRole(role: string, whatsapp: string): boolean {
  const digits = sanitizeWhatsapp(whatsapp).replace(/\D/g, '');
  if (isTeacherRoleValue(role)) {
    return digits.length >= 8 && digits.length <= 20;
  }
  return digits.length === 0 || (digits.length >= 8 && digits.length <= 20);
}

export function isTeacherRoleValue(role?: string | null): boolean {
  const r = (role || '').trim().toLowerCase();
  return (
    r === 'guru' ||
    r === 'teacher' ||
    r === 'guru_admin' ||
    r === 'kepala_sekolah' ||
    r === 'ustadz' ||
    r === 'ustadzah' ||
    r === 'admin'
  );
}

export function normalizeGenderCategory(raw?: string | null): 'male' | 'female' | '' {
  const g = (raw || '').trim().toLowerCase();
  if (g === 'laki-laki' || g === 'male' || g === 'pria') return 'male';
  if (g === 'perempuan' || g === 'female' || g === 'wanita') return 'female';
  return '';
}

/**
 * Female teacher profile photos are protected from male viewers (and viewers without gender set).
 */
export function canViewerSeeTeacherPhoto(
  viewerGender?: string | null,
  teacherGender?: string | null
): boolean {
  const tGender = normalizeGenderCategory(teacherGender);
  if (tGender !== 'female') return true;
  return normalizeGenderCategory(viewerGender) === 'female';
}

/**
 * Male students (santri) may only select male teachers (ustadz).
 * Female students (santriwati) may only select female teachers (ustadzah).
 */
export function canStudentSelectTeacher(
  studentGender?: string | null,
  teacherGender?: string | null
): { allowed: boolean; reason?: 'GENDER_REQUIRED' | 'MISMATCH_MALE' | 'MISMATCH_FEMALE' } {
  const sGender = normalizeGenderCategory(studentGender);
  const tGender = normalizeGenderCategory(teacherGender);
  if (!sGender) return { allowed: false, reason: 'GENDER_REQUIRED' };
  if (sGender === 'male' && tGender !== 'male') {
    return { allowed: false, reason: 'MISMATCH_MALE' };
  }
  if (sGender === 'female' && tGender !== 'female') {
    return { allowed: false, reason: 'MISMATCH_FEMALE' };
  }
  return { allowed: true };
}

export function sanitizePhotoUrlValue(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > MAX_PHOTO_DATA_URL_LENGTH) return '';
  if (/^https:\/\/.+/i.test(trimmed) && trimmed.length <= 500) {
    return trimmed;
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeTeachingExperiences(raw: unknown): TeachingExperienceItem[] {
  if (!Array.isArray(raw)) return [];
  const allowed: ReadonlySet<string> = new Set(['Private', 'TPA', 'School', 'University']);
  return raw
    .slice(0, MAX_TEACHING_EXPERIENCES)
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const rawType = String(obj.placeType || 'Private');
      const placeType: TeachingPlaceType = allowed.has(rawType)
        ? (rawType as TeachingPlaceType)
        : 'Private';
      const institution = String(obj.institution || '').trim().slice(0, 140);
      return { placeType, institution };
    });
}

export function sanitizeTeachingSchedules(raw: unknown): TeachingScheduleSlot[] {
  if (!Array.isArray(raw)) return [];
  const allowedDays = new Set<string>(SCHEDULE_DAYS);
  return raw
    .slice(0, MAX_TEACHING_SCHEDULES)
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const mode: 'Online' | 'Offline' = String(obj.mode || 'Online') === 'Offline' ? 'Offline' : 'Online';
      const rawDay = String(obj.day || 'Monday');
      const day: ScheduleDay = allowedDays.has(rawDay) ? (rawDay as ScheduleDay) : 'Monday';
      const timeSlot = String(obj.timeSlot || SCHEDULE_TIME_SLOTS[0]).trim().slice(0, 40);
      return { mode, day, timeSlot };
    });
}

/**
 * Compresses an uploaded image file in-browser via HTMLCanvas to max 256×256px JPEG (quality 0.7).
 */
export function compressAvatarFileToDataUrl(file: File): Promise<string> {
  if (!file.type || !file.type.startsWith('image/')) {
    return Promise.reject(new Error('INVALID_IMAGE_TYPE'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 256;
        const scale = Math.min(max / img.width, max / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('CANVAS_UNAVAILABLE'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        if (dataUrl.length > MAX_PHOTO_DATA_URL_LENGTH) {
          resolve(canvas.toDataURL('image/jpeg', 0.5));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('FILE_READ_FAILED'));
    reader.readAsDataURL(file);
  });
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string' && val.trim()) return val;
  if (
    val &&
    typeof val === 'object' &&
    'toDate' in val &&
    typeof (val as { toDate?: () => Date }).toDate === 'function'
  ) {
    try {
      return (val as { toDate: () => Date }).toDate().toISOString();
    } catch {
      // ignore
    }
  }
  return new Date().toISOString();
}

function mapDocToProfile(id: string, data: Record<string, unknown>): UserDirectoryProfile {
  const rawGender = String(data.gender || '');
  const gender: UserGender =
    rawGender === 'Laki-laki' ||
    rawGender === 'Perempuan' ||
    rawGender === 'male' ||
    rawGender === 'female'
      ? rawGender
      : '';
  const rawRole = String(data.role || 'siswa').toLowerCase();
  const role: UserDirectoryRole =
    rawRole === 'guru' ||
    rawRole === 'teacher' ||
    rawRole === 'guru_admin' ||
    rawRole === 'kepala_sekolah' ||
    rawRole === 'ustadz' ||
    rawRole === 'ustadzah' ||
    rawRole === 'admin' ||
    rawRole === 'santri'
      ? (rawRole as UserDirectoryRole)
      : 'siswa';
  const rawStatus = String(data.status || 'active').toLowerCase();
  const status: UserDirectoryStatus =
    rawStatus === 'pending' ||
    rawStatus === 'rejected' ||
    rawStatus === 'suspended' ||
    rawStatus === 'aktif'
      ? (rawStatus as UserDirectoryStatus)
      : 'active';

  const rawCert = String(data.hasCertificate || '');
  const hasCertificate: 'yes' | 'no' | '' =
    rawCert === 'yes' || rawCert === 'no' ? rawCert : '';
  const rawMode = String(data.teachingMode || '');
  const teachingMode: TeachingModeOption =
    rawMode === 'online' || rawMode === 'offline' || rawMode === 'both' ? rawMode : '';

  return {
    uid: String(data.uid || id),
    username: String(data.username || ''),
    email: String(data.email || ''),
    displayName: String(data.displayName || data.fullName || data.username || ''),
    photoURL: sanitizePhotoUrlValue(String(data.photoURL || '')),
    gender,
    city: String(data.city || ''),
    country: String(data.country || ''),
    whatsapp: String(data.whatsapp || ''),
    role,
    status,
    lastEducation: typeof data.lastEducation === 'string' ? data.lastEducation : '',
    hasCertificate,
    certificateInstitution:
      typeof data.certificateInstitution === 'string' ? data.certificateInstitution : '',
    teachingExperiences: sanitizeTeachingExperiences(data.teachingExperiences),
    teachingMode,
    teachingSchedules: sanitizeTeachingSchedules(data.teachingSchedules),
    createdAtIso: toIso(data.createdAt),
    updatedAtIso: toIso(data.updatedAt),
  };
}

function mapDocToRelation(data: Record<string, unknown>): TeacherStudentRelation {
  const rawStatus = String(data.status || 'pending');
  const status: TeacherStudentRelationStatus =
    rawStatus === 'active' || rawStatus === 'rejected' || rawStatus === 'inactive'
      ? rawStatus
      : 'pending';
  return {
    teacherUid: String(data.teacherUid || ''),
    studentUid: String(data.studentUid || ''),
    studentName: String(data.studentName || ''),
    studentEmail: String(data.studentEmail || ''),
    studentUsername: String(data.studentUsername || ''),
    status,
    assignedBy: String(data.assignedBy || ''),
    createdAtIso: toIso(data.createdAt),
    updatedAtIso: toIso(data.updatedAt),
  };
}

export async function getUserProfile(
  uid: string,
  forceServer = false
): Promise<UserDirectoryProfile | null> {
  const cleanUid = (uid || '').trim();
  if (!ID_PATTERN.test(cleanUid)) return null;
  const readFn = forceServer ? getDocFromServer : getDoc;
  const snap = await readFn(doc(db, 'users', cleanUid));
  if (!snap.exists()) return null;
  return mapDocToProfile(snap.id, snap.data() as Record<string, unknown>);
}

/**
 * Creates the initial user directory profile document in Firestore `/users/{uid}`.
 * Strictly NEVER stores plaintext passwords or password hashes.
 * Self-registered teachers start with `status: 'pending'` until Admin approval.
 */
function stripUndefinedFields(payload: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(payload)) {
    if (val !== undefined) {
      clean[key] = val;
    }
  }
  return clean;
}

export async function createUserProfile(
  input: CreateUserProfileInput
): Promise<UserDirectoryProfile> {
  if (!ID_PATTERN.test(input.uid)) {
    throw new Error('INVALID_UID');
  }
  const cleanUsername = normalizeUsername(input.username);
  if (cleanUsername.length < 3) {
    throw new Error('INVALID_USERNAME');
  }
  const cleanWhatsapp = sanitizeWhatsapp(input.whatsapp || '');
  if (!validateWhatsappForRole(input.role, cleanWhatsapp)) {
    throw new Error('WHATSAPP_REQUIRED');
  }
  const isTeacher = input.role === 'guru' || input.role === 'guru_admin';
  const role: UserDirectoryRole = isTeacher ? 'guru_admin' : 'siswa';
  const status: UserDirectoryStatus = isTeacher ? 'pending' : 'active';
  const cleanEmail = (input.email || '').trim().slice(0, 160);
  const cleanDisplayName = (input.displayName || cleanUsername).trim().slice(0, 120);
  const cleanPhotoURL = sanitizePhotoUrlValue(input.photoURL || '');
  const cleanCity = (input.city || '').trim().slice(0, 100);
  const cleanCountry = (input.country || '').trim().slice(0, 100);

  const createPayload = stripUndefinedFields({
    uid: input.uid,
    username: cleanUsername,
    email: cleanEmail,
    displayName: cleanDisplayName,
    photoURL: cleanPhotoURL,
    gender: input.gender || '',
    city: cleanCity,
    country: cleanCountry,
    whatsapp: cleanWhatsapp,
    role,
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await setDoc(doc(db, 'users', input.uid), createPayload);

  const nowIso = new Date().toISOString();
  return {
    uid: input.uid,
    username: cleanUsername,
    email: cleanEmail,
    displayName: cleanDisplayName,
    photoURL: cleanPhotoURL,
    gender: input.gender || '',
    city: cleanCity,
    country: cleanCountry,
    whatsapp: cleanWhatsapp,
    role,
    status,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

/**
 * Updates editable fields on the signed-in owner's `/users/{uid}` document using `setDoc(..., { merge: true })`.
 * `uid`, `email`, `role`, `status`, and `createdAt` remain strictly immutable.
 */
export async function updateOwnUserProfile(
  uid: string,
  patch: UpdateUserProfilePatch
): Promise<void> {
  if (!ID_PATTERN.test(uid)) {
    throw new Error('INVALID_UID');
  }
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof patch.username === 'string') {
    const cleanUsername = normalizeUsername(patch.username);
    if (cleanUsername.length < 3) {
      throw new Error('INVALID_USERNAME');
    }
    updatePayload.username = cleanUsername;
  }
  if (typeof patch.displayName === 'string') {
    updatePayload.displayName = patch.displayName.trim().slice(0, 120);
  }
  if (typeof patch.photoURL === 'string') {
    updatePayload.photoURL = sanitizePhotoUrlValue(patch.photoURL);
  }
  if (
    patch.gender === 'Laki-laki' ||
    patch.gender === 'Perempuan' ||
    patch.gender === 'male' ||
    patch.gender === 'female' ||
    patch.gender === ''
  ) {
    updatePayload.gender = patch.gender;
  }
  if (typeof patch.city === 'string') {
    updatePayload.city = patch.city.trim().slice(0, 100);
  }
  if (typeof patch.country === 'string') {
    updatePayload.country = patch.country.trim().slice(0, 100);
  }
  if (typeof patch.whatsapp === 'string') {
    updatePayload.whatsapp = sanitizeWhatsapp(patch.whatsapp);
  }
  if (typeof patch.lastEducation === 'string') {
    updatePayload.lastEducation = patch.lastEducation.trim().slice(0, 200);
  }
  if (patch.hasCertificate === 'yes' || patch.hasCertificate === 'no' || patch.hasCertificate === '') {
    updatePayload.hasCertificate = patch.hasCertificate;
  }
  if (typeof patch.certificateInstitution === 'string') {
    updatePayload.certificateInstitution = patch.certificateInstitution.trim().slice(0, 200);
  }
  if (Array.isArray(patch.teachingExperiences)) {
    updatePayload.teachingExperiences = sanitizeTeachingExperiences(patch.teachingExperiences);
  }
  if (
    patch.teachingMode === 'online' ||
    patch.teachingMode === 'offline' ||
    patch.teachingMode === 'both' ||
    patch.teachingMode === ''
  ) {
    updatePayload.teachingMode = patch.teachingMode;
  }
  if (Array.isArray(patch.teachingSchedules)) {
    updatePayload.teachingSchedules = sanitizeTeachingSchedules(patch.teachingSchedules);
  }
  await setDoc(doc(db, 'users', uid), stripUndefinedFields(updatePayload), { merge: true });
}

/**
 * Lists active verified teachers for the student "Pilih Guru Pembimbing" selector & Teacher Directory.
 * Uses two parallel single-`in` queries (`status == 'active'` and `status == 'aktif'`) to avoid
 * Firestore's restriction against combining multiple `in` operators in a single query.
 */
export async function listActiveTeachers(): Promise<UserDirectoryProfile[]> {
  const roleList = [...TEACHER_ROLE_LIST];
  const qActive = query(
    collection(db, 'users'),
    where('role', 'in', roleList),
    where('status', '==', 'active'),
    limit(50)
  );
  const qAktif = query(
    collection(db, 'users'),
    where('role', 'in', roleList),
    where('status', '==', 'aktif'),
    limit(50)
  );
  const [resActive, resAktif] = await Promise.allSettled([getDocs(qActive), getDocs(qAktif)]);
  const byUid = new Map<string, UserDirectoryProfile>();

  const collect = (res: PromiseSettledResult<Awaited<ReturnType<typeof getDocs>>>) => {
    if (res.status === 'fulfilled') {
      res.value.docs.forEach((d) => {
        const mapped = mapDocToProfile(d.id, d.data() as Record<string, unknown>);
        if (mapped.uid) byUid.set(mapped.uid, mapped);
      });
    } else {
      console.warn('[userProfileService] listActiveTeachers query failed:', res.reason);
    }
  };
  collect(resActive);
  collect(resAktif);

  return Array.from(byUid.values()).sort((a, b) =>
    (a.displayName || a.username).localeCompare(b.displayName || b.username)
  );
}

export async function listTeacherStudentRelations(
  teacherUid: string
): Promise<TeacherStudentRelation[]> {
  if (!ID_PATTERN.test(teacherUid)) return [];
  const q = query(
    collection(db, 'teachers', teacherUid, 'students'),
    where('teacherUid', '==', teacherUid),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => mapDocToRelation(d.data() as Record<string, unknown>))
    .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
}

export async function listStudentTeacherRelations(
  studentUid: string
): Promise<TeacherStudentRelation[]> {
  if (!ID_PATTERN.test(studentUid)) return [];
  const q = query(
    collectionGroup(db, 'students'),
    where('studentUid', '==', studentUid),
    limit(30)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => mapDocToRelation(d.data() as Record<string, unknown>))
    .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
}

export async function requestTeacherGuidance(params: {
  studentUid: string;
  studentName: string;
  studentEmail: string;
  studentUsername: string;
  teacherUid: string;
}): Promise<TeacherStudentRelation> {
  const { studentUid, teacherUid } = params;
  if (!ID_PATTERN.test(studentUid) || !ID_PATTERN.test(teacherUid) || studentUid === teacherUid) {
    throw new Error('INVALID_RELATION_IDS');
  }
  const cleanName = (params.studentName || params.studentUsername || params.studentEmail || 'Santri')
    .trim()
    .slice(0, 120);
  const cleanEmail = (params.studentEmail || '').trim().slice(0, 160);
  const cleanUsername = normalizeUsername(params.studentUsername || '') || studentUid.slice(0, 16);

  await setDoc(doc(db, 'teachers', teacherUid, 'students', studentUid), {
    teacherUid,
    studentUid,
    studentName: cleanName,
    studentEmail: cleanEmail,
    studentUsername: cleanUsername,
    status: 'pending',
    assignedBy: studentUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const nowIso = new Date().toISOString();
  return {
    teacherUid,
    studentUid,
    studentName: cleanName,
    studentEmail: cleanEmail,
    studentUsername: cleanUsername,
    status: 'pending',
    assignedBy: studentUid,
    createdAtIso: nowIso,
    updatedAt: nowIso,
  };
}

export async function approveStudentRequest(
  teacherUid: string,
  studentUid: string
): Promise<void> {
  if (!ID_PATTERN.test(teacherUid) || !ID_PATTERN.test(studentUid)) {
    throw new Error('INVALID_RELATION_IDS');
  }
  await updateDoc(doc(db, 'teachers', teacherUid, 'students', studentUid), {
    status: 'active',
    updatedAt: serverTimestamp(),
  });
}

export async function rejectStudentRequest(
  teacherUid: string,
  studentUid: string
): Promise<void> {
  if (!ID_PATTERN.test(teacherUid) || !ID_PATTERN.test(studentUid)) {
    throw new Error('INVALID_RELATION_IDS');
  }
  await updateDoc(doc(db, 'teachers', teacherUid, 'students', studentUid), {
    status: 'rejected',
    updatedAt: serverTimestamp(),
  });
}

export async function cancelPendingStudentRequest(
  teacherUid: string,
  studentUid: string
): Promise<void> {
  if (!ID_PATTERN.test(teacherUid) || !ID_PATTERN.test(studentUid)) {
    throw new Error('INVALID_RELATION_IDS');
  }
  await deleteDoc(doc(db, 'teachers', teacherUid, 'students', studentUid));
}

export async function submitTeacherRating(params: {
  teacherUid: string;
  studentUid: string;
  stars: number;
}): Promise<void> {
  const { teacherUid, studentUid } = params;
  const stars = Math.round(params.stars);
  if (
    !ID_PATTERN.test(teacherUid) ||
    !ID_PATTERN.test(studentUid) ||
    teacherUid === studentUid ||
    stars < 1 ||
    stars > 5
  ) {
    throw new Error('INVALID_RATING');
  }
  const ratingId = `${teacherUid}_${studentUid}`;
  await setDoc(
    doc(db, 'teacherRatings', ratingId),
    {
      teacherUid,
      studentUid,
      stars,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function listTeacherRatingSummaries(
  currentStudentUid?: string | null
): Promise<Record<string, TeacherRatingSummary>> {
  const snap = await getDocs(query(collection(db, 'teacherRatings'), limit(500)));
  const agg: Record<string, { sum: number; count: number; myRating: number }> = {};
  snap.docs.forEach((d) => {
    const data = d.data() as Record<string, unknown>;
    const teacherUid = String(data.teacherUid || '').trim();
    const studentUid = String(data.studentUid || '').trim();
    const stars = Number(data.stars || 0);
    if (!teacherUid || stars < 1 || stars > 5) return;
    if (!agg[teacherUid]) {
      agg[teacherUid] = { sum: 0, count: 0, myRating: 0 };
    }
    agg[teacherUid].sum += stars;
    agg[teacherUid].count += 1;
    if (currentStudentUid && studentUid === currentStudentUid) {
      agg[teacherUid].myRating = stars;
    }
  });
  const result: Record<string, TeacherRatingSummary> = {};
  Object.entries(agg).forEach(([tUid, val]) => {
    result[tUid] = {
      average: val.count > 0 ? Math.round((val.sum / val.count) * 10) / 10 : 0,
      count: val.count,
      myRating: val.myRating,
    };
  });
  return result;
}
