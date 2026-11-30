import type { PiAuthResult, PiPaymentDTO } from '../types/pi';
import type { TranslationKeys } from '../contexts/LanguageContext';

export const PI_APP_PINET_URL = 'https://iqraquran3591.pinet.com';
export const PI_APP_DEEP_LINK = 'pi://iqraquran3591.pinet.com';
export const PI_REGISTER_URL = 'https://minepi.com/TR5758';
const PI_APP_STUDIO_LOGIN_URL =
  'https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login';

export interface VerifiedPiUser {
  uid: string;
  username: string;
}

export interface PiLoginResponse {
  token: string;
  sessionToken?: string;
  authType: 'pi';
  user: VerifiedPiUser;
}

export interface PiPaymentRecord {
  id: string;
  paymentId: string;
  txid: string;
  amount: number;
  memo: string;
  username: string;
  createdAt: string;
  status: 'completed';
}

export class PiAuthError extends Error {
  translationKey: TranslationKeys;

  constructor(translationKey: TranslationKeys, fallbackMessage?: string) {
    super(fallbackMessage || translationKey);
    this.name = 'PiAuthError';
    this.translationKey = translationKey;
  }
}

let sdkInitPromise: Promise<void> | null = null;

export function isPiSdkAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.Pi);
}

/**
 * Detect whether the app is currently running inside Pi Browser or Pi Sandbox.
 * Regular external browsers (Chrome, Safari, Edge, AI Studio Preview) return false.
 */
const PI_SANDBOX_CTX_KEY = 'iqro_pi_sandbox_ctx';

export function isPiBrowserOrSandbox(): boolean {
  if (typeof window === 'undefined') return false;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (/PiBrowser|Pi\s?Network/i.test(ua)) {
    return true;
  }

  const host = window.location.hostname.toLowerCase();
  if (host.endsWith('.pinet.com') || host.endsWith('.minepi.com')) {
    return true;
  }

  const ref = typeof document !== 'undefined' ? (document.referrer || '').toLowerCase() : '';
  if (ref.includes('minepi.com') || ref.includes('pinet.com')) {
    try {
      sessionStorage.setItem(PI_SANDBOX_CTX_KEY, 'true');
    } catch {
      // ignore storage errors
    }
    return true;
  }

  try {
    const ancestors = (window.location as unknown as { ancestorOrigins?: DOMStringList }).ancestorOrigins;
    if (ancestors) {
      for (let i = 0; i < ancestors.length; i++) {
        const origin = ancestors[i].toLowerCase();
        if (origin.includes('minepi.com') || origin.includes('pinet.com')) {
          try {
            sessionStorage.setItem(PI_SANDBOX_CTX_KEY, 'true');
          } catch {
            // ignore storage errors
          }
          return true;
        }
      }
    }
  } catch {
    // ignore cross-origin ancestor inspection errors
  }

  try {
    if (window.self !== window.top && sessionStorage.getItem(PI_SANDBOX_CTX_KEY) === 'true') {
      return true;
    }
  } catch {
    // ignore storage errors
  }

  return false;
}

export function isMobileUserAgent(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

/**
 * Redirects external-browser users to Pi Browser / Pi Sign-In gateway for IQRO Quran.
 */
export function redirectToPiBrowserApp(): void {
  if (typeof window === 'undefined') return;

  if (isMobileUserAgent()) {
    // Attempt native Pi Browser deep-link, then fall back to PiNet gateway URL
    try {
      window.location.href = PI_APP_DEEP_LINK;
    } catch {
      // ignore deep link scheme error
    }
    window.setTimeout(() => {
      try {
        if (window.top && window.top !== window.self) {
          window.top.location.href = PI_APP_PINET_URL;
          return;
        }
      } catch {
        // Cross-origin iframe blocked top navigation; fall back to current frame
      }
      window.location.assign(PI_APP_PINET_URL);
    }, 650);
    return;
  }

  try {
    if (window.top && window.top !== window.self) {
      window.top.location.href = PI_APP_PINET_URL;
      return;
    }
  } catch {
    // Cross-origin iframe blocked top navigation; fall back to current frame
  }
  window.location.assign(PI_APP_PINET_URL);
}

export async function ensurePiSdkInitialized(): Promise<void> {
  if (typeof window === 'undefined' || !window.Pi) {
    throw new PiAuthError('piErrSdkUnavailable');
  }

  if (!sdkInitPromise) {
    sdkInitPromise = Promise.resolve(window.Pi.init({ version: '2.0' })).catch((err) => {
      sdkInitPromise = null;
      throw err;
    });
  }

  await sdkInitPromise;
}

export async function reportIncompletePaymentToServer(
  payment: PiPaymentDTO,
  bearerToken?: string | null
): Promise<void> {
  if (!payment?.identifier) return;
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (bearerToken) {
      headers.Authorization = `Bearer ${bearerToken}`;
    }

    await fetch('/api/pi/payments/incomplete', {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({
        paymentId: payment.identifier,
      }),
    });
  } catch (err) {
    console.warn('Incomplete payment check failed:', err);
  }
}

