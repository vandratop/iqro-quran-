import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  clearFirestoreRuntimeError,
  getAdminAuth,
  getAdminDb,
  getAdminProjectId,
  getFirebaseAdminConfigSummary,
  getFirebaseAdminDiagnostic,
  getFirestoreRuntimeError,
  getServerTimestampValue,
  isFirebaseAdminReady,
  logAdminAudit,
  recordFirestoreRuntimeError,
  withFirestoreTimeout,
} from './_firebaseAdmin.js';

export type IqroUserRole = 'siswa' | 'guru_admin' | 'kepala_sekolah';
export type IqroUserStatus = 'active' | 'suspended';

export interface StoredUserAccount {
  id: string;
  username: string;
  usernameLower: string;
  email: string;
  emailLower: string;
  displayName?: string;
  authProvider: 'local' | 'google';
  firebaseUid?: string;
  passwordHash?: string;
  passwordSalt?: string;
  role: IqroUserRole;
  status?: IqroUserStatus;
  sessionVersion?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserAccount {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  authProvider: 'local' | 'google';
  firebaseUid?: string;
  role: IqroUserRole;
  status: IqroUserStatus;
  createdAt: string;
  updatedAt: string;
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

interface StoredAdminDeveloper {
  username: string;
  usernameLower: string;
  passwordHash: string;
  passwordSalt: string;
  claimedAt: string;
}

interface AccountStoreData {
  version: 1;
  users: StoredUserAccount[];
  relationships: TeacherStudentRelationship[];
  adminDeveloper: StoredAdminDeveloper | null;
}

export interface UserSessionPayload {
  type: 'user';
  sub: string;
  username: string;
  role?: IqroUserRole;
  sv?: number;
  jti?: string;
  iat: number;
  exp: number;
}

export interface AdminDevSessionPayload {
  type: 'admin_dev';
  sub: string;
  iat: number;
  exp: number;
}

export interface AccountRequest extends IncomingMessage {
  body?: unknown;
}

function cleanQuotedValue(val?: string): string {
  const s = (val || '').trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s.slice(1, -1).trim();
  }
  return s;
}

function readAppletProjectId(): string | undefined {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: unknown };
      if (typeof parsed?.projectId === 'string' && parsed.projectId.trim()) {
        return parsed.projectId.trim();
      }
    }
  } catch {
    // Ignore read error
  }
  return undefined;
}

export function getAllowedFirebaseProjectIds(): string[] {
  const ids = new Set<string>();
  const appletId = readAppletProjectId();
  const envId = cleanQuotedValue(process.env.FIREBASE_PROJECT_ID);
  const adminId = cleanQuotedValue(getAdminProjectId());
  if (appletId) ids.add(appletId);
  if (envId) ids.add(envId);
  if (adminId) ids.add(adminId);
  if (ids.size === 0) ids.add('gen-lang-client-0034257006');
  return Array.from(ids);
}

const FIREBASE_PROJECT_ID =
  readAppletProjectId() ||
  cleanQuotedValue(process.env.FIREBASE_PROJECT_ID) ||
  'gen-lang-client-0034257006';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_ROLES: ReadonlyArray<IqroUserRole> = [
  'siswa',
  'guru_admin',
  'kepala_sekolah',
];
const VALID_STATUSES: ReadonlyArray<IqroUserStatus> = ['active', 'suspended'];

let cachedStore: AccountStoreData | null = null;
let googleCertsCache: { certs: Record<string, string>; expiresAt: number } | null = null;
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
const revokedTokenJtis = new Map<string, number>();

function resolveStoreDir(): string {
  const localDir = path.resolve(process.cwd(), '.data');
  try {
    fs.mkdirSync(localDir, { recursive: true });
    fs.accessSync(localDir, fs.constants.W_OK);
    return localDir;
  } catch {
    const tmpDir = path.join(os.tmpdir(), 'iqro-data');
    try {
      fs.mkdirSync(tmpDir, { recursive: true });
    } catch {
      // Ignore if tmpdir creation fails; saveStore guards writes safely
    }
    return tmpDir;
  }
}

function getStorePath(): string {
  return path.join(resolveStoreDir(), 'iqro-accounts.json');
}

export function getSharedSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;

  const seed = [
    process.env.VERCEL_PROJECT_ID || '',
    process.env.VERCEL_URL || '',
    process.env.ADMIN_USERNAME || '',
    process.env.ADMIN_PASSWORD || '',
    process.env.GEMINI_API_KEY || '',
    FIREBASE_PROJECT_ID,
    'iqro-session-v1',
  ].join('|');
  return crypto.createHash('sha256').update(seed, 'utf8').digest('hex');
}

