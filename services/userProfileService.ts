import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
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

export type UserGender = 'Laki-laki' | 'Perempuan' | '';
export type UserDirectoryRole = 'siswa' | 'guru' | 'guru_admin' | 'kepala_sekolah' | 'admin';
export type UserDirectoryStatus = 'active' | 'pending' | 'rejected' | 'suspended';
export type TeacherStudentRelationStatus = 'pending' | 'active' | 'rejected' | 'inactive';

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
  return r === 'guru' || r === 'guru_admin' || r === 'kepala_sekolah' || r === 'admin';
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
    rawGender === 'Laki-laki' || rawGender === 'Perempuan' ? rawGender : '';
  const rawRole = String(data.role || 'siswa');
  const role: UserDirectoryRole =
    rawRole === 'guru' ||
    rawRole === 'guru_admin' ||
    rawRole === 'kepala_sekolah' ||
    rawRole === 'admin'
      ? rawRole
      : 'siswa';
  const rawStatus = String(data.status || 'active');
  const status: UserDirectoryStatus =
    rawStatus === 'pending' || rawStatus === 'rejected' || rawStatus === 'suspended'
      ? rawStatus
      : 'active';

  return {
    uid: String(data.uid || id),
    username: String(data.username || ''),
    email: String(data.email || ''),
    displayName: String(data.displayName || data.username || ''),
    photoURL: String(data.photoURL || ''),
    gender,
    city: String(data.city || ''),
    country: String(data.country || ''),
    whatsapp: String(data.whatsapp || ''),
    role,
    status,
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

export async function getUserProfile(uid: string): Promise<UserDirectoryProfile | null> {
  const cleanUid = (uid || '').trim();
  if (!ID_PATTERN.test(cleanUid)) return null;
  const snap = await getDoc(doc(db, 'users', cleanUid));
  if (!snap.exists()) return null;
  return mapDocToProfile(snap.id, snap.data() as Record<string, unknown>);
}

/**
 * Creates the initial user directory profile document in Firestore `/users/{uid}`.
 * Strictly NEVER stores plaintext passwords or password hashes.
 * Self-registered teachers start with `status: 'pending'` until Admin approval.
 */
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
  const cleanEmail = input.email.trim().slice(0, 160);
  const cleanDisplayName = (input.displayName || cleanUsername).trim().slice(0, 120);
  const cleanPhotoURL = (input.photoURL || '').trim().slice(0, 500);
  const cleanCity = (input.city || '').trim().slice(0, 100);
  const cleanCountry = (input.country || '').trim().slice(0, 100);

  await setDoc(doc(db, 'users', input.uid), {
    uid: input.uid,
    username: cleanUsername,
    email: cleanEmail,
    displayName: cleanDisplayName,
    photoURL: cleanPhotoURL,
    gender: input.gender,
    city: cleanCity,
    country: cleanCountry,
    whatsapp: cleanWhatsapp,
    role,
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const nowIso = new Date().toISOString();
  return {
    uid: input.uid,
    username: cleanUsername,
    email: cleanEmail,
    displayName: cleanDisplayName,
    photoURL: cleanPhotoURL,
    gender: input.gender,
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
 * Updates editable fields on the signed-in owner's `/users/{uid}` document.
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
    updatePayload.photoURL = patch.photoURL.trim().slice(0, 500);
  }
  if (patch.gender === 'Laki-laki' || patch.gender === 'Perempuan' || patch.gender === '') {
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
  await updateDoc(doc(db, 'users', uid), updatePayload);
}

/**
 * Lists active verified teachers for the student "Pilih Guru Pembimbing" selector.
 * Matches firestore.rules allow list condition (role in teacher roles && status == 'active').
 */
export async function listActiveTeachers(): Promise<UserDirectoryProfile[]> {
  const q = query(
    collection(db, 'users'),
    where('role', 'in', ['guru', 'guru_admin', 'kepala_sekolah']),
    where('status', '==', 'active'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => mapDocToProfile(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => a.username.localeCompare(b.username));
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
    updatedAtIso: nowIso,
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
