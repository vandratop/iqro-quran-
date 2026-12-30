export type IqroUserRole = 'siswa' | 'guru_admin' | 'kepala_sekolah';
export type IqroUserStatus = 'active' | 'suspended';

export interface AccountUser {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  authProvider: 'local' | 'google' | 'facebook';
  firebaseUid?: string;
  role: IqroUserRole;
  status?: IqroUserStatus;
  createdAt: string;
  updatedAt: string;
  photoURL?: string;
  gender?: string;
  city?: string;
  country?: string;
  whatsapp?: string;
  emailVerified?: boolean;
  profileStatus?: string;
  lastEducation?: string;
  hasCertificate?: string;
  certificateInstitution?: string;
  teachingExperiences?: Array<{ placeType: string; institution: string }>;
  teachingMode?: string;
  teachingSchedules?: Array<{ mode: string; day: string; timeSlot: string }>;
}

export interface AdminUserSummary {
  total: number;
  kepala_sekolah: number;
  guru_admin: number;
  siswa: number;
}

export interface TeacherStudentRelationship {
  id: string;
  teacherId: string;
  teacherUid: string;
  teacherUsername: string;
  teacherEmail: string;
  studentId: string;
  studentUid: string;
  studentUsername: string;
  studentEmail: string;
  studentName: string;
  status: 'active' | 'inactive';
  assignedBy: string;
  createdAt: string;
  updatedAt: string;
}

export class AccountApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = 'AccountApiError';
    this.code = code;
    this.status = status;
  }
}

// Strictly in-memory session Bearer tokens (never written to localStorage/sessionStorage)
let inMemoryUserToken: string | null = null;
let inMemoryAdminDevToken: string | null = null;

export function getInMemoryUserToken(): string | null {
  return inMemoryUserToken;
}

export function clearInMemoryUserToken(): void {
  inMemoryUserToken = null;
}

export function getInMemoryAdminDevToken(): string | null {
  return inMemoryAdminDevToken;
}

export function clearInMemoryAdminDevToken(): void {
  inMemoryAdminDevToken = null;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => ({}))
    : {};
  if (!res.ok) {
    const code =
      typeof data?.code === 'string'
        ? data.code
        : res.status === 404
        ? 'API_NOT_DEPLOYED'
        : 'REQUEST_FAILED';
    const message =
      typeof data?.error === 'string'
        ? data.error
        : res.status === 404
        ? 'Account service endpoint is currently unavailable. Please try signing in with Google or Guest.'
        : `Request failed (${res.status})`;
    throw new AccountApiError(code, message, res.status);
  }
  return data as T;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password1: string;
  password2: string;
}

export async function registerUserAccount(
  payload: RegisterPayload
): Promise<AccountUser> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ token: string; user: AccountUser }>(res);
  inMemoryUserToken = data.token;
  return data.user;
}

export async function loginUserWithUsername(
  username: string,
  password: string
): Promise<AccountUser> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonOrThrow<{ token: string; user: AccountUser }>(res);
  inMemoryUserToken = data.token;
  return data.user;
}

let inFlightGoogleSyncToken: string | null = null;
let inFlightGoogleSyncPromise: Promise<AccountUser> | null = null;

export async function syncGoogleIdTokenAccount(
  idToken: string
): Promise<AccountUser> {
  if (inFlightGoogleSyncPromise && inFlightGoogleSyncToken === idToken) {
    return inFlightGoogleSyncPromise;
  }

  inFlightGoogleSyncToken = idToken;
  inFlightGoogleSyncPromise = (async () => {
    const res = await fetch('/api/auth/google-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    const data = await parseJsonOrThrow<{ token: string; user: AccountUser }>(res);
    inMemoryUserToken = data.token;
    return data.user;
  })();

  try {
    return await inFlightGoogleSyncPromise;
  } finally {
    if (inFlightGoogleSyncToken === idToken) {
      inFlightGoogleSyncToken = null;
      inFlightGoogleSyncPromise = null;
    }
  }
}

export async function logoutUserAccountSession(): Promise<void> {
  const token = inMemoryUserToken;
  inMemoryUserToken = null;
  if (!token) return;
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    // Ignore network errors on logout revocation
  }
}

export interface ResetPasswordPayload {
  username: string;
  email: string;
  password1: string;
  password2: string;
}

export async function resetUserPassword(
  payload: ResetPasswordPayload
): Promise<void> {
  const res = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  await parseJsonOrThrow<{ success: boolean }>(res);
}

export async function fetchCurrentUserAccount(): Promise<AccountUser | null> {
  if (!inMemoryUserToken) return null;
  const res = await fetch('/api/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${inMemoryUserToken}`,
    },
  });
  if (res.status === 401) {
    inMemoryUserToken = null;
    return null;
  }
  const data = await parseJsonOrThrow<{ authenticated: boolean; user?: AccountUser }>(res);
  return data.authenticated && data.user ? data.user : null;
}

