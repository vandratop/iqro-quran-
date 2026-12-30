import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  User,
} from 'firebase/auth';
import { auth } from './firebase';

// Scopes strictly aligned with active Guru Ngaji & Drive Sync API calls
export const WORKSPACE_SCOPES: readonly string[] = [
  // Google Classroom
  'https://www.googleapis.com/auth/classroom.courses',
  'https://www.googleapis.com/auth/classroom.announcements',
  'https://www.googleapis.com/auth/classroom.coursework.students',
  'https://www.googleapis.com/auth/classroom.rosters',
  'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
  'https://www.googleapis.com/auth/classroom.profile.emails',
  'https://www.googleapis.com/auth/classroom.profile.photos',
  // Google Drive (IQRO progress, audio backup, Forms & Slides lookup)
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  // Google Forms
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  // Google Meet
  'https://www.googleapis.com/auth/meetings.space.created',
  'https://www.googleapis.com/auth/meetings.space.settings',
  // Google Calendar
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events',
  // Google Slides
  'https://www.googleapis.com/auth/presentations',
];

export const CORE_WORKSPACE_SCOPES: readonly string[] = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/classroom.courses',
];

export type WorkspaceFeature =
  | 'classroom'
  | 'meet'
  | 'forms'
  | 'calendar'
  | 'slides'
  | 'drive';

// Minimal incremental scopes requested ONLY when a teacher clicks the corresponding feature
export const WORKSPACE_FEATURE_SCOPES: Record<WorkspaceFeature, readonly string[]> = {
  classroom: [
    'https://www.googleapis.com/auth/classroom.courses',
    'https://www.googleapis.com/auth/classroom.announcements',
    'https://www.googleapis.com/auth/classroom.coursework.students',
    'https://www.googleapis.com/auth/classroom.rosters',
    'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
    'https://www.googleapis.com/auth/classroom.profile.emails',
    'https://www.googleapis.com/auth/classroom.profile.photos',
  ],
  meet: [
    'https://www.googleapis.com/auth/meetings.space.created',
    'https://www.googleapis.com/auth/meetings.space.settings',
  ],
  forms: [
    'https://www.googleapis.com/auth/forms.body',
    'https://www.googleapis.com/auth/forms.responses.readonly',
    'https://www.googleapis.com/auth/drive.readonly',
  ],
  calendar: [
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events',
  ],
  slides: [
    'https://www.googleapis.com/auth/presentations',
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.readonly',
  ],
  drive: [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.readonly',
  ],
};

export const AUTHORIZED_APP_URLS: readonly string[] = [
  'https://ais-dev-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app',
  'https://ais-pre-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app',
  'https://iqroquran.online',
  'https://www.iqroquran.online',
];

export const RETURN_ROUTE_STORAGE_KEY = 'iqro_return_route';
export const GOOGLE_REDIRECT_PENDING_KEY = 'iqro_google_redirect_pending_v1';
export const PENDING_WORKSPACE_FEATURE_KEY = 'iqro_pending_ws_feature';

export const isMobileBrowser = (): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
  const narrowTouch =
    window.innerWidth <= 768 &&
    (navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
  return mobileUa || narrowTouch;
};

const VALID_WORKSPACE_FEATURES = new Set<WorkspaceFeature>([
  'classroom',
  'meet',
  'forms',
  'calendar',
  'slides',
  'drive',
]);

export const consumePendingWorkspaceFeature = (): WorkspaceFeature | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PENDING_WORKSPACE_FEATURE_KEY);
    if (raw) {
      sessionStorage.removeItem(PENDING_WORKSPACE_FEATURE_KEY);
    }
    if (raw && VALID_WORKSPACE_FEATURES.has(raw as WorkspaceFeature)) {
      return raw as WorkspaceFeature;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
};

// In-memory tracker for incrementally authorized Workspace features (never persisted in storage)
const grantedFeatures = new Set<WorkspaceFeature>();

export const hasWorkspaceFeatureScope = (feature: WorkspaceFeature): boolean =>
  grantedFeatures.has(feature);

export const markWorkspaceFeatureGranted = (feature: WorkspaceFeature): void => {
  grantedFeatures.add(feature);
};

export const clearGrantedWorkspaceFeatures = (): void => {
  grantedFeatures.clear();
};