export function sendAccountJson(
  res: ServerResponse,
  statusCode: number,
  data: Record<string, unknown>
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export async function readAccountJsonBody(req: AccountRequest): Promise<Record<string, any>> {
  if (Buffer.isBuffer(req.body)) {
    try {
      const parsed = JSON.parse(req.body.toString('utf8').trim() || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, any>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body.trim() || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  if (req.readableEnded) {
    return {};
  }
  return new Promise((resolve) => {
    let settled = false;
    const chunks: Buffer[] = [];
    const finish = (val: Record<string, any>) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        finish({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        finish(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        finish({});
      }
    }, 3000);
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        finish({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        finish(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        finish({});
      }
    });
    req.on('error', () => finish({}));
    req.on('aborted', () => finish({}));
  });
}

function loadStore(): AccountStoreData {
  if (cachedStore) return cachedStore;
  const storePath = getStorePath();
  try {
    if (fs.existsSync(storePath)) {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AccountStoreData>;
      cachedStore = {
        version: 1,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        relationships: Array.isArray(parsed.relationships) ? parsed.relationships : [],
        adminDeveloper: parsed.adminDeveloper || null,
      };
      return cachedStore;
    }
  } catch (err) {
    console.warn('[AccountStore] Could not read existing store, initializing fresh:', err);
  }
  cachedStore = { version: 1, users: [], relationships: [], adminDeveloper: null };
  return cachedStore;
}

function saveStore(store: AccountStoreData): void {
  cachedStore = store;
  const storePath = getStorePath();
  const dir = path.dirname(storePath);
  try {
    fs.mkdirSync(dir, { recursive: true });
    const tempPath = `${storePath}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
    fs.renameSync(tempPath, storePath);
  } catch (err) {
    console.warn('[AccountStore] Unable to persist store to disk; keeping in-memory copy:', err);
  }
}

function getEffectiveUid(user: StoredUserAccount): string {
  return (user.firebaseUid && user.firebaseUid.trim()) || user.id;
}

async function syncUserToFirestoreAdmin(user: StoredUserAccount): Promise<void> {
  const db = await getAdminDb();
  if (!db) return;

  const cleanRole: IqroUserRole = VALID_ROLES.includes(user.role) ? user.role : 'siswa';
  const cleanStatus: IqroUserStatus =
    user.status === 'suspended' ? 'suspended' : 'active';
  const effectiveUid = getEffectiveUid(user);

  try {
    const ts = await getServerTimestampValue();
    await withFirestoreTimeout(
      db
        .collection('userDirectory')
        .doc(user.id)
        .set(
          {
            id: user.id,
            username: user.username,
            usernameLower: user.usernameLower,
            email: user.email,
            emailLower: user.emailLower,
            displayName: user.displayName || '',
            authProvider: user.authProvider,
            firebaseUid: user.firebaseUid || '',
            passwordHash: user.passwordHash || '',
            passwordSalt: user.passwordSalt || '',
            role: cleanRole,
            status: cleanStatus,
            sessionVersion: user.sessionVersion || 1,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
          { merge: true }
        ),
      3500
    );

    await withFirestoreTimeout(
      db
        .collection('userRoles')
        .doc(effectiveUid)
        .set(
          {
            uid: effectiveUid,
            role: cleanRole,
            status: cleanStatus,
            displayName: (user.displayName || user.username).slice(0, 120),
            email: user.email.slice(0, 160),
            emailVerified: true,
            authProvider: user.authProvider,
            createdAt: ts,
            updatedAt: ts,
          },
          { merge: true }
        ),
      3500
    );

    if (user.firebaseUid) {
      const adminAuth = await getAdminAuth();
      if (adminAuth) {
        const claimsRole =
          cleanRole === 'guru_admin' || cleanRole === 'kepala_sekolah' ? 'teacher' : 'student';
        await withFirestoreTimeout(
          adminAuth
            .setCustomUserClaims(user.firebaseUid, {
              role: claimsRole,
              iqroRole: cleanRole,
              iqroAccountId: user.id,
            })
            .catch(() => undefined),
          2500
        );
      }
    }
  } catch (err) {
    console.warn('[AccountStore] Firestore Admin user sync failed:', err);
  }
}

async function deleteUserFromFirestoreAdmin(user: StoredUserAccount): Promise<void> {
  const db = await getAdminDb();
  if (!db) return;
  try {
    await withFirestoreTimeout(
      db.collection('userDirectory').doc(user.id).delete().catch(() => undefined),
      3000
    );
    const effectiveUid = getEffectiveUid(user);
    await withFirestoreTimeout(
      db.collection('userRoles').doc(effectiveUid).delete().catch(() => undefined),
      3000
    );
  } catch (err) {
    console.warn('[AccountStore] Firestore Admin delete failed:', err);
  }
}

async function hydrateStoreFromFirestoreAdmin(): Promise<AccountStoreData> {
  const store = loadStore();
  const db = await getAdminDb();
  if (!db) return store;

  try {
    const snaps = await withFirestoreTimeout(
      Promise.all([
        db.collection('userDirectory').limit(500).get(),
        db.collection('userRoles').limit(500).get(),
      ]),
      8000,
      undefined,
      (err) => {
        recordFirestoreRuntimeError(err);
      }
    );
    if (!snaps) return store;
    clearFirestoreRuntimeError();
    const [dirSnap, rolesSnap] = snaps;

    const byId = new Map<string, StoredUserAccount>();
    for (const u of store.users) {
      byId.set(u.id, u);
    }

    for (const docSnap of dirSnap.docs) {
      const d = docSnap.data() as Partial<StoredUserAccount>;
      if (!d.id || !d.username || !d.email) continue;
      const normalized: StoredUserAccount = {
        id: String(d.id),
        username: String(d.username),
        usernameLower: String(d.usernameLower || d.username).toLowerCase(),
        email: String(d.email),
        emailLower: String(d.emailLower || d.email).toLowerCase(),
        ...(d.displayName ? { displayName: String(d.displayName) } : {}),
        authProvider: d.authProvider === 'google' ? 'google' : 'local',
        ...(d.firebaseUid ? { firebaseUid: String(d.firebaseUid) } : {}),
        ...(d.passwordHash ? { passwordHash: String(d.passwordHash) } : {}),
        ...(d.passwordSalt ? { passwordSalt: String(d.passwordSalt) } : {}),
        role: VALID_ROLES.includes(d.role as IqroUserRole)
          ? (d.role as IqroUserRole)
          : 'siswa',
        status: d.status === 'suspended' ? 'suspended' : 'active',
        sessionVersion: typeof d.sessionVersion === 'number' ? d.sessionVersion : 1,
        createdAt: String(d.createdAt || new Date().toISOString()),
        updatedAt: String(d.updatedAt || new Date().toISOString()),
      };
      const existing = byId.get(normalized.id);
      if (
        !existing ||
        new Date(normalized.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()
      ) {
        byId.set(normalized.id, normalized);
      }
    }

    // Backfill any verified Google users present in userRoles who signed in before Admin SDK was enabled
    const byFirebaseOrEmail = new Set(
      Array.from(byId.values()).flatMap((u) => [
        u.id,
        ...(u.firebaseUid ? [u.firebaseUid] : []),
        u.emailLower,
      ])
    );

    const nowIso = new Date().toISOString();
    for (const roleDoc of rolesSnap.docs) {
      const r = roleDoc.data() as Record<string, unknown>;
      const uid = String(r.uid || roleDoc.id || '').trim();
      const email = String(r.email || '').trim();
      if (!uid || !email) continue;
      if (byFirebaseOrEmail.has(uid) || byFirebaseOrEmail.has(email.toLowerCase())) continue;

      const currentUsers = Array.from(byId.values());
      const username = generateUniqueUsernameFromEmail(
        email,
        typeof r.displayName === 'string' ? r.displayName : undefined,
        currentUsers
      );
      const created: StoredUserAccount = {
        id: uid,
        username,
        usernameLower: username.toLowerCase(),
        email,
        emailLower: email.toLowerCase(),
        ...(typeof r.displayName === 'string' && r.displayName
          ? { displayName: r.displayName }
          : {}),
        authProvider: r.authProvider === 'local' ? 'local' : 'google',
        firebaseUid: uid,
        role: VALID_ROLES.includes(r.role as IqroUserRole)
          ? (r.role as IqroUserRole)
          : 'siswa',
        status: r.status === 'suspended' ? 'suspended' : 'active',
        sessionVersion: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      byId.set(created.id, created);
    }

    store.users = Array.from(byId.values());

    // Hydrate relationships from Firestore authoritatively (so deleted links do not linger)
    const relSnap = await withFirestoreTimeout(
      db.collection('admin').doc('relationships').collection('links').limit(500).get(),
      6000,
      undefined,
      (err) => {
        recordFirestoreRuntimeError(err);
      }
    );
    if (relSnap) {
      const nextRels: TeacherStudentRelationship[] = [];
      for (const docSnap of relSnap.docs) {
        const rel = docSnap.data() as Partial<TeacherStudentRelationship>;
        if (!rel.id || !rel.teacherUid || !rel.studentUid) continue;
        nextRels.push(rel as TeacherStudentRelationship);
      }
      store.relationships = nextRels;
    }

    saveStore(store);
  } catch (err) {
    recordFirestoreRuntimeError(err);
  }

  return store;
}

function hashPassword(password: string, existingSalt?: string): {
  hash: string;
  salt: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPasswordHash(
  password: string,
  storedHash: string | undefined,
  storedSalt: string | undefined
): boolean {
  if (!storedHash || !storedSalt) return false;
  try {
    const derived = crypto.scryptSync(password, storedSalt, 64);
    const storedBuf = Buffer.from(storedHash, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function validatePasswordStrength(password: string): {
  valid: boolean;
  reason?: string;
} {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return {
      valid: false,
      reason: 'Password must be 8–128 characters with uppercase letters, numbers, and symbols.',
    };
  }
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  if (!hasUpper || !hasDigit || !hasSymbol) {
    return {
      valid: false,
      reason:
        'Password must include at least one uppercase letter, one number, and one symbol character.',
    };
  }
  return { valid: true };
}

export function sanitizeUser(user: StoredUserAccount): PublicUserAccount {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    ...(user.displayName ? { displayName: user.displayName } : {}),
    authProvider: user.authProvider,
    ...(user.firebaseUid ? { firebaseUid: user.firebaseUid } : {}),
    role: VALID_ROLES.includes(user.role) ? user.role : 'siswa',
    status: user.status === 'suspended' ? 'suspended' : 'active',
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function signToken(
  payload: UserSessionPayload | AdminDevSessionPayload,
  secret: string
): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function pruneRevokedTokens(): void {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of revokedTokenJtis.entries()) {
    if (exp <= nowSec) revokedTokenJtis.delete(jti);
  }
}

export function verifyToken<T extends UserSessionPayload | AdminDevSessionPayload>(
  token: string | undefined,
  secret: string,
  expectedType: T['type']
): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as T;
    const now = Math.floor(Date.now() / 1000);
    if (
      !parsed ||
      parsed.type !== expectedType ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= now
    ) {
      return null;
    }
    if (expectedType === 'user') {
      const uPayload = parsed as UserSessionPayload;
      if (uPayload.jti && revokedTokenJtis.has(uPayload.jti)) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function verifyUserSessionToken(
  token: string | undefined,
  sessionSecret = getSharedSessionSecret()
): UserSessionPayload | null {
  const payload = verifyToken<UserSessionPayload>(token, sessionSecret, 'user');
  if (!payload) return null;
  const store = loadStore();
  const user = store.users.find((u) => u.id === payload.sub);
  if (user) {
    if (user.status === 'suspended') return null;
    const expectedSv = user.sessionVersion || 1;
    if (typeof payload.sv === 'number' && payload.sv !== expectedSv) {
      return null;
    }
  }
  return payload;
}

export function revokeUserSessionToken(
  token: string | undefined,
  sessionSecret = getSharedSessionSecret()
): boolean {
  const payload = verifyToken<UserSessionPayload>(token, sessionSecret, 'user');
  if (!payload) return false;
  pruneRevokedTokens();
  if (payload.jti) {
    revokedTokenJtis.set(payload.jti, payload.exp);
  }
  const store = loadStore();
  const user = store.users.find((u) => u.id === payload.sub);
  if (user) {
    user.sessionVersion = (user.sessionVersion || 1) + 1;
    user.updatedAt = new Date().toISOString();
    saveStore(store);
    void syncUserToFirestoreAdmin(user);
  }
  return true;
}

export function extractBearerToken(req: IncomingMessage): string | undefined {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return undefined;
  }
  return header.slice('Bearer '.length).trim();
}

export async function verifyAuthorizedEmailCaller(
  req: AccountRequest,
  sessionSecret = getSharedSessionSecret()
): Promise<{ email: string; uid: string } | null> {
  const bearer = extractBearerToken(req);
  if (!bearer) return null;

  const session = verifyUserSessionToken(bearer, sessionSecret);
  if (session) {
    const store = loadStore();
    const user = store.users.find((u) => u.id === session.sub);
    if (user && user.email) {
      return { email: user.emailLower || user.email.toLowerCase(), uid: user.id };
    }
  }

  try {
    const claims = await verifyFirebaseIdToken(bearer);
    if (claims?.email) {
      return { email: claims.email.toLowerCase(), uid: claims.sub };
    }
  } catch {
    // Token is neither a valid app session token nor a valid Firebase ID token
  }
  return null;
}

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (googleCertsCache && googleCertsCache.expiresAt > now) {
    return googleCertsCache.certs;
  }
  try {
    const res = await fetch(GOOGLE_CERTS_URL, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch Google signing certificates (${res.status})`);
    }
    const certs = (await res.json()) as Record<string, string>;
    const cacheControl = res.headers.get('cache-control') || '';
    const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
    const ttlSec = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) : 3600;
    googleCertsCache = {
      certs,
      expiresAt: now + ttlSec * 1000,
    };
    return certs;
  } catch (err) {
    if (googleCertsCache?.certs) {
      return googleCertsCache.certs;
    }
    throw err;
  }
}

export interface VerifiedFirebaseTokenClaims {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseTokenClaims> {
  // Prefer Firebase Admin Auth when explicit service account is configured
  const adminAuth = await getAdminAuth();
  if (adminAuth) {
    try {
      const decoded = await adminAuth.verifyIdToken(idToken, true);
      const rawEmail = typeof decoded.email === 'string' ? decoded.email.trim() : '';
      if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
        throw new Error('Google account email is required.');
      }
      return {
        sub: decoded.uid,
        email: rawEmail,
        email_verified: Boolean(decoded.email_verified),
        name: typeof decoded.name === 'string' ? decoded.name.trim() : undefined,
      };
    } catch (adminErr: any) {
      const code = typeof adminErr?.code === 'string' ? adminErr.code : '';
      if (
        code === 'auth/id-token-expired' ||
        code === 'auth/id-token-revoked' ||
        code === 'auth/user-disabled' ||
        adminErr?.message === 'Google account email is required.'
      ) {
        throw adminErr;
      }
      // Fall through to stateless RS256 Google public cert verification on credential/IAM/project mismatch
      console.warn(
        '[verifyFirebaseIdToken] Falling back to RS256 public certificate verification:',
        adminErr?.message || code || 'admin verify unavailable'
      );
    }
  }

  // Fallback RS256 verification against Google public x509 certs (works without Service Account)
  const segments = idToken.split('.');
  if (segments.length !== 3) {
    throw new Error('Invalid Firebase ID token format.');
  }
  const [headerB64, payloadB64, signatureB64] = segments;
  const header = JSON.parse(
    Buffer.from(headerB64, 'base64url').toString('utf8')
  ) as { alg?: string; kid?: string };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Firebase token signing algorithm.');
  }

  let certs = await fetchGooglePublicCerts();
  let certPem = certs[header.kid];
  if (!certPem) {
    googleCertsCache = null;
    certs = await fetchGooglePublicCerts();
    certPem = certs[header.kid];
  }
  if (!certPem) {
    throw new Error('Matching Google public certificate not found.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const sigBuf = Buffer.from(signatureB64, 'base64url');
  if (!verifier.verify(certPem, sigBuf)) {
    throw new Error('Firebase ID token signature verification failed.');
  }

  const payload = JSON.parse(
    Buffer.from(payloadB64, 'base64url').toString('utf8')
  ) as Record<string, unknown>;

  const now = Math.floor(Date.now() / 1000);
  const allowedAudiences = getAllowedFirebaseProjectIds();
  const aud = typeof payload.aud === 'string' ? payload.aud.trim() : '';
  if (!aud || !allowedAudiences.includes(aud)) {
    throw new Error(
      `Firebase ID token audience mismatch (got "${aud || 'none'}", expected ${allowedAudiences.join(' or ')}).`
    );
  }
  if (payload.iss !== `https://securetoken.google.com/${aud}`) {
    throw new Error('Firebase ID token issuer mismatch.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= now) {
    throw new Error('Firebase ID token expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > now + 300) {
    throw new Error('Firebase ID token issued-at time is invalid.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub) {
    throw new Error('Firebase ID token subject missing.');
  }
  const firebaseIdentitiesEmail = Array.isArray(
    (payload.firebase as { identities?: { email?: unknown[] } } | undefined)?.identities?.email
  )
    ? (payload.firebase as { identities?: { email?: unknown[] } }).identities?.email?.[0]
    : undefined;
  const rawEmail =
    typeof payload.email === 'string' && EMAIL_REGEX.test(payload.email.trim())
      ? payload.email.trim()
      : typeof firebaseIdentitiesEmail === 'string' &&
          EMAIL_REGEX.test(firebaseIdentitiesEmail.trim())
        ? firebaseIdentitiesEmail.trim()
        : '';

  if (!rawEmail) {
    throw new Error('Google account email is required.');
  }

  return {
    sub: payload.sub,
    email: rawEmail,
    email_verified: Boolean(payload.email_verified),
    name: typeof payload.name === 'string' ? payload.name.trim() : undefined,
  };
}

function generateUniqueUsernameFromEmail(
  email: string,
  displayName: string | undefined,
  users: StoredUserAccount[]
): string {
  const existingSet = new Set(users.map((u) => u.usernameLower));
  const rawSeed =
    (email.split('@')[0] || displayName || 'iqro_user')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24) || 'iqro_user';
  const base = rawSeed.length >= 3 ? rawSeed : `${rawSeed}_user`.slice(0, 24);
  if (!existingSet.has(base.toLowerCase())) return base;
  for (let i = 2; i < 10000; i++) {
    const candidate = `${base.slice(0, 26)}_${i}`;
    if (!existingSet.has(candidate.toLowerCase())) return candidate;
  }
  return `user_${crypto.randomBytes(4).toString('hex')}`;
}

export function checkRateLimit(
  req: IncomingMessage,
  bucketKey: string,
  maxAttempts: number,
  windowMs: number
): boolean {
  const rawFwd = String(req.headers['x-forwarded-for'] || '');
  const ip = (rawFwd.split(',')[0] || req.socket?.remoteAddress || 'local').trim();
  const key = `${bucketKey}:${ip}`;
  const now = Date.now();
  const existing = rateLimitBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxAttempts) {
    return false;
  }
  existing.count += 1;
  return true;
}

function getEnvAdminCredentials(): {
  username: string;
  password: string;
} | null {
  const u = process.env.ADMIN_USERNAME?.trim();
  const p = process.env.ADMIN_PASSWORD?.trim();
  if (u && p) {
    return { username: u, password: p };
  }
  return null;
}

function requireAdminDevPayload(
  req: IncomingMessage,
  res: ServerResponse,
  secret: string
): AdminDevSessionPayload | null {
  const token = extractBearerToken(req);
  const verified = verifyToken<AdminDevSessionPayload>(token, secret, 'admin_dev');
  if (!verified) {
    sendAccountJson(res, 401, {
      code: 'ADMIN_UNAUTHORIZED',
      error: 'Admin developer authentication required.',
    });
    return null;
  }
  return verified;
}

function issueUserSessionToken(user: StoredUserAccount, sessionSecret: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  return signToken(
    {
      type: 'user',
      sub: user.id,
      username: user.username,
      role: user.role,
      sv: user.sessionVersion || 1,
      jti: crypto.randomBytes(12).toString('hex'),
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 7,
    },
    sessionSecret
  );
}

export async function handleAuthRegister(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (!checkRateLimit(req, 'auth', 25, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_ATTEMPTS',
      error: 'Too many attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password1 = typeof body.password1 === 'string' ? body.password1 : '';
  const password2 = typeof body.password2 === 'string' ? body.password2 : '';

  if (!USERNAME_REGEX.test(username)) {
    sendAccountJson(res, 400, {
      code: 'INVALID_USERNAME',
      error:
        'Username must be 3–32 characters using only letters, numbers, dots, underscores, or hyphens.',
    });
    return;
  }
  if (!EMAIL_REGEX.test(email)) {
    sendAccountJson(res, 400, {
      code: 'INVALID_EMAIL',
      error: 'Please enter a valid email address.',
    });
    return;
  }
  if (password1 !== password2) {
    sendAccountJson(res, 400, {
      code: 'PASSWORD_MISMATCH',
      error: 'Password 1 and Password 2 do not match.',
    });
    return;
  }

  const strength = validatePasswordStrength(password1);
  if (!strength.valid) {
    sendAccountJson(res, 400, {
      code: 'PASSWORD_WEAK',
      error: strength.reason || 'Weak password.',
    });
    return;
  }

  const store = await hydrateStoreFromFirestoreAdmin();
  const usernameLower = username.toLowerCase();
  const emailLower = email.toLowerCase();

  if (store.users.some((u) => u.usernameLower === usernameLower)) {
    sendAccountJson(res, 409, {
      code: 'USERNAME_TAKEN',
      error: 'Username is already taken. Please create a different username.',
    });
    return;
  }
  if (store.users.some((u) => u.emailLower === emailLower)) {
    sendAccountJson(res, 409, {
      code: 'EMAIL_TAKEN',
      error: 'Email address is already registered. Please sign in or reset your password.',
    });
    return;
  }

  const { hash, salt } = hashPassword(password1);
  const nowIso = new Date().toISOString();
  const newUser: StoredUserAccount = {
    id: crypto.randomUUID(),
    username,
    usernameLower,
    email,
    emailLower,
    authProvider: 'local',
    passwordHash: hash,
    passwordSalt: salt,
    role: 'siswa',
    status: 'active',
    sessionVersion: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.users.push(newUser);
  saveStore(store);
  await syncUserToFirestoreAdmin(newUser);

  const token = issueUserSessionToken(newUser, sessionSecret);

  sendAccountJson(res, 201, {
    token,
    user: sanitizeUser(newUser),
  });
}

export async function handleAuthLogin(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (!checkRateLimit(req, 'auth', 25, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_ATTEMPTS',
      error: 'Too many attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password) {
    sendAccountJson(res, 400, {
      code: 'MISSING_CREDENTIALS',
      error: 'Username and password are required.',
    });
    return;
  }

  const store = await hydrateStoreFromFirestoreAdmin();
  const normalizedInput = username.replace(/^@+/, '').trim().toLowerCase();
  const found = store.users.find(
    (u) => u.usernameLower === normalizedInput || u.emailLower === normalizedInput
  );

  if (!found || !verifyPasswordHash(password, found.passwordHash, found.passwordSalt)) {
    sendAccountJson(res, 401, {
      code: 'INVALID_CREDENTIALS',
      error: 'Invalid username or password.',
    });
    return;
  }

  if (found.status === 'suspended') {
    sendAccountJson(res, 403, {
      code: 'ACCOUNT_SUSPENDED',
      error: 'This account has been suspended by an administrator.',
    });
    return;
  }

  const token = issueUserSessionToken(found, sessionSecret);

  sendAccountJson(res, 200, {
    token,
    user: sanitizeUser(found),
  });
}

export async function handleAuthResetPassword(
  req: AccountRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (!checkRateLimit(req, 'auth', 25, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_ATTEMPTS',
      error: 'Too many attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password1 = typeof body.password1 === 'string' ? body.password1 : '';
  const password2 = typeof body.password2 === 'string' ? body.password2 : '';

  if (!username || !EMAIL_REGEX.test(email)) {
    sendAccountJson(res, 400, {
      code: 'USER_OR_EMAIL_NOT_FOUND',
      error: 'Username or email was not found.',
    });
    return;
  }

  const store = await hydrateStoreFromFirestoreAdmin();
  const usernameLower = username.replace(/^@+/, '').trim().toLowerCase();
  const emailLower = email.toLowerCase();
  const found = store.users.find(
    (u) => u.usernameLower === usernameLower && u.emailLower === emailLower
  );

  if (!found) {
    sendAccountJson(res, 404, {
      code: 'USER_OR_EMAIL_NOT_FOUND',
      error: 'Username or email was not found.',
    });
    return;
  }

  if (password1 !== password2) {
    sendAccountJson(res, 400, {
      code: 'PASSWORD_MISMATCH',
      error: 'Password 1 and Password 2 do not match.',
    });
    return;
  }

  const strength = validatePasswordStrength(password1);
  if (!strength.valid) {
    sendAccountJson(res, 400, {
      code: 'PASSWORD_WEAK',
      error: strength.reason || 'Weak password.',
    });
    return;
  }

  const { hash, salt } = hashPassword(password1);
  found.passwordHash = hash;
  found.passwordSalt = salt;
  found.sessionVersion = (found.sessionVersion || 1) + 1;
  found.updatedAt = new Date().toISOString();
  saveStore(store);
  await syncUserToFirestoreAdmin(found);

  sendAccountJson(res, 200, {
    success: true,
    message: 'Password has been reset successfully. Please sign in with your new password.',
  });
}

export async function handleAuthGoogleLogin(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (!checkRateLimit(req, 'auth', 25, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_ATTEMPTS',
      error: 'Too many attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  const idToken = typeof body?.idToken === 'string' ? body.idToken.trim() : '';
  if (!idToken || idToken.length > 8192) {
    sendAccountJson(res, 400, {
      code: 'INVALID_GOOGLE_TOKEN',
      error: 'Missing or invalid Google sign-in token.',
    });
    return;
  }

  try {
    const claims = await verifyFirebaseIdToken(idToken);
    const store = await hydrateStoreFromFirestoreAdmin();
    const emailLower = claims.email.toLowerCase();
    const nowIso = new Date().toISOString();

    let account = store.users.find(
      (u) =>
        u.firebaseUid === claims.sub ||
        u.id === claims.sub ||
        (Boolean(claims.email_verified) && u.emailLower === emailLower)
    );

    if (account) {
      if (account.status === 'suspended') {
        sendAccountJson(res, 403, {
          code: 'ACCOUNT_SUSPENDED',
          error: 'This account has been suspended by an administrator.',
        });
        return;
      }
      account.firebaseUid = claims.sub;
      account.email = claims.email;
      account.emailLower = emailLower;
      if (claims.name && !account.displayName) {
        account.displayName = claims.name;
      }
      account.updatedAt = nowIso;
    } else {
      const username = generateUniqueUsernameFromEmail(
        claims.email,
        claims.name,
        store.users
      );
      account = {
        id: claims.sub,
        username,
        usernameLower: username.toLowerCase(),
        email: claims.email,
        emailLower,
        ...(claims.name ? { displayName: claims.name } : {}),
        authProvider: 'google',
        firebaseUid: claims.sub,
        role: 'siswa',
        status: 'active',
        sessionVersion: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.users.push(account);
    }

    saveStore(store);
    await syncUserToFirestoreAdmin(account);

    const token = issueUserSessionToken(account, sessionSecret);

    sendAccountJson(res, 200, {
      token,
      user: sanitizeUser(account),
    });
  } catch (err: any) {
    const errMsg = typeof err?.message === 'string' ? err.message : '';
    const isUpstreamCertErr =
      /fetch Google signing certificates|fetch failed|timeout|ENOTFOUND|ECONNRESET/i.test(
        errMsg
      );
    console.warn('[auth/google-login] Verification failed:', errMsg || err);
    sendAccountJson(res, isUpstreamCertErr ? 503 : 401, {
      code: isUpstreamCertErr ? 'GOOGLE_CERTS_UNAVAILABLE' : 'GOOGLE_TOKEN_INVALID',
      error: isUpstreamCertErr
        ? 'Google verification service is temporarily busy. Please try again.'
        : 'Google sign-in verification failed. Please try signing in again.',
    });
  }
}

export function handleAuthLogout(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): void {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const token = extractBearerToken(req);
  revokeUserSessionToken(token, sessionSecret);
  sendAccountJson(res, 200, { success: true });
}

export async function handleAuthMe(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'GET') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const token = extractBearerToken(req);
  const verified = verifyUserSessionToken(token, sessionSecret);
  if (!verified) {
    sendAccountJson(res, 401, { authenticated: false });
    return;
  }
  const store = await hydrateStoreFromFirestoreAdmin();
  const user = store.users.find((u) => u.id === verified.sub);
  if (!user || user.status === 'suspended') {
    sendAccountJson(res, 401, { authenticated: false });
    return;
  }
  if (typeof verified.sv === 'number' && verified.sv !== (user.sessionVersion || 1)) {
    sendAccountJson(res, 401, { authenticated: false });
    return;
  }
  sendAccountJson(res, 200, {
    authenticated: true,
    user: sanitizeUser(user),
  });
}

// --- Administrator Back-End ("/iqro-sign-in" & "/iqro-admin-users") ---
// Self-registration is strictly disabled; only configured Admin accounts can sign in.

export function handleAdminDevStatus(req: AccountRequest, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const envCreds = getEnvAdminCredentials();
  const store = loadStore();
  const configuredByEnv = Boolean(envCreds);
  const hasConfiguredAdmin = Boolean(envCreds || store.adminDeveloper);
  sendAccountJson(res, 200, {
    configuredByEnv,
    hasConfiguredAdmin,
    setupRequired: false,
    firestoreAdminReady: isFirebaseAdminReady(),
    firestoreDiagnostic: getFirebaseAdminDiagnostic(),
  });
}

export async function handleAdminDevSetup(
  req: AccountRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  sendAccountJson(res, 403, {
    code: 'ADMIN_SETUP_DISABLED',
    error:
      'Self-registration is disabled for Administrator access. Sign in with configured ADMIN_USERNAME and ADMIN_PASSWORD credentials.',
  });
}

export async function handleAdminDevLogin(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (!checkRateLimit(req, 'admin', 15, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_ATTEMPTS',
      error: 'Too many attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  const envCreds = getEnvAdminCredentials();
  const store = loadStore();

  if (!envCreds && !store.adminDeveloper) {
    sendAccountJson(res, 503, {
      code: 'ADMIN_NOT_CONFIGURED',
      error:
        'Administrator credentials are not configured on the server. Set ADMIN_USERNAME and ADMIN_PASSWORD in environment variables.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password) {
    sendAccountJson(res, 400, {
      code: 'MISSING_CREDENTIALS',
      error: 'Admin username and password are required.',
    });
    return;
  }

  let valid = false;
  let resolvedUsername = username;

  if (envCreds) {
    const userOk = timingSafeStringEqual(username, envCreds.username);
    const passOk = timingSafeStringEqual(password, envCreds.password);
    valid = userOk && passOk;
    resolvedUsername = envCreds.username;
  } else if (store.adminDeveloper) {
    const userOk = timingSafeStringEqual(
      username.toLowerCase(),
      store.adminDeveloper.usernameLower
    );
    const passOk = verifyPasswordHash(
      password,
      store.adminDeveloper.passwordHash,
      store.adminDeveloper.passwordSalt
    );
    valid = userOk && passOk;
    resolvedUsername = store.adminDeveloper.username;
  }

  if (!valid) {
    sendAccountJson(res, 401, {
      code: 'INVALID_ADMIN_CREDENTIALS',
      error: 'Invalid admin developer credentials.',
    });
    return;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const token = signToken(
    {
      type: 'admin_dev',
      sub: resolvedUsername,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 12,
    },
    sessionSecret
  );

  await logAdminAudit('admin_login', resolvedUsername, resolvedUsername);

  sendAccountJson(res, 200, {
    token,
    admin: { username: resolvedUsername },
  });
}

export function handleAdminDevMe(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): void {
  if (req.method !== 'GET') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;
  sendAccountJson(res, 200, {
    authenticated: true,
    admin: { username: verified.sub || 'admin' },
  });
}

export async function handleAdminDevUsers(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method === 'POST') {
    await handleAdminDevCreateUser(req, res, sessionSecret);
    return;
  }
  if (req.method !== 'GET') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const store = await hydrateStoreFromFirestoreAdmin();
  const sorted = [...store.users]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(sanitizeUser);

  const summary = {
    total: sorted.length,
    kepala_sekolah: sorted.filter((u) => u.role === 'kepala_sekolah').length,
    guru_admin: sorted.filter((u) => u.role === 'guru_admin').length,
    siswa: sorted.filter((u) => u.role === 'siswa').length,
  };

  sendAccountJson(res, 200, {
    users: sorted,
    summary,
    relationships: store.relationships.filter((r) => r.status === 'active'),
    storageSource: isFirebaseAdminReady() ? 'firestore' : 'local_store',
    firestoreDiagnostic: getFirebaseAdminDiagnostic(),
    firestoreRuntimeError: getFirestoreRuntimeError(),
    firestoreConfigSummary: getFirebaseAdminConfigSummary(),
  });
}

export async function handleAdminDevCreateUser(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const body = await readAccountJsonBody(req);
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const displayName =
    typeof body.displayName === 'string' ? body.displayName.trim().slice(0, 120) : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role: IqroUserRole = VALID_ROLES.includes(body.role as IqroUserRole)
    ? (body.role as IqroUserRole)
    : 'siswa';
  const status: IqroUserStatus = VALID_STATUSES.includes(body.status as IqroUserStatus)
    ? (body.status as IqroUserStatus)
    : 'active';

  if (!USERNAME_REGEX.test(username)) {
    sendAccountJson(res, 400, {
      code: 'INVALID_USERNAME',
      error:
        'Username must be 3–32 characters using only letters, numbers, dots, underscores, or hyphens.',
    });
    return;
  }
  if (!EMAIL_REGEX.test(email)) {
    sendAccountJson(res, 400, {
      code: 'INVALID_EMAIL',
      error: 'Please enter a valid email address.',
    });
    return;
  }

  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    sendAccountJson(res, 400, {
      code: 'PASSWORD_WEAK',
      error: strength.reason || 'Weak password.',
    });
    return;
  }

  const store = await hydrateStoreFromFirestoreAdmin();
  const usernameLower = username.toLowerCase();
  const emailLower = email.toLowerCase();

  if (store.users.some((u) => u.usernameLower === usernameLower)) {
    sendAccountJson(res, 409, {
      code: 'USERNAME_TAKEN',
      error: 'Username is already taken.',
    });
    return;
  }
  if (store.users.some((u) => u.emailLower === emailLower)) {
    sendAccountJson(res, 409, {
      code: 'EMAIL_TAKEN',
      error: 'Email address is already registered.',
    });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const nowIso = new Date().toISOString();
  const newUser: StoredUserAccount = {
    id: crypto.randomUUID(),
    username,
    usernameLower,
    email,
    emailLower,
    ...(displayName ? { displayName } : {}),
    authProvider: 'local',
    passwordHash: hash,
    passwordSalt: salt,
    role,
    status,
    sessionVersion: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.users.push(newUser);
  saveStore(store);
  await syncUserToFirestoreAdmin(newUser);
  await logAdminAudit('admin_create_user', verified.sub, newUser.id, {
    username: newUser.username,
    role: newUser.role,
    status: newUser.status,
  });

  sendAccountJson(res, 201, { user: sanitizeUser(newUser) });
}

export async function handleAdminDevUpdateUser(
  req: AccountRequest,
  res: ServerResponse,
  targetId: string,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'PATCH') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const cleanId = String(targetId || '').trim();
  const store = await hydrateStoreFromFirestoreAdmin();
  const user = store.users.find((u) => u.id === cleanId);
  if (!user) {
    sendAccountJson(res, 404, {
      code: 'USER_NOT_FOUND',
      error: 'User account not found.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  if (typeof body.username === 'string' && body.username.trim()) {
    const nextUsername = body.username.trim();
    if (!USERNAME_REGEX.test(nextUsername)) {
      sendAccountJson(res, 400, {
        code: 'INVALID_USERNAME',
        error: 'Invalid username format.',
      });
      return;
    }
    const nextLower = nextUsername.toLowerCase();
    if (store.users.some((u) => u.id !== user.id && u.usernameLower === nextLower)) {
      sendAccountJson(res, 409, {
        code: 'USERNAME_TAKEN',
        error: 'Username is already taken.',
      });
      return;
    }
    user.username = nextUsername;
    user.usernameLower = nextLower;
  }

  if (typeof body.email === 'string' && body.email.trim()) {
    const nextEmail = body.email.trim();
    if (!EMAIL_REGEX.test(nextEmail)) {
      sendAccountJson(res, 400, {
        code: 'INVALID_EMAIL',
        error: 'Please enter a valid email address.',
      });
      return;
    }
    const nextEmailLower = nextEmail.toLowerCase();
    if (store.users.some((u) => u.id !== user.id && u.emailLower === nextEmailLower)) {
      sendAccountJson(res, 409, {
        code: 'EMAIL_TAKEN',
        error: 'Email address is already registered.',
      });
      return;
    }
    user.email = nextEmail;
    user.emailLower = nextEmailLower;
  }

  if (typeof body.displayName === 'string') {
    const cleanName = body.displayName.trim().slice(0, 120);
    if (cleanName) {
      user.displayName = cleanName;
    } else {
      delete user.displayName;
    }
  }

  if (body.role !== undefined) {
    if (!VALID_ROLES.includes(body.role as IqroUserRole)) {
      sendAccountJson(res, 400, {
        code: 'INVALID_ROLE',
        error: 'Role must be one of: siswa, guru_admin, kepala_sekolah.',
      });
      return;
    }
    user.role = body.role as IqroUserRole;
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status as IqroUserStatus)) {
      sendAccountJson(res, 400, {
        code: 'INVALID_STATUS',
        error: 'Status must be active or suspended.',
      });
      return;
    }
    user.status = body.status as IqroUserStatus;
    if (user.status === 'suspended') {
      user.sessionVersion = (user.sessionVersion || 1) + 1;
    }
  }

  if (typeof body.password === 'string' && body.password.length > 0) {
    const strength = validatePasswordStrength(body.password);
    if (!strength.valid) {
      sendAccountJson(res, 400, {
        code: 'PASSWORD_WEAK',
        error: strength.reason || 'Weak password.',
      });
      return;
    }
    const { hash, salt } = hashPassword(body.password);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    user.sessionVersion = (user.sessionVersion || 1) + 1;
  }

  user.updatedAt = new Date().toISOString();
  saveStore(store);
  await syncUserToFirestoreAdmin(user);
  await logAdminAudit('admin_update_user', verified.sub, user.id, {
    username: user.username,
    role: user.role,
    status: user.status,
  });

  sendAccountJson(res, 200, { user: sanitizeUser(user) });
}

export async function handleAdminDevDeleteUser(
  req: AccountRequest,
  res: ServerResponse,
  targetId: string,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'DELETE') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const cleanId = String(targetId || '').trim();
  const store = await hydrateStoreFromFirestoreAdmin();
  const idx = store.users.findIndex((u) => u.id === cleanId);
  if (idx === -1) {
    sendAccountJson(res, 404, {
      code: 'USER_NOT_FOUND',
      error: 'User account not found.',
    });
    return;
  }

  const [removed] = store.users.splice(idx, 1);
  const removedRels = store.relationships.filter(
    (r) => r.teacherId === removed.id || r.studentId === removed.id
  );
  store.relationships = store.relationships.filter(
    (r) => r.teacherId !== removed.id && r.studentId !== removed.id
  );
  saveStore(store);

  await deleteUserFromFirestoreAdmin(removed);
  const db = await getAdminDb();
  if (db) {
    for (const rel of removedRels) {
      await db
        .collection('teachers')
        .doc(rel.teacherUid)
        .collection('students')
        .doc(rel.studentUid)
        .delete()
        .catch(() => undefined);
      await db
        .collection('admin')
        .doc('relationships')
        .collection('links')
        .doc(rel.id)
        .delete()
        .catch(() => undefined);
    }
  }

  await logAdminAudit('admin_delete_user', verified.sub, removed.id, {
    username: removed.username,
  });

  sendAccountJson(res, 200, { success: true, id: removed.id });
}

export async function handleAdminDevUserRole(
  req: AccountRequest,
  res: ServerResponse,
  targetId: string,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'PATCH') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const body = await readAccountJsonBody(req);
  const role = body?.role as IqroUserRole;
  const cleanId = String(targetId || '').trim();

  if (!cleanId || !VALID_ROLES.includes(role)) {
    sendAccountJson(res, 400, {
      code: 'INVALID_ROLE',
      error: 'Role must be one of: siswa, guru_admin, kepala_sekolah.',
    });
    return;
  }

  const store = await hydrateStoreFromFirestoreAdmin();
  const user = store.users.find((u) => u.id === cleanId);
  if (!user) {
    sendAccountJson(res, 404, {
      code: 'USER_NOT_FOUND',
      error: 'User account not found.',
    });
    return;
  }

  user.role = role;
  user.updatedAt = new Date().toISOString();
  saveStore(store);
  await syncUserToFirestoreAdmin(user);
  await logAdminAudit('admin_change_role', verified.sub, user.id, { role });

  sendAccountJson(res, 200, {
    user: sanitizeUser(user),
  });
}

export async function handleAdminDevRelationships(
  req: AccountRequest,
  res: ServerResponse,
  relId?: string,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const store = await hydrateStoreFromFirestoreAdmin();
  const db = await getAdminDb();

  if (req.method === 'GET') {
    sendAccountJson(res, 200, {
      relationships: store.relationships.filter((r) => r.status === 'active'),
      storageSource: isFirebaseAdminReady() ? 'firestore' : 'local_store',
      firestoreDiagnostic: getFirebaseAdminDiagnostic(),
    });
    return;
  }

  if (req.method === 'POST') {
    const body = await readAccountJsonBody(req);
    const teacherId = typeof body.teacherId === 'string' ? body.teacherId.trim() : '';
    const studentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
    const teacher = store.users.find((u) => u.id === teacherId);
    const student = store.users.find((u) => u.id === studentId);

    if (!teacher || !student || teacher.id === student.id) {
      sendAccountJson(res, 400, {
        code: 'INVALID_RELATIONSHIP',
        error: 'Valid teacher and distinct student accounts are required.',
      });
      return;
    }
    if (teacher.role !== 'guru_admin' && teacher.role !== 'kepala_sekolah') {
      sendAccountJson(res, 400, {
        code: 'INVALID_TEACHER_ROLE',
        error: 'Selected teacher account must have role guru_admin or kepala_sekolah.',
      });
      return;
    }

    const teacherUid = getEffectiveUid(teacher);
    const studentUid = getEffectiveUid(student);
    const id = `${teacherUid}__${studentUid}`;
    const nowIso = new Date().toISOString();

    const rel: TeacherStudentRelationship = {
      id,
      teacherId: teacher.id,
      teacherUid,
      teacherUsername: teacher.username,
      teacherEmail: teacher.email,
      studentId: student.id,
      studentUid,
      studentUsername: student.username,
      studentEmail: student.email,
      studentName: student.displayName || student.username,
      status: 'active',
      assignedBy: verified.sub,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const existingIdx = store.relationships.findIndex((r) => r.id === id);
    if (existingIdx >= 0) {
      store.relationships[existingIdx] = {
        ...store.relationships[existingIdx],
        ...rel,
        createdAt: store.relationships[existingIdx].createdAt,
      };
    } else {
      store.relationships.push(rel);
    }
    saveStore(store);

    if (db) {
      try {
        const ts = await getServerTimestampValue();
        await db
          .collection('teachers')
          .doc(teacherUid)
          .collection('students')
          .doc(studentUid)
          .set(
            {
              teacherUid,
              studentUid,
              studentName: rel.studentName,
              studentEmail: rel.studentEmail,
              status: 'active',
              assignedBy: verified.sub,
              createdAt: ts,
              updatedAt: ts,
            },
            { merge: true }
          );
        await db.collection('admin').doc('relationships').collection('links').doc(id).set(rel);
      } catch (err) {
        console.warn('[AccountStore] Firestore relationship write warning:', err);
      }
    }

    await logAdminAudit('admin_link_teacher_student', verified.sub, id, {
      teacherUid,
      studentUid,
    });

    sendAccountJson(res, 201, { relationship: rel });
    return;
  }

  if (req.method === 'DELETE') {
    const cleanRelId = String(relId || '').trim();
    const idx = store.relationships.findIndex((r) => r.id === cleanRelId);
    if (idx === -1) {
      sendAccountJson(res, 404, {
        code: 'RELATIONSHIP_NOT_FOUND',
        error: 'Relationship not found.',
      });
      return;
    }
    const [removed] = store.relationships.splice(idx, 1);
    saveStore(store);

    if (db) {
      await db
        .collection('teachers')
        .doc(removed.teacherUid)
        .collection('students')
        .doc(removed.studentUid)
        .delete()
        .catch(() => undefined);
      await db
        .collection('admin')
        .doc('relationships')
        .collection('links')
        .doc(removed.id)
        .delete()
        .catch(() => undefined);
    }

    await logAdminAudit('admin_unlink_teacher_student', verified.sub, removed.id);
    sendAccountJson(res, 200, { success: true, id: removed.id });
    return;
  }

  sendAccountJson(res, 405, { error: 'Method not allowed.' });
}

export async function handleAdminDevGuruNgajiRecords(
  req: AccountRequest,
  res: ServerResponse,
  sessionSecret = getSharedSessionSecret()
): Promise<void> {
  if (req.method !== 'GET') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const verified = requireAdminDevPayload(req, res, sessionSecret);
  if (!verified) return;

  const db = await getAdminDb();
  if (!db) {
    sendAccountJson(res, 200, {
      records: [],
      storageSource: 'local_store',
      firestoreDiagnostic: getFirebaseAdminDiagnostic(),
    });
    return;
  }

  try {
    const snap = await withFirestoreTimeout(
      db.collectionGroup('guruNgajiRecords').limit(100).get(),
      6000,
      undefined,
      (err) => {
        recordFirestoreRuntimeError(err);
      }
    );
    if (!snap) {
      sendAccountJson(res, 200, {
        records: [],
        storageSource: 'firestore',
        firestoreDiagnostic: 'CONNECTED',
        firestoreRuntimeError: getFirestoreRuntimeError(),
      });
      return;
    }

    const records = snap.docs
      .map((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const rawCreated = d.createdAt as { toDate?: () => Date } | string | undefined;
        const createdAtIso =
          rawCreated && typeof rawCreated === 'object' && typeof rawCreated.toDate === 'function'
            ? rawCreated.toDate().toISOString()
            : typeof rawCreated === 'string'
            ? rawCreated
            : new Date().toISOString();
        return {
          recordId: String(d.recordId || docSnap.id),
          uid: String(d.uid || ''),
          kind: String(d.kind || 'classroom'),
          title: String(d.title || 'Untitled'),
          subtitle: String(d.subtitle || ''),
          externalId: String(d.externalId || ''),
          externalUrl: String(d.externalUrl || ''),
          status: String(d.status || 'active'),
          createdAtIso,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    sendAccountJson(res, 200, {
      records,
      storageSource: 'firestore',
      firestoreDiagnostic: 'CONNECTED',
      firestoreRuntimeError: null,
    });
  } catch (err) {
    const runtimeCode = recordFirestoreRuntimeError(err);
    sendAccountJson(res, 200, {
      records: [],
      storageSource: 'firestore',
      firestoreDiagnostic: 'CONNECTED',
      firestoreRuntimeError: runtimeCode,
    });
  }
}
