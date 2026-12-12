import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  FirestoreSettings,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const GLOBAL_FIRESTORE_KEY = '__IQRO_FIRESTORE_DB__';
const GLOBAL_FIRESTORE_TEST_KEY = '__IQRO_FIRESTORE_CONNECTION_TESTED__';

export const app: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function getOrInitAuth(): Auth {
  try {
    return initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(app);
  }
}

export const auth: Auth = getOrInitAuth();

function getOrInitFirestore(): Firestore {
  const g = globalThis as Record<string, unknown>;
  const cached = g[GLOBAL_FIRESTORE_KEY] as Firestore | undefined;
  if (cached) {
    return cached;
  }

  let instance: Firestore;
  try {
    const settings: FirestoreSettings = {
      experimentalForceLongPolling: true,
    };
    instance = initializeFirestore(app, settings, firebaseConfig.firestoreDatabaseId);
  } catch {
    instance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }

  g[GLOBAL_FIRESTORE_KEY] = instance;
  return instance;
}

// CRITICAL: Explicitly pass firebaseConfig.firestoreDatabaseId for Enterprise Firestore
export const db: Firestore = getOrInitFirestore();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function checkFirestoreRestReachability(): Promise<{
  reachable: boolean;
  configValid: boolean;
}> {
  if (typeof fetch !== 'function') {
    return { reachable: true, configValid: true };
  }
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents/test/connection`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': firebaseConfig.apiKey,
      },
      signal: controller.signal,
    });
    // 200 or 403 PERMISSION_DENIED proves project, databaseId, and API key are valid and reachable.
    // 400 or 404 indicates invalid projectId / databaseId / apiKey configuration.
    const configValid = response.status !== 400 && response.status !== 404;
    return { reachable: response.status > 0, configValid };
  } catch {
    return { reachable: false, configValid: true };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function testConnection(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const g = globalThis as Record<string, unknown>;
  if (g[GLOBAL_FIRESTORE_TEST_KEY]) return;
  g[GLOBAL_FIRESTORE_TEST_KEY] = true;

  let configVerifiedViaRest = false;
  try {
    const restStatus = await checkFirestoreRestReachability();
    if (!restStatus.reachable) {
      console.warn('Firestore backend unreachable on this network; continuing in local offline mode.');
      return;
    }
    if (!restStatus.configValid) {
      console.error('Please check your Firebase configuration.');
      return;
    }
    configVerifiedViaRest = true;
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      if (configVerifiedViaRest) {
        console.warn('Firestore stream timed out on this network; continuing in local offline mode.');
      } else {
        console.error('Please check your Firebase configuration.');
      }
    }
  }
}

function scheduleConnectionTest(): void {
  if (typeof window === 'undefined') return;
  const run = () => {
    window.setTimeout(() => {
      void testConnection();
    }, 1000);
  };
  if (document.readyState === 'complete') {
    run();
  } else {
    window.addEventListener('load', run, { once: true });
  }
}

scheduleConnectionTest();