export async function authenticateWithPiSdk(
  bearerTokenForIncomplete?: string | null
): Promise<PiLoginResponse> {
  await ensurePiSdkInitialized();

  if (!window.Pi) {
    throw new PiAuthError('piErrSdkUnavailable');
  }

  let authResult: PiAuthResult;
  try {
    // Step 1: Sign the user in in the browser, requesting username + payments scopes.
    // Keep ONLY accessToken; ignore browser-supplied uid and username.
    authResult = await window.Pi.authenticate(
      ['username', 'payments'],
      (incompletePayment: PiPaymentDTO) => {
        void reportIncompletePaymentToServer(incompletePayment, bearerTokenForIncomplete);
      }
    );
  } catch (err: any) {
    const rawMsg = String(err?.message || '').toLowerCase();
    if (rawMsg.includes('cancel')) {
      throw new PiAuthError('piErrCancelled');
    }
    throw new PiAuthError('piErrGeneric', err?.message);
  }

  if (!authResult?.accessToken) {
    throw new PiAuthError('piErrTokenMissing');
  }

  // Step 2: Exchange accessToken strictly server-side via Express API.
  let res: Response;
  try {
    res = await fetch('/api/pi/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        accessToken: authResult.accessToken,
      }),
    });
  } catch {
    throw new PiAuthError('piErrNetwork');
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isBackendMissing =
    res.status === 404 || res.status === 405 || !contentType.includes('application/json');

  // If deployed on a static-only host without Express (/api/*), fall back to single browser-side App Studio exchange
  if (isBackendMissing) {
    try {
      const staticRes = await fetch(PI_APP_STUDIO_LOGIN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accessToken: authResult.accessToken }),
      });
      const staticData = await staticRes.json().catch(() => ({}));
      const uid = staticData?.user?.uid || staticData?.uid;
      const username = staticData?.user?.username || staticData?.username;
      const sessionToken = staticData?.sessionToken || staticData?.token;

      if (!staticRes.ok || !uid || !username || !sessionToken) {
        throw new PiAuthError('piErrServerVerifyFailed');
      }

      return {
        token: sessionToken,
        authType: 'pi',
        user: { uid, username },
      };
    } catch (err) {
      if (err instanceof PiAuthError) throw err;
      throw new PiAuthError('piErrNetwork');
    }
  }

  const payload = await res.json().catch(() => ({}));
  const resolvedToken = payload?.sessionToken || payload?.token;
  if (!res.ok || !payload?.user?.uid || !payload?.user?.username || !resolvedToken) {
    if (payload?.errorCode === 'piErrNetwork') {
      throw new PiAuthError('piErrNetwork', payload?.error);
    }
    throw new PiAuthError('piErrServerVerifyFailed', payload?.error);
  }

  return {
    token: resolvedToken,
    sessionToken: resolvedToken,
    authType: 'pi',
    user: payload.user,
  };
}

