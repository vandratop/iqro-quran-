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
import { FirebaseStorage, getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

const GLOBAL_FIRESTORE_KEY = '__IQRO_FIRESTORE_DB__';
const GLOBAL_FIRESTORE_TEST_KEY = '__IQRO_FIRESTORE_CONNECTION_TESTED__';
const GLOBAL_FIRESTORE_LOG_GUARD_KEY = '__IQRO_FIRESTORE_LOG_GUARD__';

function installFirestoreOfflineLogGuard(): void {
  if (typeof window === 'undefined' || typeof console === 'undefined') return;
  const g = globalThis as Record<string, unknown>;
  if (g[GLOBAL_FIRESTORE_LOG_GUARD_KEY]) return;
  g[GLOBAL_FIRESTORE_LOG_GUARD_KEY] = true;

  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const joined = args
      .map((part) => (typeof part === 'string' ? part : ''))
      .join(' ');
    if (
      joined.includes('@firebase/firestore') &&
      joined.includes('Could not reach Cloud Firestore backend') &&
      joined.includes('operate in offline mode')
    ) {
      console.warn(...args);
      return;
    }
    originalConsoleError(...args);
  };
}

installFirestoreOfflineLogGuard();

const SAME_ORIGIN_AUTH_HOSTS = new Set([
  'iqroquran.online',
  'www.iqroquran.online',
  'iqroalquran.vercel.app',
]);

export function resolveRuntimeFirebaseConfig<T extends { authDomain?: string }>(
  baseConfig: T,
  hostname?: string
): T {
  const host = (
    typeof hostname === 'string'
      ? hostname
      : typeof window !== 'undefined'
        ? window.location.hostname
        : ''
  )
    .trim()
    .toLowerCase();
  if (host && (SAME_ORIGIN_AUTH_HOSTS.has(host) || host.endsWith('.vercel.app'))) {
    return { ...baseConfig, authDomain: host };
  }
  return baseConfig;
}

const runtimeFirebaseConfig = resolveRuntimeFirebaseConfig(firebaseConfig);

export const app: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(runtimeFirebaseConfig);

function getOrInitAuth(): Auth {
  if (typeof window === 'undefined') {
    return getAuth(app);
  }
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
    const supportsFetchStreams =
      typeof window !== 'undefined' &&
      typeof fetch === 'function' &&
      typeof ReadableStream !== 'undefined';

    const settings = {
      experimentalAutoDetectLongPolling: true,
      experimentalLongPollingOptions: {
        timeoutSeconds: 5,
      },
      ...(supportsFetchStreams ? { useFetchStreams: true } : {}),
    } as unknown as FirestoreSettings;

    instance = initializeFirestore(app, settings, firebaseConfig.firestoreDatabaseId);
  } catch {
    instance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }

  g[GLOBAL_FIRESTORE_KEY] = instance;
  return instance;
}

// CRITICAL: Explicitly pass firebaseConfig.firestoreDatabaseId for Enterprise Firestore
export const db: Firestore = getOrInitFirestore();

export const storage: FirebaseStorage = getStorage(
  app,
  firebaseConfig.storageBucket ? `gs://${firebaseConfig.storageBucket}` : undefined
);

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
  const timeoutId = window.setTimeout(() => controller.abort(), 3500);
  try {
    // Query public appMeta/reviewStats (returns 200 OK instead of 403) to verify
    // reachability and valid projectId / firestoreDatabaseId / apiKey without noisy 403 logs.
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents/appMeta/reviewStats`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': firebaseConfig.apiKey,
      },
      signal: controller.signal,
    });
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
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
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
  const triggerWhenReady = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      const onVisible = () => {
        if (document.visibilityState === 'visible') {
          document.removeEventListener('visibilitychange', onVisible);
          window.setTimeout(() => {
            void testConnection();
          }, 800);
        }
      };
      document.addEventListener('visibilitychange', onVisible);
      return;
    }
    window.setTimeout(() => {
      void testConnection();
    }, 800);
  };

  if (document.readyState === 'complete') {
    triggerWhenReady();
  } else {
    window.addEventListener('load', triggerWhenReady, { once: true });
  }
}

scheduleConnectionTest();
