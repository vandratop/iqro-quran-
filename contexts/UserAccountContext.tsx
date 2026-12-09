import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  AccountUser,
  clearInMemoryAdminDevToken,
  clearInMemoryUserToken,
  fetchAdminDevMe,
  fetchCurrentUserAccount,
  getInMemoryAdminDevToken,
  loginAdminDev,
  loginUserWithUsername,
  registerUserAccount,
  RegisterPayload,
  resetUserPassword,
  ResetPasswordPayload,
  setupAdminDev,
  syncGoogleIdTokenAccount,
} from '../services/accountAuthService';
import { useFirebase } from './FirebaseContext';
import { getSingletonContext } from '../utils/singletonContext';

interface UserAccountContextValue {
  currentAccount: AccountUser | null;
  adminDevSession: { username: string } | null;
  isAdminDevAuthenticated: boolean;
  registerAccount: (payload: RegisterPayload) => Promise<AccountUser>;
  loginWithUsername: (username: string, password: string) => Promise<AccountUser>;
  loginWithGoogleIdToken: (idToken: string) => Promise<AccountUser>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<void>;
  refreshAccount: () => Promise<AccountUser | null>;
  logoutAccount: () => void;
  loginAsAdminDev: (username: string, password: string) => Promise<{ username: string }>;
  setupAsAdminDev: (payload: {
    username: string;
    password: string;
    passwordConfirm: string;
  }) => Promise<{ username: string }>;
  logoutAdminDev: () => void;
  refreshAdminDevSession: () => Promise<boolean>;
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

  // Sync signed-in Firebase Google account into the server user directory automatically
  useEffect(() => {
    if (!authReady) return;
    if (!firebaseUser) {
      setCurrentAccount((prev) => (prev?.authProvider === 'google' ? null : prev));
      return;
    }

    let cancelled = false;
    const syncGoogle = async () => {
      try {
        const idToken = await firebaseUser.getIdToken();
        const user = await syncGoogleIdTokenAccount(idToken);
        if (!cancelled) {
          setCurrentAccount(user);
        }
      } catch {
        // Ignore transient token sync issues; user can still refresh or sign in explicitly
      }
    };
    void syncGoogle();

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser]);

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
    clearInMemoryUserToken();
    setCurrentAccount(null);
  }, []);

  const loginAsAdminDev = useCallback(async (username: string, password: string) => {
    const admin = await loginAdminDev(username, password);
    setAdminDevSession(admin);
    return admin;
  }, []);

  const setupAsAdminDev = useCallback(
    async (payload: { username: string; password: string; passwordConfirm: string }) => {
      const admin = await setupAdminDev(payload);
      setAdminDevSession(admin);
      return admin;
    },
    []
  );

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
        resetPassword,
        refreshAccount,
        logoutAccount,
        loginAsAdminDev,
        setupAsAdminDev,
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