export async function fetchPiSessionMe(
  bearerToken?: string | null
): Promise<{ authenticated: boolean; user?: VerifiedPiUser; backendAvailable: boolean }> {
  const headers: Record<string, string> = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  try {
    const res = await fetch('/api/pi/auth/me', {
      method: 'GET',
      headers,
      credentials: 'include',
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isJson = contentType.includes('application/json');
    if (res.status === 404 || res.status === 405 || !isJson) {
      return { authenticated: false, backendAvailable: false };
    }

    if (!res.ok) {
      return { authenticated: false, backendAvailable: true };
    }

    const data = await res.json().catch(() => ({}));
    if (data?.authenticated && data?.user?.uid && data?.user?.username) {
      return { authenticated: true, user: data.user, backendAvailable: true };
    }
    return { authenticated: false, backendAvailable: true };
  } catch {
    return { authenticated: false, backendAvailable: false };
  }
}

export async function logoutPiServerSession(bearerToken?: string | null): Promise<void> {
  const headers: Record<string, string> = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  await fetch('/api/pi/auth/logout', {
    method: 'POST',
    headers,
    credentials: 'include',
  }).catch(() => {});
}

export async function fetchPiPaymentReadiness(): Promise<{ apiKeyConfigured: boolean }> {
  try {
    const res = await fetch('/api/pi/status', { credentials: 'include' });
    if (!res.ok) return { apiKeyConfigured: false };
    const data = await res.json();
    return { apiKeyConfigured: Boolean(data?.apiKeyConfigured) };
  } catch {
    return { apiKeyConfigured: false };
  }
}

export interface DonationCallbacks {
  onApproving?: (paymentId: string) => void;
  onApproved?: (paymentId: string) => void;
  onCompleting?: (paymentId: string, txid: string) => void;
  onCompleted?: (result: { paymentId: string; txid: string; amount: number; memo: string }) => void;
  onCancelled?: (paymentId: string) => void;
  onError?: (message: string) => void;
}

export async function startPiDonationPayment(
  params: { amount: number; memo: string },
  bearerToken: string | null,
  callbacks: DonationCallbacks
): Promise<void> {
  await ensurePiSdkInitialized();

  if (!window.Pi) {
    throw new PiAuthError('piErrSdkUnavailable');
  }

  const authHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (bearerToken) {
    authHeaders.Authorization = `Bearer ${bearerToken}`;
  }

  const cleanAmount = Number(params.amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    throw new Error('Nominal donasi Pi harus lebih dari 0.');
  }

  const cleanMemo = params.memo.trim() || 'Donasi IQRO Quran Digital';

  window.Pi.createPayment(
    {
      amount: cleanAmount,
      memo: cleanMemo,
      metadata: {
        purpose: 'donation',
        app: 'iqro-quran-digital',
      },
    },
    {
      onReadyForServerApproval: async (paymentId: string) => {
        try {
          callbacks.onApproving?.(paymentId);
          const res = await fetch('/api/pi/payments/approve', {
            method: 'POST',
            headers: authHeaders,
            credentials: 'include',
            body: JSON.stringify({ paymentId }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data?.error || 'Server gagal menyetujui pembayaran Pi.');
          }
          callbacks.onApproved?.(paymentId);
        } catch (err: any) {
          callbacks.onError?.(err?.message || 'Gagal menyetujui pembayaran di server.');
        }
      },
      onReadyForServerCompletion: async (paymentId: string, txid: string) => {
        try {
          callbacks.onCompleting?.(paymentId, txid);
          const res = await fetch('/api/pi/payments/complete', {
            method: 'POST',
            headers: authHeaders,
            credentials: 'include',
            body: JSON.stringify({ paymentId, txid }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data?.error || 'Server gagal menyelesaikan pembayaran Pi.');
          }
          callbacks.onCompleted?.({
            paymentId,
            txid,
            amount: cleanAmount,
            memo: cleanMemo,
          });
        } catch (err: any) {
          callbacks.onError?.(err?.message || 'Gagal menyelesaikan pembayaran di server.');
        }
      },
      onCancel: (paymentId: string) => {
        callbacks.onCancelled?.(paymentId);
      },
      onError: (error: Error) => {
        callbacks.onError?.(error?.message || 'Terjadi kesalahan pada pembayaran Pi Network.');
      },
    }
  );
}
