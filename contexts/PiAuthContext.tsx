import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getSingletonContext } from '../utils/singletonContext';
import {
  authenticateWithPiSdk,
  fetchPiPaymentReadiness,
  fetchPiSessionMe,
  logoutPiServerSession,
  PiAuthError,
  startPiDonationPayment,
  type DonationCallbacks,
  type PiPaymentRecord,
  type VerifiedPiUser,
} from '../services/piService';
import type { TranslationKeys } from './LanguageContext';

export type AuthMode = 'pi' | 'guest' | null;

interface PiAuthContextValue {
  piUser: VerifiedPiUser | null;
  sessionToken: string | null;
  authMode: AuthMode;
  isAuthenticating: boolean;
  authError: string | null;
  authErrorKey: TranslationKeys | null;
  apiKeyConfigured: boolean;
  donationHistory: PiPaymentRecord[];
  clearAuthError: () => void;
  signInWithPi: () => Promise<VerifiedPiUser>;
  signInAsGuest: () => void;
  signOut: () => Promise<void>;
  refreshPiStatus: () => Promise<void>;
  donateWithPi: (
    params: { amount: number; memo: string },
    callbacks: DonationCallbacks
  ) => Promise<void>;
}

const AUTH_MODE_KEY = 'authMode';
const DONATION_HISTORY_KEY = 'pi_donation_history';
const PI_SESSION_TOKEN_KEY = 'iqro_pi_session_token';
const PI_USER_CACHE_KEY = 'iqro_pi_session_user';

