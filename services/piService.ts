import type { PiAuthResult, PiPaymentDTO } from '../types/pi';

export interface VerifiedPiUser {
  uid: string;
  username: string;
}

export interface PiLoginResponse {
  token: string;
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

let sdkInitPromise: Promise<void> | null = null;

export function isPiSdkAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.Pi);
}

export async function ensurePiSdkInitialized(): Promise<void> {
  if (typeof window === 'undefined' || !window.Pi) {
    throw new Error(
      'Pi SDK belum tersedia. Pastikan aplikasi dibuka di Pi Browser atau Pi Sandbox dan script Pi SDK termuat.'
    );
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
    throw new Error('Pi SDK tidak tersedia.');
  }

  // Step 1: Sign the user in in the browser, requesting username + payments scopes.
  // Keep ONLY accessToken; ignore browser-supplied uid and username.
  const authResult: PiAuthResult = await window.Pi.authenticate(
    ['username', 'payments'],
    (incompletePayment: PiPaymentDTO) => {
      void reportIncompletePaymentToServer(incompletePayment, bearerTokenForIncomplete);
    }
  );

  if (!authResult?.accessToken) {
    throw new Error('Token akses Pi Network tidak diterima dari Pi SDK.');
  }

  // Step 2: Exchange accessToken strictly server-side with App Studio via Express API.
  const res = await fetch('/api/pi/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      accessToken: authResult.accessToken,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.user?.uid || !payload?.user?.username || !payload?.token) {
    throw new Error(payload?.error || 'Gagal memverifikasi sesi Pi Network di server.');
  }

  return payload as PiLoginResponse;
}

export async function fetchPiSessionMe(
  bearerToken?: string | null
): Promise<{ authenticated: boolean; user?: VerifiedPiUser }> {
  const headers: Record<string, string> = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const res = await fetch('/api/pi/auth/me', {
    method: 'GET',
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    return { authenticated: false };
  }

  const data = await res.json().catch(() => ({}));
  if (data?.authenticated && data?.user?.uid && data?.user?.username) {
    return { authenticated: true, user: data.user };
  }
  return { authenticated: false };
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
    throw new Error('Pi SDK tidak tersedia.');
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
