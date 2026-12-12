import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth } from './firebase';

export const WORKSPACE_SCOPES: readonly string[] = [
  // Google Classroom
  'https://www.googleapis.com/auth/classroom.addons.student',
  'https://www.googleapis.com/auth/classroom.addons.teacher',
  'https://www.googleapis.com/auth/classroom.announcements',
  'https://www.googleapis.com/auth/classroom.announcements.readonly',
  'https://www.googleapis.com/auth/classroom.courses',
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.students',
  'https://www.googleapis.com/auth/classroom.coursework.students.readonly',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
  'https://www.googleapis.com/auth/classroom.guardianlinks.me.readonly',
  'https://www.googleapis.com/auth/classroom.guardianlinks.students',
  'https://www.googleapis.com/auth/classroom.guardianlinks.students.readonly',
  'https://www.googleapis.com/auth/classroom.profile.emails',
  'https://www.googleapis.com/auth/classroom.profile.photos',
  'https://www.googleapis.com/auth/classroom.push-notifications',
  'https://www.googleapis.com/auth/classroom.rosters',
  'https://www.googleapis.com/auth/classroom.rosters.readonly',
  'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly',
  'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
  'https://www.googleapis.com/auth/classroom.topics',
  'https://www.googleapis.com/auth/classroom.topics.readonly',
  // Google Drive (for browsing/creating Forms)
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  // Google Forms
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.body.readonly',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  // Google Meet
  'https://www.googleapis.com/auth/meetings.space.created',
  'https://www.googleapis.com/auth/meetings.space.readonly',
  'https://www.googleapis.com/auth/meetings.space.settings',
  // Google Calendar
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.acls',
  'https://www.googleapis.com/auth/calendar.acls.readonly',
  'https://www.googleapis.com/auth/calendar.app.created',
  'https://www.googleapis.com/auth/calendar.calendarlist',
  'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
  'https://www.googleapis.com/auth/calendar.calendars',
  'https://www.googleapis.com/auth/calendar.calendars.readonly',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.events.freebusy',
  'https://www.googleapis.com/auth/calendar.events.owned',
  'https://www.googleapis.com/auth/calendar.events.owned.readonly',
  'https://www.googleapis.com/auth/calendar.events.public.readonly',
  'https://www.googleapis.com/auth/calendar.events.readonly',
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.settings.readonly',
  // Google Slides
  'https://www.googleapis.com/auth/presentations',
  'https://www.googleapis.com/auth/presentations.readonly',
  // Google Sheets
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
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
    rawStr.trim().startsWith('{')
  ) {
    return fallback;
  }
  return rawStr;
};

const createGoogleProvider = (): GoogleAuthProvider => {
  const provider = new GoogleAuthProvider();
  for (const scope of WORKSPACE_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({
    prompt: 'select_account',
    include_granted_scopes: 'true',
  });
  return provider;
};

let isSigningIn = false;
// Access token is strictly cached in memory only (never localStorage or sessionStorage).
let cachedAccessToken: string | null = null;

export const initGoogleWorkspaceAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
): (() => void) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
};

export const googleWorkspaceSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  if (isSigningIn) {
    throw new WorkspaceAuthError('auth/cancelled-popup-request', 'Sign-in cancelled.', true);
  }
  try {
    isSigningIn = true;
    const provider = createGoogleProvider();
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new WorkspaceAuthError(
        'auth/missing-access-token',
        'Google Workspace permission was not granted.',
        false,
        true
      );
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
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
  cachedAccessToken = null;
};

export const googleWorkspaceLogout = async (): Promise<void> => {
  cachedAccessToken = null;
  await auth.signOut();
};
