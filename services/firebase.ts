import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  FacebookAuthProvider,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  signInWithCredential,
  signInWithPopup,
  User,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  FirestoreSettings,
  getDoc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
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

export const FACEBOOK_APP_ID = '1700073458524781';
export const FACEBOOK_SDK_VERSION = 'v21.0';

export interface FacebookAuthResponse {
  accessToken?: string;
  userID?: string;
  expiresIn?: number;
  signedRequest?: string;
}

export interface FacebookLoginStatusResponse {
  status: 'connected' | 'not_authorized' | 'unknown' | string;
  authResponse?: FacebookAuthResponse | null;
}

declare global {
  interface Window {
    fbAsyncInit?: () => void;
    FB?: {
      init: (params: {
        appId: string;
        cookie?: boolean;
        xfbml?: boolean;
        version: string;
      }) => void;
      getLoginStatus: (callback: (response: FacebookLoginStatusResponse) => void) => void;
      AppEvents?: {
        logPageView: () => void;
      };
    };
  }
}

export interface FacebookSignInResult {
  user: User | null;
  errorCode?: string;
  errorMessage?: string;
}

async function persistFacebookUserRecord(user: User): Promise<void> {
  if (!user?.uid) return;
  const displayName = (user.displayName || user.providerData?.[0]?.displayName || 'IQRO Learner').slice(0, 120);
  const email = (user.email || user.providerData?.[0]?.email || '').slice(0, 160);
  const photoURL = (user.photoURL || user.providerData?.[0]?.photoURL || '').slice(0, 500);

  try {
    const profileRef = doc(db, 'users', user.uid, 'private', 'profile');
    const profileSnap = await getDoc(profileRef);
    if (!profileSnap.exists()) {
      await setDoc(profileRef, {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        provider: 'facebook',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(profileRef, {
        displayName,
        email,
        photoURL,
        provider: 'facebook',
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-blocking when offline or when Facebook account email is unverified under rules
  }

  try {
    const roleRef = doc(db, 'userRoles', user.uid);
    const roleSnap = await getDoc(roleRef);
    if (!roleSnap.exists()) {
      await setDoc(roleRef, {
        uid: user.uid,
        role: 'siswa',
        status: 'active',
        displayName,
        email,
        emailVerified: Boolean(user.emailVerified),
        authProvider: 'facebook',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-blocking when offline or when role document already exists / rules block write
  }
}

function formatFacebookAuthError(err: unknown, language: string = 'id'): FacebookSignInResult {
  const isId = language.toLowerCase().startsWith('id');
  const code =
    typeof (err as { code?: unknown })?.code === 'string'
      ? (err as { code: string }).code
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      user: null,
      errorCode: code,
      errorMessage: isId
        ? 'Login Facebook dibatalkan sebelum selesai.'
        : 'Facebook sign-in popup was closed before completing.',
    };
  }

  if (code === 'auth/account-exists-with-different-credential') {
    return {
      user: null,
      errorCode: code,
      errorMessage: isId
        ? 'Email ini sudah terdaftar menggunakan metode login lain (misalnya Google atau Email/Password). Silakan masuk menggunakan metode tersebut terlebih dahulu.'
        : 'An account already exists with this email using a different sign-in method (such as Google or Email/Password). Please sign in with that method first.',
    };
  }

  if (code === 'auth/popup-blocked') {
    return {
      user: null,
      errorCode: code,
      errorMessage: isId
        ? 'Popup login diblokir oleh browser. Izinkan popup untuk melanjutkan login dengan Facebook.'
        : 'Sign-in popup was blocked by the browser. Please allow popups and try again.',
    };
  }

  if (code === 'auth/operation-not-allowed') {
    return {
      user: null,
      errorCode: code,
      errorMessage: isId
        ? 'Metode login Facebook belum diaktifkan di Firebase Console.'
        : 'Facebook sign-in provider is not yet enabled in Firebase Console.',
    };
  }

  if (code === 'auth/unauthorized-domain') {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      user: null,
      errorCode: code,
      errorMessage: isId
        ? `Domain (${origin}) belum didaftarkan di Authorized Domains Firebase Authentication.`
        : `Domain (${origin}) is not authorized in Firebase Authentication.`,
    };
  }

  if (code === 'auth/network-request-failed') {
    return {
      user: null,
      errorCode: code,
      errorMessage: isId
        ? 'Koneksi internet bermasalah saat menghubungi Facebook. Silakan coba lagi.'
        : 'Network error during Facebook sign-in. Please check your connection and try again.',
    };
  }

  return {
    user: null,
    errorCode: code || 'auth/facebook-failed',
    errorMessage: isId
      ? 'Login dengan Facebook gagal diselesaikan. Silakan coba lagi.'
      : 'Facebook sign-in could not be completed. Please try again.',
  };
}

/**
 * Signs the user in with Facebook OAuth via Firebase Authentication popup
 * (`signInWithPopup` avoids `missing initial state` / `sessionStorage` errors
 * on mobile browsers), persists/updates their basic profile in Firestore
 * (`provider: 'facebook'`), and returns friendly error messages.
 */
export async function signInWithFacebook(
  language: string = 'id'
): Promise<FacebookSignInResult> {
  const provider = new FacebookAuthProvider();
  provider.addScope('email');
  provider.addScope('public_profile');
  provider.setCustomParameters({ display: 'popup' });

  try {
    const result = await signInWithPopup(auth, provider);
    await persistFacebookUserRecord(result.user);
    return { user: result.user };
  } catch (err: unknown) {
    return formatFacebookAuthError(err, language);
  }
}

/**
 * Checks Facebook SDK login status (`FB.getLoginStatus`) and, if the user is
 * already `'connected'`, exchanges the Facebook accessToken for a Firebase
 * credential via `FacebookAuthProvider.credential` + `signInWithCredential`.
 */
export async function checkFacebookLoginState(
  language: string = 'id'
): Promise<FacebookSignInResult> {
  if (typeof window === 'undefined' || typeof window.FB?.getLoginStatus !== 'function') {
    return { user: null };
  }

  return new Promise<FacebookSignInResult>((resolve) => {
    try {
      window.FB?.getLoginStatus((response) => {
        if (response?.status === 'connected' && response.authResponse?.accessToken) {
          const credential = FacebookAuthProvider.credential(response.authResponse.accessToken);
          void signInWithCredential(auth, credential)
            .then(async (result) => {
              await persistFacebookUserRecord(result.user);
              resolve({ user: result.user });
            })
            .catch((err: unknown) => {
              resolve(formatFacebookAuthError(err, language));
            });
          return;
        }
        resolve({ user: null });
      });
    } catch (err: unknown) {
      resolve(formatFacebookAuthError(err, language));
    }
  });
}

scheduleConnectionTest();
