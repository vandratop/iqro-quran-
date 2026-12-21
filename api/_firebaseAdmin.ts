import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { App } from 'firebase-admin/app';
import type { Auth } from 'firebase-admin/auth';
import type { FieldValue, Firestore } from 'firebase-admin/firestore';

interface AppletFirebaseConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

function readAppletConfig(): AppletFirebaseConfig {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf8')) as AppletFirebaseConfig;
    }
  } catch {
    // Ignore read/parse errors and use defaults
  }
  return {};
}

const appletConfig = readAppletConfig();

function cleanEnvString(val?: string): string {
  const trimmed = (val || '').trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const DEFAULT_PROJECT_ID = appletConfig.projectId || 'gen-lang-client-0034257006';
const DEFAULT_DATABASE_ID =
  appletConfig.firestoreDatabaseId ||
  'ai-studio-iqroqurandigital-28b2cf78-5525-45a0-a671-ccd977c75645';

let cachedAdminApp: App | null = null;
let cachedAdminDb: Firestore | null = null;
let cachedAdminAuth: Auth | null = null;
let cachedFieldValue: typeof FieldValue | null = null;
let cachedCredentialFingerprint = '';
let cachedDatabaseIdForDb = '';
let invalidKeyWarningLogged = false;
let lastFirestoreRuntimeError: string | null = null;

export type FirestoreRuntimeErrorCode =
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'DEADLINE_EXCEEDED'
  | 'UNAVAILABLE'
  | 'UNAUTHENTICATED'
  | 'FAILED_PRECONDITION'
  | 'FIRESTORE_ERROR';

export function classifyFirestoreRuntimeError(err: unknown): FirestoreRuntimeErrorCode {
  const codeRaw = (err as { code?: unknown } | null)?.code;
  const msg = String((err as { message?: unknown } | null)?.message || err || '');
  if (codeRaw === 7 || /PERMISSION_DENIED|permission denied|insufficient permissions/i.test(msg)) {
    return 'PERMISSION_DENIED';
  }
  if (codeRaw === 5 || /NOT_FOUND|database .* does not exist/i.test(msg)) {
    return 'NOT_FOUND';
  }
  if (codeRaw === 4 || /DEADLINE_EXCEEDED|timeout|timed out/i.test(msg)) {
    return 'DEADLINE_EXCEEDED';
  }
  if (codeRaw === 14 || /UNAVAILABLE|ECONNRESET|ENOTFOUND|network/i.test(msg)) {
    return 'UNAVAILABLE';
  }
  if (codeRaw === 16 || /UNAUTHENTICATED|invalid_grant|Invalid JWT/i.test(msg)) {
    return 'UNAUTHENTICATED';
  }
  if (codeRaw === 9 || /FAILED_PRECONDITION|requires an index/i.test(msg)) {
    return 'FAILED_PRECONDITION';
  }
  return 'FIRESTORE_ERROR';
}

export function recordFirestoreRuntimeError(err: unknown): FirestoreRuntimeErrorCode {
  const code = classifyFirestoreRuntimeError(err);
  lastFirestoreRuntimeError = code;
  console.warn(`[FirebaseAdmin] Firestore runtime error (${code}):`, err instanceof Error ? err.message : code);
  return code;
}

export function clearFirestoreRuntimeError(): void {
  lastFirestoreRuntimeError = null;
}

export function getFirestoreRuntimeError(): string | null {
  return lastFirestoreRuntimeError;
}

export async function withFirestoreTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 5000,
  fallbackValue?: T,
  onError?: (err: unknown) => void
): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<T | undefined>((resolve, reject) => {
        timer = setTimeout(
          () => reject(new Error(`FIRESTORE_TIMEOUT_AFTER_${timeoutMs}MS`)),
          timeoutMs
        );
      }),
    ]);
  } catch (err) {
    if (onError) onError(err);
    return fallbackValue;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function stripOuterQuotesAndComma(value: string): string {
  let s = value.trim().replace(/,$/, '').trim();
  // Strip optional JSON key prefix when someone copies just `"private_key": "..."`
  const keyPrefixMatch = /^["']?private_key["']?\s*:\s*([\s\S]+)$/i.exec(s);
  if (keyPrefixMatch) {
    s = keyPrefixMatch[1].trim().replace(/,$/, '').trim();
  }
  for (let i = 0; i < 2; i++) {
    if (
      (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
      (s.startsWith("'") && s.endsWith("'") && s.length >= 2) ||
      (s.startsWith('`') && s.endsWith('`') && s.length >= 2)
    ) {
      s = s.slice(1, -1).trim();
    }
  }
  return s;
}

function tryParseJsonLenient(raw: string): Record<string, unknown> | null {
  const candidates = [raw, raw.replace(/\\"/g, '"')];
  for (const text of candidates) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      if (typeof parsed === 'string' && parsed.trim().startsWith('{')) {
        const inner = JSON.parse(parsed.trim());
        if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
          return inner as Record<string, unknown>;
        }
      }
    } catch {
      // Retry with control characters escaped inside JSON strings (common Vercel multiline paste issue)
      try {
        const sanitized = text.replace(/\r\n/g, '\\n').replace(/\r/g, '\\n').replace(/\n/g, '\\n');
        const parsed = JSON.parse(sanitized);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        // Try regex extraction for service account fields when outer JSON has stray characters
      }
    }
  }

  const pkMatch = /"private_key"\s*:\s*"([\s\S]*?)"/.exec(raw);
  if (pkMatch) {
    const emMatch = /"client_email"\s*:\s*"([^"]+)"/.exec(raw);
    const pjMatch = /"project_id"\s*:\s*"([^"]+)"/.exec(raw);
    return {
      private_key: pkMatch[1],
      ...(emMatch ? { client_email: emMatch[1] } : {}),
      ...(pjMatch ? { project_id: pjMatch[1] } : {}),
    };
  }
  return null;
}

