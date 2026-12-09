import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth } from '../services/firebase';
import {
  pullCloudStateAndMergeLocal,
  syncLocalStateToCloud,
} from '../services/firebaseSyncService';
import { IQRO_SCORES_EVENT } from '../utils/iqroScores';
import { getSingletonContext } from '../utils/singletonContext';

interface FirebaseContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  isSyncingCloud: boolean;
  cloudSyncError: string | null;
  lastCloudSyncAt: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutFirebase: () => Promise<void>;
  syncNowWithCloud: () => Promise<boolean>;
}

const FirebaseContext = getSingletonContext<FirebaseContextValue | undefined>(
  'firebase',
  undefined
);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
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

  const runInitialCloudMerge = useCallback(async (user: User) => {
    if (!user.emailVerified) return;
    if (initialMergedUidRef.current === user.uid) return;
    initialMergedUidRef.current = user.uid;
    setIsSyncingCloud(true);
    setCloudSyncError(null);
    try {
      await pullCloudStateAndMergeLocal(user);
      setLastCloudSyncAt(localStorage.getItem('iqro_last_sync_at'));
    } catch (err) {
      setCloudSyncError(err instanceof Error ? err.message : 'Cloud sync failed');
    } finally {
      setIsSyncingCloud(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user && user.emailVerified) {
        void runInitialCloudMerge(user);
      } else {
        initialMergedUidRef.current = null;
      }
    });
    return unsubscribe;
  }, [runInitialCloudMerge]);

  const syncNowWithCloud = useCallback(async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!authReady || !user || !user.emailVerified) return false;
    if (isSyncingRef.current) return true;
    isSyncingRef.current = true;
    setIsSyncingCloud(true);
    setCloudSyncError(null);
    try {
      const syncedAt = await syncLocalStateToCloud(user);
      setLastCloudSyncAt(syncedAt);
      return true;
    } catch (err) {
      setCloudSyncError(err instanceof Error ? err.message : 'Cloud sync failed');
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

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setIsSigningIn(true);
    setCloudSyncError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-blocked') {
        setCloudSyncError('Popup blocked. Please allow popups for Google sign-in.');
      } else if (code === 'auth/unauthorized-domain') {
        setCloudSyncError(
          `Domain (${window.location.origin}) is not authorized in Firebase Authentication.`
        );
      } else if (code !== 'auth/popup-closed-by-user') {
        setCloudSyncError(err instanceof Error ? err.message : 'Google sign-in failed');
      }
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOutFirebase = useCallback(async () => {
    setCloudSyncError(null);
    initialMergedUidRef.current = null;
    await signOut(auth);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        firebaseUser,
        authReady,
        isSigningIn,
        isSyncingCloud,
        cloudSyncError,
        lastCloudSyncAt,
        signInWithGoogle,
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