function prepareRootAuthUrl(returnRoute?: string): string | null {
  if (typeof window === 'undefined') return null;
  const originalHref = window.location.href;
  const currentHash = window.location.hash || '';
  const currentCleanPath = `${window.location.pathname || '/'}${window.location.search || ''}`;
  const safeRoute =
    returnRoute && returnRoute.startsWith('/') && !returnRoute.startsWith('//')
      ? returnRoute
      : currentHash.startsWith('#/')
      ? currentHash.slice(1)
      : currentCleanPath && currentCleanPath !== '/'
      ? currentCleanPath
      : '';

  if (safeRoute) {
    try {
      sessionStorage.setItem(RETURN_ROUTE_STORAGE_KEY, safeRoute);
    } catch {
      // Ignore storage errors
    }
  }

  // Temporarily normalize to root origin URL so Firebase /__/auth/handler
  // receives clean root origin URL (https://www.iqroquran.online/) as redirectUrl.
  if (currentHash || (window.location.pathname && window.location.pathname !== '/')) {
    try {
      window.history.replaceState(null, '', `${window.location.origin}/`);
    } catch {
      // Ignore history API errors
    }
    return originalHref;
  }
  return null;
}

function restoreAuthUrl(originalHref: string | null): void {
  if (typeof window === 'undefined' || !originalHref) return;
  try {
    window.history.replaceState(null, '', originalHref);
    sessionStorage.removeItem(RETURN_ROUTE_STORAGE_KEY);
  } catch {
    // Ignore history/storage errors
  }
}

const CANCELLED_AUTH_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/user-cancelled',
]);

export class WorkspaceAuthError extends Error {
  code: string;
  isCancelled: boolean;
  isAccessBlocked: boolean;

  constructor(
    code: string,
    message: string,
    isCancelled = false,
    isAccessBlocked = false
  ) {
    super(message);
    this.name = 'WorkspaceAuthError';
    this.code = code;
    this.isCancelled = isCancelled;
    this.isAccessBlocked = isAccessBlocked;
  }
}

export const getWorkspaceAuthErrorCode = (err: unknown): string => {
  if (err instanceof WorkspaceAuthError) return err.code;
  if (err && typeof err === 'object' && 'code' in err && typeof (err as any).code === 'string') {
    return (err as any).code;
  }
  const msg = err instanceof Error ? err.message : String(err || '');
  const match = msg.match(/\((auth\/[a-z0-9-]+)\)/i);
  return match?.[1] || '';
};

export const isWorkspaceAuthCancelled = (err: unknown): boolean => {
  if (err instanceof WorkspaceAuthError && err.isCancelled) return true;
  const code = getWorkspaceAuthErrorCode(err);
  if (code && CANCELLED_AUTH_CODES.has(code)) return true;
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('auth/popup-closed-by-user') ||
    msg.includes('auth/cancelled-popup-request')
  );
};

