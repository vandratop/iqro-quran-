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

const RESOLVED_PROJECT_ID =
  cleanEnvString(process.env.FIREBASE_PROJECT_ID) ||
  appletConfig.projectId ||
  'gen-lang-client-0034257006';

const RESOLVED_DATABASE_ID =
  cleanEnvString(process.env.FIREBASE_DATABASE_ID) ||
  appletConfig.firestoreDatabaseId ||
  'ai-studio-iqroqurandigital-28b2cf78-5525-45a0-a671-ccd977c75645';

let cachedAdminApp: App | null = null;
let cachedAdminDb: Firestore | null = null;
let cachedAdminAuth: Auth | null = null;
let cachedFieldValue: typeof FieldValue | null = null;
let invalidKeyWarningLogged = false;

export async function withFirestoreTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 3500,
  fallbackValue?: T
): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    return await Promise.race([
      promise,
      new Promise<T | undefined>((resolve) => {
        timer = setTimeout(() => resolve(fallbackValue), timeoutMs);
      }),
    ]);
  } catch {
    return fallbackValue;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function stripOuterQuotesAndComma(value: string): string {
  let s = value.trim().replace(/,$/, '').trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function formatPemBlock(pem: string): string {
  const normalized = pem
    .replace(/\\\\n/g, '\n')
    .replace(/\\n/g, '\n')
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

  if (candidate.startsWith('{')) {
    try {
      const parsedJson = JSON.parse(candidate) as Record<string, unknown>;
      if (typeof parsedJson.private_key === 'string') {
        candidate = parsedJson.private_key;
      }
      if (typeof parsedJson.client_email === 'string') {
        extractedEmail = parsedJson.client_email.trim();
      }
      if (typeof parsedJson.project_id === 'string') {
        extractedProjectId = parsedJson.project_id.trim();
      }
    } catch {
      // Continue below
    }
  }

  if (!candidate.includes('-----BEGIN')) {
    try {
      const decoded = Buffer.from(candidate.replace(/\s+/g, ''), 'base64').toString('utf8').trim();
      if (decoded.startsWith('{')) {
        const parsedJson = JSON.parse(decoded) as Record<string, unknown>;
        if (typeof parsedJson.private_key === 'string') {
          candidate = parsedJson.private_key;
        }
        if (typeof parsedJson.client_email === 'string') {
          extractedEmail = parsedJson.client_email.trim();
        }
        if (typeof parsedJson.project_id === 'string') {
          extractedProjectId = parsedJson.project_id.trim();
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

function getServiceAccountCredentials(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  const envJson =
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ||
    '';
  const envClientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim() || '';
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY || envJson || '';
  if (!rawPrivateKey.trim()) {
    return null;
  }

  const parsedKey = normalizeServiceAccountPrivateKey(rawPrivateKey);
  if (!parsedKey) {
    if (!invalidKeyWarningLogged) {
      invalidKeyWarningLogged = true;
      console.warn(
        '[FirebaseAdmin] Service account private key could not be parsed as a valid PEM private key; using RS256 public verification fallback.'
      );
    }
    return null;
  }

  const clientEmail = envClientEmail || parsedKey.clientEmail || '';
  if (!clientEmail || !clientEmail.includes('@')) {
    return null;
  }

  return {
    projectId: parsedKey.projectId || RESOLVED_PROJECT_ID,
    clientEmail,
    privateKey: parsedKey.privateKey,
  };
}

export function getFirebaseAdminDiagnostic(): FirebaseAdminDiagnostic {
  const envJson =
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ||
    '';
  const envClientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim() || '';
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY || envJson || '';

  if (!rawPrivateKey.trim() && !envClientEmail) {
    return 'MISSING_ENV';
  }
  if (!rawPrivateKey.trim()) {
    return 'INVALID_KEY';
  }
  const parsedKey = normalizeServiceAccountPrivateKey(rawPrivateKey);
  if (!parsedKey) {
    return 'INVALID_KEY';
  }
  const resolvedEmail = envClientEmail || parsedKey.clientEmail || '';
  if (!resolvedEmail || !resolvedEmail.includes('@')) {
    return 'MISSING_CLIENT_EMAIL';
  }
  return 'CONNECTED';
}

export function isFirebaseAdminReady(): boolean {
  return Boolean(getServiceAccountCredentials());
}

export function getAdminDatabaseId(): string {
  return RESOLVED_DATABASE_ID;
}

export function getAdminProjectId(): string {
  return RESOLVED_PROJECT_ID;
}

async function getOrInitAdminApp(): Promise<App | null> {
  if (cachedAdminApp) return cachedAdminApp;
  const creds = getServiceAccountCredentials();
  if (!creds) return null;

  try {
    const { cert, getApps, initializeApp } = await import('firebase-admin/app');
    const existing = getApps().find((a) => a.name === 'iqro-admin');
    if (existing) {
      cachedAdminApp = existing;
      return cachedAdminApp;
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
  if (cachedAdminDb) return cachedAdminDb;
  const app = await getOrInitAdminApp();
  if (!app) return null;
  try {
    const firestoreMod = await import('firebase-admin/firestore');
    cachedFieldValue = firestoreMod.FieldValue;
    cachedAdminDb = firestoreMod.getFirestore(app, RESOLVED_DATABASE_ID);
    return cachedAdminDb;
  } catch (err) {
    console.warn('[FirebaseAdmin] Firestore Admin unavailable:', err instanceof Error ? err.message : err);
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
