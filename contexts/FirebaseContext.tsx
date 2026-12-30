import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import { auth, FacebookSignInResult, signInWithFacebook as firebaseSignInWithFacebook } from '../services/firebase';
import {
  clearSensitiveUserSessionCaches,
  ensureUserRoleAndProfile,
  flushPendingSyncQueue,
  pullCloudStateAndMergeLocal,
  subscribeToCloudSync,
  syncLocalStateToCloud,
  SyncStatusMode,
} from '../services/firebaseSyncService';
import type { IqroUserRole } from '../services/accountAuthService';
import {
  consumePendingWorkspaceFeature,
  invalidateWorkspaceAccessToken,
  isMobileBrowser,
  markWorkspaceFeatureGranted,
  RETURN_ROUTE_STORAGE_KEY,
  setWorkspaceAccessToken,
  setWorkspaceLoginHint,
} from '../services/googleWorkspaceAuth';
import { IQRO_SCORES_EVENT } from '../utils/iqroScores';
import { getSingletonContext } from '../utils/singletonContext';

export interface GoogleSignInResult {
  user: User | null;
  errorCode?: string;
  errorMessage?: string;
}

interface FirebaseContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  isFacebookSigningIn: boolean;
  isSyncingCloud: boolean;
  syncStatus: SyncStatusMode;
  effectiveRole: IqroUserRole;
  cloudSyncError: string | null;
  lastCloudSyncAt: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signInWithGoogleWithResult: () => Promise<GoogleSignInResult>;
  signInWithFacebook: () => Promise<User | null>;
  signInWithFacebookWithResult: (language?: string) => Promise<FacebookSignInResult>;
  signOutFirebase: () => Promise<void>;
  syncNowWithCloud: () => Promise<boolean>;
}

const GOOGLE_REDIRECT_PENDING_KEY = 'iqro_google_redirect_pending_v1';

const FirebaseContext = getSingletonContext<FirebaseContextValue | undefined>(
  'firebase',
  undefined
);