export const sanitizeWorkspaceAuthMessage = (raw: unknown, fallback: string): string => {
  if (isWorkspaceAuthCancelled(raw)) return '';
  const rawStr = raw instanceof Error ? raw.message : typeof raw === 'string' ? raw : '';
  if (!rawStr) return fallback;
  // Never expose raw Firebase internal error wrappers or firebaseapp.com project domains in UI
  if (
    /firebase:\s*error\s*\(/i.test(rawStr) ||
    /firebaseapp\.com/i.test(rawStr) ||
    /gen-lang-client/i.test(rawStr) ||
    /access_denied|access blocked/i.test(rawStr) ||
    rawStr.trim().startsWith('{')
  ) {
    return fallback;
  }
  return rawStr;
};

export interface ClassifiedWorkspaceApiError {
  kind:
    | 'service_disabled'
    | 'insufficient_scope'
    | 'auth_expired'
    | 'forbidden'
    | 'other';
  serviceName?: string;
  projectId?: string;
  enableUrl?: string;
}

const TRUSTED_CONSOLE_URL_RE =
  /^https:\/\/console\.(?:developers|cloud)\.google\.com\/apis\/api\/[a-z0-9.\-]+\/overview\?project=[a-z0-9.\-]+$/i;

export const classifyWorkspaceApiError = (err: unknown): ClassifiedWorkspaceApiError => {
  const status =
    err && typeof err === 'object' && 'status' in err && typeof (err as any).status === 'number'
      ? (err as any).status
      : undefined;
  const reason =
    err && typeof err === 'object' && 'reason' in err && typeof (err as any).reason === 'string'
      ? (err as any).reason
      : '';
  const apiStatus =
    err &&
    typeof err === 'object' &&
    'apiStatus' in err &&
    typeof (err as any).apiStatus === 'string'
      ? (err as any).apiStatus
      : '';
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
      ? err
      : err && typeof err === 'object' && 'message' in err && typeof (err as any).message === 'string'
      ? (err as any).message
      : '';

  if (status === 401 || apiStatus.toUpperCase() === 'UNAUTHENTICATED') {
    return { kind: 'auth_expired' };
  }

  const lowerReason = reason.toLowerCase();
  const lowerMsg = message.toLowerCase();

  if (
    lowerReason.includes('access_token_scope_insufficient') ||
    lowerReason.includes('insufficientpermissions') ||
    lowerMsg.includes('insufficient authentication scopes') ||
    lowerMsg.includes('insufficient permission')
  ) {
    return { kind: 'insufficient_scope' };
  }

  if (
    lowerReason.includes('accessnotconfigured') ||
    lowerReason.includes('service_disabled') ||
    lowerMsg.includes('has not been used in project') ||
    lowerMsg.includes('has not been used') ||
    lowerMsg.includes('api has not been used') ||
    lowerMsg.includes('is disabled')
  ) {
    const serviceMatch = /^([A-Za-z0-9 ._-]+?)\s+API\s+has not been used/i.exec(message);
    const projectMatch = /project\s+([a-z0-9.\-]+)/i.exec(message);
    const urlMatch =
      /(https:\/\/console\.(?:developers|cloud)\.google\.com\/apis\/api\/[a-z0-9.\-]+\/overview\?project=[a-z0-9.\-]+)/i.exec(
        message
      );
    const candidateUrl = urlMatch?.[1];
    const safeEnableUrl =
      candidateUrl && TRUSTED_CONSOLE_URL_RE.test(candidateUrl) ? candidateUrl : undefined;

    return {
      kind: 'service_disabled',
      serviceName: serviceMatch?.[1]?.trim() ? `${serviceMatch[1].trim()} API` : undefined,
      projectId: projectMatch?.[1]?.trim(),
      enableUrl: safeEnableUrl,
    };
  }

  if (status === 403) {
    return { kind: 'forbidden' };
  }

  return { kind: 'other' };
};

let workspaceLoginHint: string | null = null;
// Access token is strictly cached in memory only (never localStorage or sessionStorage).
let cachedAccessToken: string | null = null;
type TokenListener = (token: string | null) => void;
const tokenListeners = new Set<TokenListener>();

export const setWorkspaceLoginHint = (email: string | null | undefined): void => {
  const trimmed = typeof email === 'string' ? email.trim() : '';
  workspaceLoginHint = trimmed || null;
};

export const getWorkspaceLoginHint = (): string | null => workspaceLoginHint;

export const setWorkspaceAccessToken = (
  token: string | null | undefined,
  email?: string | null
): void => {
  const next = typeof token === 'string' && token.trim() ? token.trim() : null;
  cachedAccessToken = next;
  if (email) {
    setWorkspaceLoginHint(email);
  }
  tokenListeners.forEach((listener) => {
    try {
      listener(cachedAccessToken);
    } catch {
      // Ignore subscriber errors
    }
  });
};

const createBasicGoogleProvider = (
  loginHintOverride?: string | null,
  forceConsent = false
): GoogleAuthProvider => {
  const provider = new GoogleAuthProvider();
  provider.addScope('openid');
  provider.addScope('email');
  provider.addScope('profile');

  const activeHint =
    (typeof loginHintOverride === 'string' && loginHintOverride.trim()) ||
    workspaceLoginHint ||
    auth.currentUser?.email ||
    auth.currentUser?.providerData?.[0]?.email ||
    null;

  provider.setCustomParameters({
    prompt: forceConsent ? 'select_account consent' : 'select_account',
    ...(activeHint ? { login_hint: activeHint } : {}),
  });
  return provider;
};

const createFeatureGoogleProvider = (
  feature: WorkspaceFeature,
  loginHintOverride?: string | null,
  forceConsent = true
): GoogleAuthProvider => {
  const provider = createBasicGoogleProvider(loginHintOverride, forceConsent);
  const scopesToAdd = WORKSPACE_FEATURE_SCOPES[feature];
  for (const scope of scopesToAdd) {
    provider.addScope(scope);
  }
  const activeHint =
    (typeof loginHintOverride === 'string' && loginHintOverride.trim()) ||
    workspaceLoginHint ||
    auth.currentUser?.email ||
    auth.currentUser?.providerData?.[0]?.email ||
    null;

  provider.setCustomParameters({
    prompt: forceConsent ? 'select_account consent' : 'select_account',
    include_granted_scopes: 'true',
    ...(activeHint ? { login_hint: activeHint } : {}),
  });
  return provider;
};

let isSigningIn = false;

export const initGoogleWorkspaceAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
): (() => void) => {
  const notifyForCurrentState = (user: User | null) => {
    if (user) {
      setWorkspaceLoginHint(user.email || user.providerData?.[0]?.email || null);
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      setWorkspaceLoginHint(null);
      onAuthFailure?.(null);
    }
  };

  const unsubscribeAuth = onAuthStateChanged(auth, notifyForCurrentState);
  const handleTokenUpdate: TokenListener = (token) => {
    const currentUser = auth.currentUser;
    if (currentUser && token) {
      onAuthSuccess?.(currentUser, token);
    } else if (!token && !isSigningIn) {
      onAuthFailure?.(currentUser);
    }
  };
  tokenListeners.add(handleTokenUpdate);

  return () => {
    unsubscribeAuth();
    tokenListeners.delete(handleTokenUpdate);
  };
};

