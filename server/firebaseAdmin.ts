import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore';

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
let invalidKeyWarningLogged = false;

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

  // Support JSON stringified private key ("-----BEGIN...\n...")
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

  // Support full service-account JSON pasted into FIREBASE_PRIVATE_KEY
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

  // Support base64-encoded PEM or service-account JSON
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

function getServiceAccountCredentials(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  const envClientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim() || '';
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY || '';
  if (!rawPrivateKey.trim()) {
    return null;
  }

  const parsedKey = normalizeServiceAccountPrivateKey(rawPrivateKey);
  if (!parsedKey) {
    if (!invalidKeyWarningLogged) {
      invalidKeyWarningLogged = true;
      console.warn(
        '[FirebaseAdmin] FIREBASE_PRIVATE_KEY could not be parsed as a valid PEM private key; using RS256 public verification fallback.'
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

/**
 * True only when explicit, valid Service Account credentials are configured on the server.
 * Prevents ADC 7 PERMISSION_DENIED and invalid-key errors on Starter Tier previews.
 */
export function isFirebaseAdminReady(): boolean {
  return Boolean(getServiceAccountCredentials());
}

export function getAdminDatabaseId(): string {
  return RESOLVED_DATABASE_ID;
}

export function getAdminProjectId(): string {
  return RESOLVED_PROJECT_ID;
}

function getOrInitAdminApp(): App | null {
  if (cachedAdminApp) return cachedAdminApp;
  const creds = getServiceAccountCredentials();
  if (!creds) return null;

  const existing = getApps().find((a) => a.name === 'iqro-admin');
  if (existing) {
    cachedAdminApp = existing;
    return cachedAdminApp;
  }

  try {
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

export function getAdminDb(): Firestore | null {
  if (cachedAdminDb) return cachedAdminDb;
  const app = getOrInitAdminApp();
  if (!app) return null;
  try {
    cachedAdminDb = getFirestore(app, RESOLVED_DATABASE_ID);
    return cachedAdminDb;
  } catch {
    return null;
  }
}

export function getAdminAuth(): Auth | null {
  if (cachedAdminAuth) return cachedAdminAuth;
  const app = getOrInitAdminApp();
  if (!app) return null;
  try {
    cachedAdminAuth = getAuth(app);
    return cachedAdminAuth;
  } catch {
    return null;
  }
}

export async function logAdminAudit(
  action: string,
  actor: string,
  target: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  const db = getAdminDb();
  if (!db) return;
  try {
    await db.collection('admin').doc('auditLogs').collection('entries').add({
      action: action.slice(0, 80),
      actor: actor.slice(0, 80),
      target: target.slice(0, 128),
      details,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.warn('[FirebaseAdmin] Audit log write skipped:', err);
  }
}