export interface SyncProfileBackendPayload {
  username: string;
  displayName?: string;
  photoURL?: string;
  gender: 'Laki-laki' | 'Perempuan' | 'male' | 'female' | '';
  city: string;
  country: string;
  whatsapp?: string;
  role?: 'siswa' | 'guru_admin' | 'guru';
  lastEducation?: string;
  hasCertificate?: 'yes' | 'no' | '';
  certificateInstitution?: string;
  teachingExperiences?: Array<{ placeType: 'Private' | 'TPA' | 'School' | 'University'; institution: string }>;
  teachingMode?: 'online' | 'offline' | 'both' | '';
  teachingSchedules?: Array<{ mode: 'Online' | 'Offline'; day: string; timeSlot: string }>;
  firebaseIdToken?: string | null;
}

export async function syncUserProfileViaBackend(
  payload: SyncProfileBackendPayload,
  bearerOverride?: string | null
): Promise<{ success: boolean; uid: string }> {
  const token = bearerOverride || inMemoryUserToken;
  if (!token) {
    throw new AccountApiError('UNAUTHORIZED', 'Authentication session required.', 401);
  }
  const res = await fetch('/api/auth/sync-profile', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      username: payload.username,
      displayName: payload.displayName,
      photoURL: payload.photoURL,
      gender: payload.gender,
      city: payload.city,
      country: payload.country,
      whatsapp: payload.whatsapp,
      role: payload.role,
      ...(payload.lastEducation !== undefined ? { lastEducation: payload.lastEducation } : {}),
      ...(payload.hasCertificate !== undefined ? { hasCertificate: payload.hasCertificate } : {}),
      ...(payload.certificateInstitution !== undefined
        ? { certificateInstitution: payload.certificateInstitution }
        : {}),
      ...(payload.teachingExperiences !== undefined
        ? { teachingExperiences: payload.teachingExperiences }
        : {}),
      ...(payload.teachingMode !== undefined ? { teachingMode: payload.teachingMode } : {}),
      ...(payload.teachingSchedules !== undefined
        ? { teachingSchedules: payload.teachingSchedules }
        : {}),
      ...(payload.firebaseIdToken ? { firebaseIdToken: payload.firebaseIdToken } : {}),
    }),
  });
  return parseJsonOrThrow<{ success: boolean; uid: string }>(res);
}

export async function fetchActiveTeachersViaBackend(
  bearerOverride?: string | null
): Promise<Array<Record<string, unknown>>> {
  const token = bearerOverride || inMemoryUserToken;
  if (!token) return [];
  const res = await fetch('/api/auth/active-teachers', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({ teachers: [] }));
  return Array.isArray(data?.teachers) ? data.teachers : [];
}

// --- Private Admin Developer ("iqro sign-in") APIs ---

export type FirebaseAdminDiagnostic =
  | 'CONNECTED'
  | 'MISSING_ENV'
  | 'MISSING_CLIENT_EMAIL'
  | 'INVALID_KEY';

export interface FirebaseAdminConfigSummary {
  hasServiceAccountJson: boolean;
  hasClientEmail: boolean;
  hasPrivateKey: boolean;
  hasProjectIdOverride: boolean;
  hasDatabaseIdOverride: boolean;
  serviceAccountJsonValid: boolean;
  privateKeyValid: boolean;
  projectId: string;
  databaseId: string;
  runtimeError?: string | null;
}

export interface GuruNgajiAdminRecord {
  recordId: string;
  uid: string;
  kind: string;
  title: string;
  subtitle: string;
  externalId: string;
  externalUrl: string;
  status: string;
  createdAtIso: string;
}

export interface AdminDevStatus {
  configuredByEnv: boolean;
  hasConfiguredAdmin?: boolean;
  setupRequired: boolean;
  firestoreAdminReady?: boolean;
  firestoreDiagnostic?: FirebaseAdminDiagnostic;
}

export async function getAdminDevStatus(): Promise<AdminDevStatus> {
  const res = await fetch('/api/admin-dev/status', { method: 'GET' });
  return parseJsonOrThrow<AdminDevStatus>(res);
}

export async function loginAdminDev(
  username: string,
  password: string
): Promise<{ username: string }> {
  const res = await fetch('/api/admin-dev/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonOrThrow<{ token: string; admin: { username: string } }>(res);
  inMemoryAdminDevToken = data.token;
  return data.admin;
}

export async function fetchAdminDevMe(): Promise<{ username: string } | null> {
  if (!inMemoryAdminDevToken) return null;
  const res = await fetch('/api/admin-dev/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
  });
  if (res.status === 401) {
    inMemoryAdminDevToken = null;
    return null;
  }
  const data = await parseJsonOrThrow<{
    authenticated: boolean;
    admin?: { username: string };
  }>(res);
  return data.authenticated && data.admin ? data.admin : null;
}