export interface WorkspaceSignInOptions {
  forceConsent?: boolean;
  scopeMode?: 'basic' | 'core' | 'full';
  feature?: WorkspaceFeature;
  returnRoute?: string;
}

const mapWorkspaceAuthError = (err: unknown): WorkspaceAuthError => {
  if (err instanceof WorkspaceAuthError) return err;
  const code = getWorkspaceAuthErrorCode(err);
  if (CANCELLED_AUTH_CODES.has(code) || isWorkspaceAuthCancelled(err)) {
    return new WorkspaceAuthError(
      code || 'auth/popup-closed-by-user',
      'Popup login Google ditutup sebelum selesai. Silakan klik Masuk dengan Google untuk mencoba lagi.',
      true
    );
  }
  if (code === 'auth/unauthorized-domain') {
    return new WorkspaceAuthError(
      code,
      'Domain aplikasi ini belum terdaftar di Authorized Domains Firebase Authentication.',
      false,
      true
    );
  }
  if (code === 'auth/popup-blocked') {
    return new WorkspaceAuthError(
      code,
      'Popup login Google diblokir oleh browser. Mohon izinkan popup untuk situs ini lalu coba lagi, atau gunakan tombol login redirect di bawah.',
      false,
      false
    );
  }
  if (code === 'auth/network-request-failed') {
    return new WorkspaceAuthError(
      code,
      'Koneksi internet terputus saat menghubungkan akun Google. Periksa jaringan Anda lalu coba lagi.',
      false,
      false
    );
  }
  if (code === 'auth/internal-error') {
    return new WorkspaceAuthError(
      code,
      'Popup login Google tidak dapat diselesaikan di browser ini. Izinkan popup atau gunakan tombol login redirect di bawah.',
      false,
      false
    );
  }
  if (
    code === 'auth/access-denied' ||
    code === 'auth/operation-not-allowed' ||
    code === 'auth/admin-restricted-operation'
  ) {
    return new WorkspaceAuthError(
      code,
      'Izin akses Google Workspace tidak disetujui untuk akun ini. Silakan coba lagi dan setujui izin yang diperlukan.',
      false,
      true
    );
  }
  return new WorkspaceAuthError(
    code || 'auth/unknown',
    'Gagal menghubungkan akun Google. Silakan coba lagi.',
    false,
    false
  );
};