function formatPemBlock(pem: string): string {
  const normalized = pem
    .replace(/\\\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\n')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  const match =
    /(-----BEGIN [A-Z0-9 ]+-----)([\s\S]+?)(-----END [A-Z0-9 ]+-----)/.exec(
      normalized
    );
  if (!match) {
    return normalized;
  }

  const header = match[1];
  const footer = match[3];
  const bodyClean = match[2].replace(/\s+/g, '');
  if (!bodyClean) return normalized;

  const lines = bodyClean.match(/.{1,64}/g) || [bodyClean];
  return `${header}\n${lines.join('\n')}\n${footer}\n`;
}

export function normalizeServiceAccountPrivateKey(rawValue: string): {
  privateKey: string;
  clientEmail?: string;
  projectId?: string;
} | null {
  if (!rawValue || typeof rawValue !== 'string') return null;

  let candidate = stripOuterQuotesAndComma(rawValue);
  let extractedEmail: string | undefined;
  let extractedProjectId: string | undefined;

  if (rawValue.trim().startsWith('"')) {
    try {
      const parsedStr = JSON.parse(rawValue.trim());
      if (typeof parsedStr === 'string') {
        candidate = parsedStr.trim();
      }
    } catch {
      // Continue with standard normalization
    }
  }

  if (candidate.startsWith('{') || candidate.includes('"private_key"')) {
    const parsedJson = tryParseJsonLenient(candidate);
    if (parsedJson) {
      if (typeof parsedJson.private_key === 'string') {
        candidate = parsedJson.private_key;
      }
      if (typeof parsedJson.client_email === 'string') {
        extractedEmail = parsedJson.client_email.trim();
      }
      if (typeof parsedJson.project_id === 'string') {
        extractedProjectId = parsedJson.project_id.trim();
      }
    }
  }

  if (!candidate.includes('-----BEGIN')) {
    try {
      const decoded = Buffer.from(candidate.replace(/\s+/g, ''), 'base64').toString('utf8').trim();
      if (decoded.startsWith('{') || decoded.includes('"private_key"')) {
        const parsedJson = tryParseJsonLenient(decoded);
        if (parsedJson) {
          if (typeof parsedJson.private_key === 'string') {
            candidate = parsedJson.private_key;
          }
          if (typeof parsedJson.client_email === 'string') {
            extractedEmail = parsedJson.client_email.trim();
          }
          if (typeof parsedJson.project_id === 'string') {
            extractedProjectId = parsedJson.project_id.trim();
          }
        }
      } else if (decoded.includes('-----BEGIN')) {
        candidate = decoded;
      }
    } catch {
      // Not valid base64; fall through
    }
  }

  const formattedPem = formatPemBlock(stripOuterQuotesAndComma(candidate));
  if (!formattedPem.includes('-----BEGIN') || !formattedPem.includes('PRIVATE KEY-----')) {
    return null;
  }

  try {
    crypto.createPrivateKey(formattedPem);
    return {
      privateKey: formattedPem,
      clientEmail: extractedEmail,
      projectId: extractedProjectId,
    };
  } catch {
    return null;
  }
}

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

function getEnvJsonCandidate(): string {
  return (
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ||
    ''
  );
}

function getServiceAccountCredentials(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  const envJson = getEnvJsonCandidate();
  const envClientEmail = cleanEnvString(process.env.FIREBASE_CLIENT_EMAIL);
  const envPrivateKey = process.env.FIREBASE_PRIVATE_KEY || '';

  // Try every configured source so a stale/malformed FIREBASE_PRIVATE_KEY never shadows a valid FIREBASE_SERVICE_ACCOUNT_JSON
  const candidates = [envJson, envPrivateKey].filter((v) => v.trim().length > 0);
  if (candidates.length === 0) {
    return null;
  }

  let foundValidKeyWithoutEmail = false;
  for (const rawCandidate of candidates) {
    const parsedKey = normalizeServiceAccountPrivateKey(rawCandidate);
    if (!parsedKey) continue;
    const clientEmail = parsedKey.clientEmail || envClientEmail || '';
    if (clientEmail && clientEmail.includes('@')) {
      return {
        projectId: parsedKey.projectId || getAdminProjectId(),
        clientEmail,
        privateKey: parsedKey.privateKey,
      };
    }
    foundValidKeyWithoutEmail = true;
  }

  if (!foundValidKeyWithoutEmail && !invalidKeyWarningLogged) {
    invalidKeyWarningLogged = true;
    console.warn(
      '[FirebaseAdmin] Service account credentials could not be parsed as a valid PEM private key; using RS256 public verification fallback.'
    );
  }
  return null;
}

export function getFirebaseAdminDiagnostic(): FirebaseAdminDiagnostic {
  const envJson = getEnvJsonCandidate();
  const envClientEmail = cleanEnvString(process.env.FIREBASE_CLIENT_EMAIL);
  const envPrivateKey = process.env.FIREBASE_PRIVATE_KEY || '';

  if (!envJson.trim() && !envPrivateKey.trim() && !envClientEmail) {
    return 'MISSING_ENV';
  }
  const creds = getServiceAccountCredentials();
  if (creds) {
    return 'CONNECTED';
  }

  const anyValidKey =
    (envJson.trim() ? Boolean(normalizeServiceAccountPrivateKey(envJson)) : false) ||
    (envPrivateKey.trim() ? Boolean(normalizeServiceAccountPrivateKey(envPrivateKey)) : false);
  if (anyValidKey) {
    return 'MISSING_CLIENT_EMAIL';
  }
  return 'INVALID_KEY';
}

export function getFirebaseAdminConfigSummary(): FirebaseAdminConfigSummary {
  const envJson = getEnvJsonCandidate();
  const envClientEmail = cleanEnvString(process.env.FIREBASE_CLIENT_EMAIL);
  const envPrivateKey = process.env.FIREBASE_PRIVATE_KEY || '';
  const hasJson = envJson.trim().length > 0;
  const hasPk = envPrivateKey.trim().length > 0;

  return {
    hasServiceAccountJson: hasJson,
    hasClientEmail: envClientEmail.length > 0 && envClientEmail.includes('@'),
    hasPrivateKey: hasPk,
    hasProjectIdOverride: cleanEnvString(process.env.FIREBASE_PROJECT_ID).length > 0,
    hasDatabaseIdOverride: cleanEnvString(process.env.FIREBASE_DATABASE_ID).length > 0,
    serviceAccountJsonValid: hasJson ? Boolean(normalizeServiceAccountPrivateKey(envJson)) : false,
    privateKeyValid: hasPk ? Boolean(normalizeServiceAccountPrivateKey(envPrivateKey)) : false,
    projectId: getAdminProjectId(),
    databaseId: getAdminDatabaseId(),
    runtimeError: lastFirestoreRuntimeError,
  };
}

export function isFirebaseAdminReady(): boolean {
  return Boolean(getServiceAccountCredentials());
}

export function getAdminDatabaseId(): string {
  return cleanEnvString(process.env.FIREBASE_DATABASE_ID) || DEFAULT_DATABASE_ID;
}

export function getAdminProjectId(): string {
  return cleanEnvString(process.env.FIREBASE_PROJECT_ID) || DEFAULT_PROJECT_ID;
}

async function getOrInitAdminApp(): Promise<App | null> {
  const creds = getServiceAccountCredentials();
  if (!creds) return null;
  const fingerprint = `${creds.projectId}|${creds.clientEmail}|${crypto
    .createHash('sha256')
    .update(creds.privateKey, 'utf8')
    .digest('hex')
    .slice(0, 16)}`;

  if (cachedAdminApp && cachedCredentialFingerprint === fingerprint) {
    return cachedAdminApp;
  }

  try {
    const { cert, deleteApp, getApps, initializeApp } = await import('firebase-admin/app');
    const existing = getApps().find((a) => a.name === 'iqro-admin');
    if (existing && cachedCredentialFingerprint === fingerprint) {
      cachedAdminApp = existing;
      return cachedAdminApp;
    }
    if (existing) {
      await deleteApp(existing).catch(() => undefined);
      cachedAdminDb = null;
      cachedAdminAuth = null;
    }

    cachedAdminApp = initializeApp(
      {
        credential: cert({
          projectId: creds.projectId,
          clientEmail: creds.clientEmail,
          privateKey: creds.privateKey,
        }),
        projectId: creds.projectId,
      },
      'iqro-admin'
    );
    cachedCredentialFingerprint = fingerprint;
    cachedAdminDb = null;
    cachedAdminAuth = null;
    return cachedAdminApp;
  } catch (err) {
    if (!invalidKeyWarningLogged) {
      invalidKeyWarningLogged = true;
      console.warn(
        '[FirebaseAdmin] Could not initialize Admin SDK; using fallback verification:',
        err instanceof Error ? err.message : err
      );
    }
    return null;
  }
}

export async function getAdminDb(): Promise<Firestore | null> {
  const targetDbId = getAdminDatabaseId();
  const app = await getOrInitAdminApp();
  if (!app) return null;
  if (cachedAdminDb && cachedDatabaseIdForDb === targetDbId) {
    return cachedAdminDb;
  }
  try {
    const firestoreMod = await import('firebase-admin/firestore');
    cachedFieldValue = firestoreMod.FieldValue;
    cachedAdminDb =
      targetDbId && targetDbId !== '(default)'
        ? firestoreMod.getFirestore(app, targetDbId)
        : firestoreMod.getFirestore(app);
    cachedDatabaseIdForDb = targetDbId;
    return cachedAdminDb;
  } catch (err) {
    recordFirestoreRuntimeError(err);
    return null;
  }
}

export async function getServerTimestampValue(): Promise<unknown> {
  if (cachedFieldValue) {
    return cachedFieldValue.serverTimestamp();
  }
  try {
    const firestoreMod = await import('firebase-admin/firestore');
    cachedFieldValue = firestoreMod.FieldValue;
    return cachedFieldValue.serverTimestamp();
  } catch {
    return new Date().toISOString();
  }
}

export async function getAdminAuth(): Promise<Auth | null> {
  if (cachedAdminAuth) return cachedAdminAuth;
  const app = await getOrInitAdminApp();
  if (!app) return null;
  try {
    const { getAuth } = await import('firebase-admin/auth');
    cachedAdminAuth = getAuth(app);
    return cachedAdminAuth;
  } catch (err) {
    console.warn('[FirebaseAdmin] Auth Admin unavailable:', err instanceof Error ? err.message : err);
    return null;
  }
}

export async function logAdminAudit(
  action: string,
  actor: string,
  target: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  const db = await getAdminDb();
  if (!db) return;
  try {
    const ts = await getServerTimestampValue();
    await withFirestoreTimeout(
      db.collection('admin').doc('auditLogs').collection('entries').add({
        action: action.slice(0, 80),
        actor: actor.slice(0, 80),
        target: target.slice(0, 128),
        details,
        createdAt: ts,
      }),
      2500
    );
  } catch (err) {
    console.warn('[FirebaseAdmin] Audit log write skipped:', err);
  }
}