const formatCloudSyncError = (err: unknown): string => {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (!raw) return 'Cloud sync is temporarily unavailable. Local data remains saved on this device.';
  if (raw.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      const inner = (parsed?.error || '').toLowerCase();
      if (inner.includes('permission') || inner.includes('insufficient')) {
        return 'Cloud sync requires an active verified Google session. Your local progress remains safely saved.';
      }
      if (inner.includes('offline') || inner.includes('unavailable') || inner.includes('backend')) {
        return 'Cloud backup could not be reached right now. Your local progress remains safely saved.';
      }
    } catch {
      // Fall through to safe generic message
    }
    return 'Cloud sync could not complete right now. Your local progress remains safely saved.';
  }
  if (/firebase:\s*error/i.test(raw) || /firebaseapp\.com/i.test(raw)) {
    return 'Cloud sync could not complete right now. Your local progress remains safely saved.';
  }
  return raw;
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isFacebookSigningIn, setIsFacebookSigningIn] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatusMode>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'synced'
  );
  const [effectiveRole, setEffectiveRole] = useState<IqroUserRole>('siswa');
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem('iqro_last_sync_at');
    } catch {
      return null;
    }
  });

  const initialMergedUidRef = useRef<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const isSyncingRef = useRef(false);
  const isSigningInRef = useRef(false);

  const runInitialCloudMerge = useCallback(async (user: User) => {
    if (!user.emailVerified) return;
    if (initialMergedUidRef.current === user.uid) return;
    initialMergedUidRef.current = user.uid;
    setIsSyncingCloud(true);
    setSyncStatus('syncing');
    setCloudSyncError(null);
    try {
      const role = await ensureUserRoleAndProfile(user);
      setEffectiveRole(role);
      await pullCloudStateAndMergeLocal(user);
      const syncedAt = localStorage.getItem('iqro_last_sync_at');
      setLastCloudSyncAt(syncedAt);
      setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'synced');
    } catch (err) {
      setCloudSyncError(formatCloudSyncError(err));
      setSyncStatus('offline');
    } finally {
      setIsSyncingCloud(false);
    }
  }, []);

  useEffect(() => {
    void getRedirectResult(auth)
      .then((result) => {
        try {
          sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
        } catch {
          // Ignore storage error
        }
        if (result) {
          try {
            sessionStorage.setItem('iqro_google_redirect_completed_v1', '1');
          } catch {
            // Ignore storage error
          }
          const credential = GoogleAuthProvider.credentialFromResult(result);
          const pendingFeature = consumePendingWorkspaceFeature();
          if (credential?.accessToken) {
            if (pendingFeature) {
              markWorkspaceFeatureGranted(pendingFeature);
            }
            setWorkspaceAccessToken(
              credential.accessToken,
              result.user.email || result.user.providerData?.[0]?.email || null
            );
          } else {
            setWorkspaceLoginHint(
              result.user.email || result.user.providerData?.[0]?.email || null
            );
          }
          // Restore clean route (e.g. /guru-ngaji) after redirect sign-in
          try {
            const savedRoute = sessionStorage.getItem(RETURN_ROUTE_STORAGE_KEY);
            sessionStorage.removeItem(RETURN_ROUTE_STORAGE_KEY);
            if (
              savedRoute &&
              savedRoute.startsWith('/') &&
              !savedRoute.startsWith('//') &&
              typeof window !== 'undefined'
            ) {
              const targetUrl = `${window.location.origin}${savedRoute}`;
              if (`${window.location.pathname}${window.location.search}` !== savedRoute) {
                window.history.replaceState(null, '', targetUrl);
              }
            }
          } catch {
            // Ignore history/storage error
          }
        }
      })
      .catch((err: any) => {
        let wasPending = false;
        try {
          wasPending = sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
          sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
        } catch {
          // Ignore storage error
        }
        if (wasPending) {
          const code = typeof err?.code === 'string' ? err.code : '';
          if (
            code !== 'auth/popup-closed-by-user' &&
            code !== 'auth/cancelled-popup-request'
          ) {
            setCloudSyncError('Google sign-in could not be completed. Please try again.');
          }
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setWorkspaceLoginHint(user.email || user.providerData?.[0]?.email || null);
      } else {
        setWorkspaceLoginHint(null);
        setEffectiveRole('siswa');
      }
      if (user && user.emailVerified) {
        void runInitialCloudMerge(user);
      } else {
        initialMergedUidRef.current = null;
      }
    });
    return unsubscribe;
  }, [runInitialCloudMerge]);

  // Real-time multi-device Firestore snapshot listeners + online reconnect queue flush
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const unsubRealtime = subscribeToCloudSync(firebaseUser, {
      onStatusChange: (status) => {
        setSyncStatus(status);
      },
      onRemoteDataApplied: (syncedAt) => {
        if (syncedAt) setLastCloudSyncAt(syncedAt);
      },
    });

    const handleOnline = () => {
      setSyncStatus('syncing');
      void flushPendingSyncQueue(firebaseUser).then((ok) => {
        if (ok) {
          setSyncStatus('synced');
          setLastCloudSyncAt(localStorage.getItem('iqro_last_sync_at'));
        }
      });
    };

    const handleOffline = () => {
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubRealtime();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [authReady, firebaseUser]);

  const syncNowWithCloud = useCallback(async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!authReady || !user || !user.emailVerified) return false;
    if (isSyncingRef.current) return true;
    isSyncingRef.current = true;
    setIsSyncingCloud(true);
    setSyncStatus('syncing');
    setCloudSyncError(null);
    try {
      const syncedAt = await syncLocalStateToCloud(user);
      setLastCloudSyncAt(syncedAt);
      setSyncStatus('synced');
      return true;
    } catch (err) {
      setCloudSyncError(formatCloudSyncError(err));
      setSyncStatus('offline');
      return false;
    } finally {
      isSyncingRef.current = false;
      setIsSyncingCloud(false);
    }
  }, [authReady]);

  // Debounced auto-sync when local progress or scores update while authenticated
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const scheduleSync = () => {
      if (isSyncingRef.current) return;
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        void syncNowWithCloud();
      }, 2500);
    };

    window.addEventListener(IQRO_SCORES_EVENT, scheduleSync);
    window.addEventListener('quran-reading-progress-updated', scheduleSync);

    return () => {
      window.removeEventListener(IQRO_SCORES_EVENT, scheduleSync);
      window.removeEventListener('quran-reading-progress-updated', scheduleSync);
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [authReady, firebaseUser, syncNowWithCloud]);

  const signInWithGoogleWithResult = useCallback(async (): Promise<GoogleSignInResult> => {
    if (isSigningInRef.current) {
      return { user: null, errorCode: 'auth/cancelled-popup-request' };
    }
    isSigningInRef.current = true;
    setIsSigningIn(true);
    setCloudSyncError(null);
    let originalHref: string | null = null;
    try {
      // Save current clean route (or legacy hash) and normalize to root so Firebase /__/auth/handler receives clean root URL
      if (typeof window !== 'undefined') {
        const currentHash = window.location.hash || '';
        const currentCleanPath = `${window.location.pathname || '/'}${window.location.search || ''}`;
        if (currentHash || currentCleanPath !== '/') {
          originalHref = window.location.href;
          const returnRoute = currentHash.startsWith('#/')
            ? currentHash.slice(1)
            : currentCleanPath;
          try {
            sessionStorage.setItem(RETURN_ROUTE_STORAGE_KEY, returnRoute);
          } catch {
            // Ignore storage error
          }
          try {
            window.history.replaceState(null, '', `${window.location.origin}/`);
          } catch {
            // Ignore history error
          }
        }
      }

      const buildBasicProvider = () => {
        const provider = new GoogleAuthProvider();
        provider.addScope('openid');
        provider.addScope('email');
        provider.addScope('profile');
        provider.setCustomParameters({ prompt: 'select_account' });
        return provider;
      };

      // Prefer full-page redirect on mobile browsers to avoid blank /__/auth/handler popups
      if (isMobileBrowser()) {
        try {
          sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
        } catch {
          // Ignore storage error
        }
        await signInWithRedirect(auth, buildBasicProvider());
        return { user: null, errorCode: 'auth/redirect-initiated' };
      }

      let result;
      try {
        result = await signInWithPopup(auth, buildBasicProvider());
      } catch (primaryErr: any) {
        const primaryCode = typeof primaryErr?.code === 'string' ? primaryErr.code : '';
        if (
          primaryCode === 'auth/popup-blocked' ||
          primaryCode === 'auth/popup-closed-by-user' ||
          primaryCode === 'auth/internal-error'
        ) {
          try {
            sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, '1');
          } catch {
            // Ignore storage error
          }
          await signInWithRedirect(auth, buildBasicProvider());
          return { user: null, errorCode: 'auth/redirect-initiated' };
        }
        throw primaryErr;
      }

      if (originalHref && typeof window !== 'undefined') {
        try {
          window.history.replaceState(null, '', originalHref);
          sessionStorage.removeItem(RETURN_ROUTE_STORAGE_KEY);
        } catch {
          // Ignore history/storage error
        }
      }

      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setWorkspaceAccessToken(
          credential.accessToken,
          result.user.email || result.user.providerData?.[0]?.email || null
        );
      } else {
        setWorkspaceLoginHint(
          result.user.email || result.user.providerData?.[0]?.email || null
        );
      }

      return { user: result.user };
    } catch (err: any) {
      const code = typeof err?.code === 'string' ? err.code : '';
      let message: string | undefined;

      if (code === 'auth/popup-blocked') {
        message = 'Popup blocked. Please allow popups for Google sign-in.';
      } else if (code === 'auth/unauthorized-domain') {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        message = `Domain (${origin}) is not authorized in Firebase Authentication.`;
      } else if (code === 'auth/network-request-failed') {
        message = 'Network error during Google sign-in. Please check your internet connection and try again.';
      } else if (code === 'auth/account-exists-with-different-credential') {
        message = 'An account already exists with this email using a different sign-in method.';
      } else if (code === 'auth/operation-not-allowed') {
        message = 'Google sign-in provider is not enabled in Firebase Authentication.';
      } else if (code === 'auth/access-denied' || code === 'auth/admin-restricted-operation') {
        message = 'Google sign-in permission could not be completed. Please try again with a Gmail account.';
      } else if (code === 'auth/internal-error') {
        message = 'Google sign-in popup could not complete on this browser. Please allow popups or open in your main browser and try again.';
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return { user: null, errorCode: code };
      } else {
        const raw = err instanceof Error ? err.message : '';
        message =
          !raw || /firebase:\s*error/i.test(raw) || /firebaseapp\.com/i.test(raw) || /gen-lang-client/i.test(raw)
            ? 'Google sign-in could not be completed. Please try again.'
            : raw;
      }

      if (message) {
        setCloudSyncError(message);
      }
      return { user: null, errorCode: code, errorMessage: message };
    } finally {
      if (originalHref && typeof window !== 'undefined' && !window.location.hash) {
        try {
          window.history.replaceState(null, '', originalHref);
        } catch {
          // Ignore history error
        }
      }
      isSigningInRef.current = false;
      setIsSigningIn(false);
    }
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    const res = await signInWithGoogleWithResult();
    return res.user;
  }, [signInWithGoogleWithResult]);

  const signInWithFacebookWithResult = useCallback(
    async (language: string = 'id'): Promise<FacebookSignInResult> => {
      if (isSigningInRef.current) {
        return { user: null, errorCode: 'auth/cancelled-popup-request' };
      }
      isSigningInRef.current = true;
      setIsFacebookSigningIn(true);
      setCloudSyncError(null);
      try {
        const res = await firebaseSignInWithFacebook(language);
        if (res.user) {
          setWorkspaceLoginHint(
            res.user.email || res.user.providerData?.[0]?.email || null
          );
        } else if (
          res.errorMessage &&
          res.errorCode !== 'auth/popup-closed-by-user' &&
          res.errorCode !== 'auth/cancelled-popup-request'
        ) {
          setCloudSyncError(res.errorMessage);
        }
        return res;
      } finally {
        isSigningInRef.current = false;
        setIsFacebookSigningIn(false);
      }
    },
    []
  );

  const signInWithFacebook = useCallback(async (): Promise<User | null> => {
    const res = await signInWithFacebookWithResult();
    return res.user;
  }, [signInWithFacebookWithResult]);

  const signOutFirebase = useCallback(async () => {
    setCloudSyncError(null);
    initialMergedUidRef.current = null;
    setEffectiveRole('siswa');
    setSyncStatus('offline');
    clearSensitiveUserSessionCaches();
    invalidateWorkspaceAccessToken();
    setWorkspaceLoginHint(null);
    await signOut(auth);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        firebaseUser,
        authReady,
        isSigningIn,
        isFacebookSigningIn,
        isSyncingCloud,
        syncStatus,
        effectiveRole,
        cloudSyncError,
        lastCloudSyncAt,
        signInWithGoogle,
        signInWithGoogleWithResult,
        signInWithFacebook,
        signInWithFacebookWithResult,
        signOutFirebase,
        syncNowWithCloud,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = (): FirebaseContextValue => {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
};