export const googleWorkspaceSignIn = async (
  loginHint?: string | null,
  options?: WorkspaceSignInOptions
): Promise<{ user: User; accessToken: string }> => {
  if (isSigningIn) {
    throw new WorkspaceAuthError(
      'auth/cancelled-popup-request',
      'Proses login Google sedang berlangsung.',
      true
    );
  }
  const originalHref = prepareRootAuthUrl(options?.returnRoute);
  const feature = options?.feature;
  let didRedirect = false;
  try {
    isSigningIn = true;
    // Main Google login strictly uses basic scopes (openid, email, profile) only.
    // Sensitive Workspace scopes are ONLY requested via requestWorkspaceFeatureAccess(feature).
    const provider = feature
      ? createFeatureGoogleProvider(feature, loginHint, options?.forceConsent ?? true)
      : createBasicGoogleProvider(loginHint, Boolean(options?.forceConsent));

    // Use full-page redirect on mobile browsers to prevent blank /__/auth/handler popups
    if (!feature && isMobileBrowser()) {
      try {
        sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
        sessionStorage.removeItem(PENDING_WORKSPACE_FEATURE_KEY);
      } catch {
        // Ignore storage error
      }
      didRedirect = true;
      await signInWithRedirect(auth, provider);
      throw new WorkspaceAuthError(
        'auth/redirect-initiated',
        'Mengalihkan ke halaman login Google...',
        true
      );
    }

    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new WorkspaceAuthError(
        'auth/missing-access-token',
        'Token akses Google belum diterima. Silakan coba login ulang dan setujui izin yang diminta.',
        false,
        true
      );
    }
    if (feature) {
      grantedFeatures.add(feature);
    }
    setWorkspaceAccessToken(
      credential.accessToken,
      result.user.email || result.user.providerData?.[0]?.email || null
    );
    return { user: result.user, accessToken: credential.accessToken };
  } catch (err: any) {
    const errCode = getWorkspaceAuthErrorCode(err);
    if (
      !feature &&
      (errCode === 'auth/popup-blocked' ||
        errCode === 'auth/internal-error' ||
        (errCode === 'auth/popup-closed-by-user' && isMobileBrowser()))
    ) {
      try {
        sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
        sessionStorage.removeItem(PENDING_WORKSPACE_FEATURE_KEY);
        didRedirect = true;
        await signInWithRedirect(auth, createBasicGoogleProvider(loginHint, Boolean(options?.forceConsent)));
        throw new WorkspaceAuthError(
          'auth/redirect-initiated',
          'Mengalihkan ke halaman login Google...',
          true
        );
      } catch (redirErr) {
        throw mapWorkspaceAuthError(redirErr);
      }
    }
    throw mapWorkspaceAuthError(err);
  } finally {
    if (!didRedirect) {
      restoreAuthUrl(originalHref);
    }
    isSigningIn = false;
  }
};

export const requestWorkspaceFeatureAccess = async (
  feature: WorkspaceFeature,
  loginHint?: string | null,
  returnRoute = '/guru-ngaji'
): Promise<{ user: User; accessToken: string }> => {
  return googleWorkspaceSignIn(loginHint, {
    feature,
    forceConsent: true,
    returnRoute,
  });
};

export const googleWorkspaceRedirectSignIn = async (
  loginHint?: string | null,
  options?: WorkspaceSignInOptions
): Promise<void> => {
  const feature = options?.feature;
  const provider = feature
    ? createFeatureGoogleProvider(feature, loginHint, options?.forceConsent ?? true)
    : createBasicGoogleProvider(loginHint, Boolean(options?.forceConsent));
  // Strip hash route and remember where to return BEFORE redirecting
  prepareRootAuthUrl(options?.returnRoute || '/guru-ngaji');
  try {
    sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
    if (feature) {
      sessionStorage.setItem(PENDING_WORKSPACE_FEATURE_KEY, feature);
    } else {
      sessionStorage.removeItem(PENDING_WORKSPACE_FEATURE_KEY);
    }
  } catch {
    // Ignore storage error
  }
  await signInWithRedirect(auth, provider);
};

export const getWorkspaceAccessToken = (): string | null => cachedAccessToken;

export const getCurrentWorkspaceUser = (): User | null => auth.currentUser;

export const invalidateWorkspaceAccessToken = (): void => {
  clearGrantedWorkspaceFeatures();
  setWorkspaceAccessToken(null);
};

export const googleWorkspaceLogout = async (): Promise<void> => {
  clearGrantedWorkspaceFeatures();
  setWorkspaceAccessToken(null);
  setWorkspaceLoginHint(null);
  await auth.signOut();
};