export async function fetchAdminDevUsers(): Promise<{
  users: AccountUser[];
  summary: AdminUserSummary;
  relationships: TeacherStudentRelationship[];
  storageSource?: 'firestore' | 'local_store';
  firestoreDiagnostic?: FirebaseAdminDiagnostic;
  firestoreRuntimeError?: string | null;
  firestoreConfigSummary?: FirebaseAdminConfigSummary;
}> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch('/api/admin-dev/users', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
  });
  if (res.status === 401) {
    inMemoryAdminDevToken = null;
  }
  return parseJsonOrThrow<{
    users: AccountUser[];
    summary: AdminUserSummary;
    relationships: TeacherStudentRelationship[];
    storageSource?: 'firestore' | 'local_store';
    firestoreDiagnostic?: FirebaseAdminDiagnostic;
    firestoreRuntimeError?: string | null;
    firestoreConfigSummary?: FirebaseAdminConfigSummary;
  }>(res);
}

export async function fetchAdminDevGuruNgajiRecords(): Promise<{
  records: GuruNgajiAdminRecord[];
  storageSource?: 'firestore' | 'local_store';
  firestoreDiagnostic?: FirebaseAdminDiagnostic;
  firestoreRuntimeError?: string | null;
}> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch('/api/admin-dev/guru-ngaji', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
  });
  if (res.status === 401) {
    inMemoryAdminDevToken = null;
  }
  return parseJsonOrThrow<{
    records: GuruNgajiAdminRecord[];
    storageSource?: 'firestore' | 'local_store';
    firestoreDiagnostic?: FirebaseAdminDiagnostic;
    firestoreRuntimeError?: string | null;
  }>(res);
}

export interface AdminDevBackupResponse {
  project: string;
  app: string;
  exportedAt: string;
  source: 'firestore' | 'local_store';
  counts: Record<string, number>;
  data: Record<string, unknown[]>;
}

export async function fetchAdminDevBackup(): Promise<AdminDevBackupResponse> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch('/api/admin-dev/backup', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
  });
  if (res.status === 401) {
    inMemoryAdminDevToken = null;
  }
  return parseJsonOrThrow<AdminDevBackupResponse>(res);
}

export async function createAdminDevUser(payload: {
  username: string;
  email: string;
  displayName?: string;
  password: string;
  role: IqroUserRole;
  status?: IqroUserStatus;
}): Promise<AccountUser> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch('/api/admin-dev/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) inMemoryAdminDevToken = null;
  const data = await parseJsonOrThrow<{ user: AccountUser }>(res);
  return data.user;
}

export async function updateAdminDevUser(
  userId: string,
  payload: {
    username?: string;
    email?: string;
    displayName?: string;
    password?: string;
    role?: IqroUserRole;
    status?: IqroUserStatus;
  }
): Promise<AccountUser> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch(`/api/admin-dev/users/${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) inMemoryAdminDevToken = null;
  const data = await parseJsonOrThrow<{ user: AccountUser }>(res);
  return data.user;
}

export async function deleteAdminDevUser(userId: string): Promise<void> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch(`/api/admin-dev/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
  });
  if (res.status === 401) inMemoryAdminDevToken = null;
  await parseJsonOrThrow<{ success: boolean }>(res);
}

export async function updateAdminDevUserRole(
  userId: string,
  role: IqroUserRole
): Promise<AccountUser> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch(`/api/admin-dev/users/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
    body: JSON.stringify({ role }),
  });
  if (res.status === 401) {
    inMemoryAdminDevToken = null;
  }
  const data = await parseJsonOrThrow<{ user: AccountUser }>(res);
  return data.user;
}

export async function createAdminDevRelationship(
  teacherId: string,
  studentId: string
): Promise<TeacherStudentRelationship> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch('/api/admin-dev/relationships', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
    body: JSON.stringify({ teacherId, studentId }),
  });
  if (res.status === 401) inMemoryAdminDevToken = null;
  const data = await parseJsonOrThrow<{ relationship: TeacherStudentRelationship }>(res);
  return data.relationship;
}

export async function deleteAdminDevRelationship(relId: string): Promise<void> {
  if (!inMemoryAdminDevToken) {
    throw new AccountApiError('ADMIN_UNAUTHORIZED', 'Admin session required.', 401);
  }
  const res = await fetch(`/api/admin-dev/relationships/${encodeURIComponent(relId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${inMemoryAdminDevToken}`,
    },
  });
  if (res.status === 401) inMemoryAdminDevToken = null;
  await parseJsonOrThrow<{ success: boolean }>(res);
}
