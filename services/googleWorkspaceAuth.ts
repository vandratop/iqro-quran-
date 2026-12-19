import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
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

export const AUTHORIZED_APP_URLS: readonly string[] = [
  'https://ais-dev-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app',
  'https://ais-pre-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app',
  'https://iqroalquran.vercel.app',
];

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

const createGoogleProvider = (
  loginHintOverride?: string | null,
  scopeMode: 'full' | 'core' | 'basic' = 'full',
  forceConsent = false
): GoogleAuthProvider => {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  const scopesToAdd =
    scopeMode === 'full'
      ? WORKSPACE_SCOPES
      : scopeMode === 'core'
      ? CORE_WORKSPACE_SCOPES
      : [];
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

export const googleWorkspaceSignIn = async (
  loginHint?: string | null,
  options?: { forceConsent?: boolean }
): Promise<{ user: User; accessToken: string }> => {
  if (isSigningIn) {
    throw new WorkspaceAuthError('auth/cancelled-popup-request', 'Sign-in cancelled.', true);
  }
  try {
    isSigningIn = true;
    const forceConsent = Boolean(options?.forceConsent);
    const provider = createGoogleProvider(loginHint, 'full', forceConsent);
    let result;
    try {
      result = await signInWithPopup(auth, provider);
    } catch (primaryErr) {
      const code = getWorkspaceAuthErrorCode(primaryErr);
      if (
        code === 'auth/access-denied' ||
        code === 'auth/admin-restricted-operation'
      ) {
        // Fallback cleanly to core Workspace scopes (Drive, Calendar, Classroom courses) instead of scopeless login
        const coreProvider = createGoogleProvider(loginHint, 'core', forceConsent);
        result = await signInWithPopup(auth, coreProvider);
      } else {
        throw primaryErr;
      }
    }
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new WorkspaceAuthError(
        'auth/missing-access-token',
        'Google Workspace permission was not granted.',
        false,
        true
      );
    }
    setWorkspaceAccessToken(
      credential.accessToken,
      result.user.email || result.user.providerData?.[0]?.email || null
    );
    return { user: result.user, accessToken: credential.accessToken };
  } catch (err: any) {
    if (err instanceof WorkspaceAuthError) {
      throw err;
    }
    const code = getWorkspaceAuthErrorCode(err);
    if (CANCELLED_AUTH_CODES.has(code) || isWorkspaceAuthCancelled(err)) {
      throw new WorkspaceAuthError(code || 'auth/popup-closed-by-user', 'Sign-in cancelled.', true);
    }
    if (code === 'auth/unauthorized-domain') {
      throw new WorkspaceAuthError(
        code,
        'Domain authorization is still being configured for Google sign-in.',
        false,
        true
      );
    }
    if (code === 'auth/popup-blocked') {
      throw new WorkspaceAuthError(
        code,
        'Google Sign-In popup was blocked by your browser. Please allow popups and try again.',
        false,
        false
      );
    }
    if (code === 'auth/network-request-failed') {
      throw new WorkspaceAuthError(
        code,
        'Network connection interrupted during Google sign-in. Please check your connection and try again.',
        false,
        false
      );
    }
    if (code === 'auth/internal-error') {
      throw new WorkspaceAuthError(
        code,
        'Google sign-in popup could not complete on this browser. Please allow popups and try again.',
        false,
        false
      );
    }
    if (
      code === 'auth/access-denied' ||
      code === 'auth/operation-not-allowed' ||
      code === 'auth/admin-restricted-operation'
    ) {
      throw new WorkspaceAuthError(
        code,
        'Google Workspace access was not approved for this account.',
        false,
        true
      );
    }
    throw new WorkspaceAuthError(code || 'auth/unknown', '', false, false);
  } finally {
    isSigningIn = false;
  }
};

export const getWorkspaceAccessToken = (): string | null => cachedAccessToken;

export const getCurrentWorkspaceUser = (): User | null => auth.currentUser;

export const invalidateWorkspaceAccessToken = (): void => {
  setWorkspaceAccessToken(null);
};

export const googleWorkspaceLogout = async (): Promise<void> => {
  setWorkspaceAccessToken(null);
  setWorkspaceLoginHint(null);
  await auth.signOut();
};