function readSessionToken(): string | null {
  try {
    return sessionStorage.getItem(PI_SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

function readCachedStaticUser(): VerifiedPiUser | null {
  try {
    const raw = sessionStorage.getItem(PI_USER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.uid && parsed?.username) return parsed as VerifiedPiUser;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writePiSessionStorage(token: string | null, user: VerifiedPiUser | null): void {
  try {
    if (token && user) {
      sessionStorage.setItem(PI_SESSION_TOKEN_KEY, token);
      sessionStorage.setItem(PI_USER_CACHE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(PI_SESSION_TOKEN_KEY);
      sessionStorage.removeItem(PI_USER_CACHE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

const PiAuthContext = getSingletonContext<PiAuthContextValue | undefined>('pi_auth', undefined);

export const PiAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialToken = readSessionToken();
  const [piUser, setPiUser] = useState<VerifiedPiUser | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(initialToken);
  const tokenRef = useRef<string | null>(initialToken);
  const [authMode, setAuthMode] = useState<AuthMode>(() => {
    const saved = localStorage.getItem(AUTH_MODE_KEY);
    if (saved === 'pi' || saved === 'guest') return saved;
    return localStorage.getItem('isLoggedIn') === 'true' ? 'guest' : null;
  });
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorKey, setAuthErrorKey] = useState<TranslationKeys | null>(null);
  const [apiKeyConfigured, setApiKeyConfigured] = useState(false);
  const [donationHistory, setDonationHistory] = useState<PiPaymentRecord[]>(() => {
    try {
      const raw = localStorage.getItem(DONATION_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const refreshPiStatus = useCallback(async () => {
    const status = await fetchPiPaymentReadiness();
    setApiKeyConfigured(status.apiKeyConfigured);
  }, []);

  useEffect(() => {
    void refreshPiStatus();

    let cancelled = false;
    (async () => {
      const me = await fetchPiSessionMe(tokenRef.current);
      if (cancelled) return;
      if (me.authenticated && me.user) {
        setPiUser(me.user);
        setAuthMode('pi');
        localStorage.setItem(AUTH_MODE_KEY, 'pi');
        localStorage.setItem('isLoggedIn', 'true');
        if (tokenRef.current) {
          writePiSessionStorage(tokenRef.current, me.user);
        }
      } else if (!me.backendAvailable) {
        // Static hosting / stateless fallback: restore verified App Studio session held in current tab sessionStorage
        const staticUser = readCachedStaticUser();
        if (tokenRef.current && staticUser) {
          setPiUser(staticUser);
          setAuthMode('pi');
          localStorage.setItem(AUTH_MODE_KEY, 'pi');
          localStorage.setItem('isLoggedIn', 'true');
        } else if (localStorage.getItem(AUTH_MODE_KEY) === 'pi') {
          setPiUser(null);
        }
      } else if (localStorage.getItem(AUTH_MODE_KEY) === 'pi') {
        // Express backend rejected the Pi session (expired/invalid): clear stale Pi session state
        tokenRef.current = null;
        setSessionToken(null);
        setPiUser(null);
        setAuthMode(null);
        writePiSessionStorage(null, null);
        localStorage.removeItem(AUTH_MODE_KEY);
        localStorage.removeItem('isLoggedIn');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [refreshPiStatus]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthErrorKey(null);
  }, []);

  const signInWithPi = useCallback(async (): Promise<VerifiedPiUser> => {
    setIsAuthenticating(true);
    setAuthError(null);
    setAuthErrorKey(null);
    try {
      const result = await authenticateWithPiSdk(tokenRef.current);
      const activeToken = result.sessionToken || result.token;
      tokenRef.current = activeToken;
      setSessionToken(activeToken);
      setPiUser(result.user);
      setAuthMode('pi');
      writePiSessionStorage(activeToken, result.user);
      localStorage.setItem(AUTH_MODE_KEY, 'pi');
      localStorage.setItem('isLoggedIn', 'true');
      return result.user;
    } catch (err: any) {
      if (err instanceof PiAuthError) {
        setAuthErrorKey(err.translationKey);
        setAuthError(err.message);
      } else {
        setAuthErrorKey('piErrGeneric');
        setAuthError(err?.message || 'Unable to sign in with Pi Network.');
      }
      throw err;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const signInAsGuest = useCallback(() => {
    setAuthError(null);
    setAuthErrorKey(null);
    tokenRef.current = null;
    setPiUser(null);
    setSessionToken(null);
    setAuthMode('guest');
    writePiSessionStorage(null, null);
    localStorage.setItem(AUTH_MODE_KEY, 'guest');
    localStorage.setItem('isLoggedIn', 'true');
  }, []);

  const signOut = useCallback(async () => {
    await logoutPiServerSession(tokenRef.current);
    tokenRef.current = null;
    setSessionToken(null);
    setPiUser(null);
    setAuthMode(null);
    setAuthError(null);
    setAuthErrorKey(null);
    writePiSessionStorage(null, null);
    localStorage.removeItem(AUTH_MODE_KEY);
    localStorage.removeItem('isLoggedIn');
  }, []);

  const donateWithPi = useCallback(
    async (params: { amount: number; memo: string }, callbacks: DonationCallbacks) => {
      let activeUser = piUser;

      if (!activeUser) {
        activeUser = await signInWithPi();
      }

      const activeToken = tokenRef.current;

      await startPiDonationPayment(params, activeToken, {
        ...callbacks,
        onCompleted: (result) => {
          const record: PiPaymentRecord = {
            id: `${result.paymentId}-${Date.now()}`,
            paymentId: result.paymentId,
            txid: result.txid,
            amount: result.amount,
            memo: result.memo,
            username: activeUser?.username || 'Pioneer',
            createdAt: new Date().toISOString(),
            status: 'completed',
          };
          setDonationHistory((prev) => {
            const next = [record, ...prev].slice(0, 20);
            try {
              localStorage.setItem(DONATION_HISTORY_KEY, JSON.stringify(next));
            } catch {
              // ignore storage errors
            }
            return next;
          });
          callbacks.onCompleted?.(result);
        },
      });
    },
    [piUser, signInWithPi]
  );

  return (
    <PiAuthContext.Provider
      value={{
        piUser,
        sessionToken,
        authMode,
        isAuthenticating,
        authError,
        authErrorKey,
        apiKeyConfigured,
        donationHistory,
        clearAuthError,
        signInWithPi,
        signInAsGuest,
        signOut,
        refreshPiStatus,
        donateWithPi,
      }}
    >
      {children}
    </PiAuthContext.Provider>
  );
};

export const usePiAuth = (): PiAuthContextValue => {
  const ctx = useContext(PiAuthContext);
  if (!ctx) {
    throw new Error('usePiAuth must be used within a PiAuthProvider');
  }
  return ctx;
};
