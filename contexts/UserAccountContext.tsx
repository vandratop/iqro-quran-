import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { User } from 'firebase/auth';
import {
  AccountApiError,
  AccountUser,
  clearInMemoryAdminDevToken,
  clearInMemoryUserToken,
  fetchAdminDevMe,
  fetchCurrentUserAccount,
  getInMemoryAdminDevToken,
  loginAdminDev,
  loginUserWithUsername,
  logoutUserAccountSession,
  registerUserAccount,
  RegisterPayload,
  resetUserPassword,
  ResetPasswordPayload,
  syncGoogleIdTokenAccount,
} from '../services/accountAuthService';
import { useFirebase } from './FirebaseContext';
import { ensureUserRoleAndProfile } from '../services/firebaseSyncService';
import { getSingletonContext } from '../utils/singletonContext';

interface UserAccountContextValue {
  currentAccount: AccountUser | null;
  adminDevSession: { username: string } | null;
  isAdminDevAuthenticated: boolean;
  registerAccount: (payload: RegisterPayload) => Promise<AccountUser>;
  loginWithUsername: (username: string, password: string) => Promise<AccountUser>;
  loginWithGoogleIdToken: (idToken: string) => Promise<AccountUser>;
  syncFirebaseGoogleUser: (user: User) => Promise<AccountUser>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<void>;
  refreshAccount: () => Promise<AccountUser | null>;
  logoutAccount: () => void;
  loginAsAdminDev: (username: string, password: string) => Promise<{ username: string }>;
  logoutAdminDev: () => void;
  refreshAdminDevSession: () => Promise<boolean>;
}

function buildFallbackGoogleAccount(user: User): AccountUser {
  const email = user.email || user.providerData?.[0]?.email || `${user.uid}@gmail.com`;
  const rawBase = (email.split('@')[0] || user.displayName || 'iqro_user')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
  const username = rawBase.length >= 3 ? rawBase : `user_${user.uid.slice(0, 6)}`;
  const nowIso = new Date().toISOString();
  const isFacebook = Boolean(
    user.providerData?.some((p) => p?.providerId === 'facebook.com')
  );
  return {
    id: user.uid,
    username,
    email,
    ...(user.displayName ? { displayName: user.displayName } : {}),
    authProvider: isFacebook ? 'facebook' : 'google',
    role: 'siswa',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

const UserAccountContext = getSingletonContext<UserAccountContextValue | undefined>(
  'user_account',
  undefined
);

export const UserAccountProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { firebaseUser, authReady } = useFirebase();
  const [currentAccount, setCurrentAccount] = useState<AccountUser | null>(null);
  const [adminDevSession, setAdminDevSession] = useState<{ username: string } | null>(
    null
  );

  const syncFirebaseUserInternal = useCallback(async (user: User): Promise<AccountUser> => {
    const rolePromise = user.emailVerified
      ? ensureUserRoleAndProfile(user).catch(() => 'siswa' as const)
      : Promise.resolve('siswa' as const);

    try {
      const idToken = await user.getIdToken();
      const [account, firestoreRole] = await Promise.all([
        syncGoogleIdTokenAccount(idToken),
        rolePromise,
      ]);
      if (account.role === 'siswa' && firestoreRole !== 'siswa') {
        return { ...account, role: firestoreRole };
      }
      return account;
    } catch (err) {
      if (err instanceof AccountApiError && err.status === 401) {
        try {
          const freshToken = await user.getIdToken(true);
          const [account, firestoreRole] = await Promise.all([
            syncGoogleIdTokenAccount(freshToken),
            rolePromise,
          ]);
          if (account.role === 'siswa' && firestoreRole !== 'siswa') {
            return { ...account, role: firestoreRole };
          }
          return account;
        } catch {
          // Fall back cleanly if backend Google cert fetch or session sync is temporarily unavailable
        }
      }
      const fallback = buildFallbackGoogleAccount(user);
      const firestoreRole = await rolePromise;
      return { ...fallback, role: firestoreRole };
    }
  }, []);

  // Sync signed-in Firebase Google account into the server user directory automatically
  useEffect(() => {
    if (!authReady) return;
    if (!firebaseUser) {
      setCurrentAccount((prev) =>
        prev?.authProvider === 'google' || prev?.authProvider === 'facebook' ? null : prev
      );
      return;
    }

    // Sync both Google and Email/Password Firebase Auth users smoothly.
    // Unverified email/password signups are explicitly signed out immediately during registration.
    if (!firebaseUser.email) {
      return;
    }

    let cancelled = false;
    const syncGoogle = async () => {
      const user = await syncFirebaseUserInternal(firebaseUser);
      if (!cancelled) {
        setCurrentAccount(user);
      }
    };
    void syncGoogle();

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, syncFirebaseUserInternal]);

  const registerAccount = useCallback(async (payload: RegisterPayload) => {
    const user = await registerUserAccount(payload);
    setCurrentAccount(user);
    return user;
  }, []);

  const loginWithUsername = useCallback(async (username: string, password: string) => {
    const user = await loginUserWithUsername(username, password);
    setCurrentAccount(user);
    return user;
  }, []);

  const loginWithGoogleIdToken = useCallback(async (idToken: string) => {
    const user = await syncGoogleIdTokenAccount(idToken);
    setCurrentAccount(user);
    return user;
  }, []);

  const syncFirebaseGoogleUser = useCallback(
    async (user: User) => {
      const account = await syncFirebaseUserInternal(user);
      setCurrentAccount(account);
      return account;
    },
    [syncFirebaseUserInternal]
  );

  const resetPassword = useCallback(async (payload: ResetPasswordPayload) => {
    await resetUserPassword(payload);
  }, []);

  const refreshAccount = useCallback(async () => {
    const updated = await fetchCurrentUserAccount();
    if (updated) {
      setCurrentAccount(updated);
    }
    return updated;
  }, []);

  const logoutAccount = useCallback(() => {
    void logoutUserAccountSession();
    clearInMemoryUserToken();
    setCurrentAccount(null);
  }, []);

  const loginAsAdminDev = useCallback(async (username: string, password: string) => {
    const admin = await loginAdminDev(username, password);
    setAdminDevSession(admin);
    return admin;
  }, []);

  const logoutAdminDev = useCallback(() => {
    clearInMemoryAdminDevToken();
    setAdminDevSession(null);
  }, []);

  const refreshAdminDevSession = useCallback(async () => {
    if (!getInMemoryAdminDevToken()) {
      setAdminDevSession(null);
      return false;
    }
    const admin = await fetchAdminDevMe();
    setAdminDevSession(admin);
    return Boolean(admin);
  }, []);

  return (
    <UserAccountContext.Provider
      value={{
        currentAccount,
        adminDevSession,
        isAdminDevAuthenticated: Boolean(adminDevSession),
        registerAccount,
        loginWithUsername,
        loginWithGoogleIdToken,
        syncFirebaseGoogleUser,
        resetPassword,
        refreshAccount,
        logoutAccount,
        loginAsAdminDev,
        logoutAdminDev,
        refreshAdminDevSession,
      }}
    >
      {children}
    </UserAccountContext.Provider>
  );
};

export const useUserAccount = (): UserAccountContextValue => {
  const ctx = useContext(UserAccountContext);
  if (!ctx) {
    throw new Error('useUserAccount must be used within a UserAccountProvider');
  }
  return ctx;
};
