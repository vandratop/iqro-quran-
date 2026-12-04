import type { PiAuthResult, PiPaymentDTO } from '../types/pi';
import type { TranslationKeys } from '../contexts/LanguageContext';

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
let paymentsScopeGranted = false;

export function isPiSdkAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.Pi);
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
    // Request both 'username' and 'payments' scopes per Pi SDK Authentication & Payment Flow docs
    // Keep ONLY accessToken; ignore browser-supplied uid and username.
    authResult = await window.Pi.authenticate(
      ['username', 'payments'],
      (incompletePayment: PiPaymentDTO) => {
        void reportIncompletePaymentToServer(incompletePayment, bearerTokenForIncomplete);
      }
    );
    paymentsScopeGranted = true;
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

  // Step 2: Exchange accessToken strictly once per sign-in (server-side via Express/serverless, or static fallback if backend route is absent or unconfigured before App Studio exchange).
  let res: Response;
  let backendUnreachable = false;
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
    backendUnreachable = true;
    res = new Response(null, { status: 0 });
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await res.json().catch(() => ({})) : {};

  // Only fall back to direct App Studio exchange when the backend did NOT attempt an App Studio call
  // (e.g. static hosting 404/405/HTML or unconfigured serverless route throwing 500/503 before calling App Studio).
  const isBackendMissingOrUnconfigured =
    backendUnreachable ||
    res.status === 404 ||
    res.status === 405 ||
    !isJson ||
    ((res.status === 500 || res.status === 503) && !payload?.appStudioAttempted);

  if (isBackendMissingOrUnconfigured) {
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
      const sessionToken =
        staticData?.sessionToken || staticData?.token || (staticRes.ok && uid ? `pi_${uid}` : '');

      if (!staticRes.ok || !uid || !username) {
        throw new PiAuthError(
          'piErrServerVerifyFailed',
          staticData?.error || staticData?.message
        );
      }

      return {
        token: sessionToken,
        sessionToken,
        authType: 'pi',
        user: { uid, username },
      };
    } catch (err) {
      if (err instanceof PiAuthError) throw err;
      throw new PiAuthError('piErrNetwork');
    }
  }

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
    if (res.status === 404 || res.status === 405 || res.status >= 500 || !isJson) {
      return { authenticated: false, backendAvailable: false };
    }

    const data = await res.json().catch(() => ({}));
    if (data?.stateless) {
      return { authenticated: false, backendAvailable: false };
    }

    if (!res.ok) {
      return { authenticated: false, backendAvailable: true };
    }

    if (data?.authenticated && data?.user?.uid && data?.user?.username) {
      return { authenticated: true, user: data.user, backendAvailable: true };
    }
    return { authenticated: false, backendAvailable: true };
  } catch {
    return { authenticated: false, backendAvailable: false };
  }
}

export async function logoutPiServerSession(bearerToken?: string | null): Promise<void> {
  paymentsScopeGranted = false;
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

  if (!paymentsScopeGranted) {
    await window.Pi.authenticate(
      ['username', 'payments'],
      (incompletePayment: PiPaymentDTO) => {
        void reportIncompletePaymentToServer(incompletePayment, bearerToken);
      }
    );
    paymentsScopeGranted = true;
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
