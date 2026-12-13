import type { ServerResponse } from 'node:http';
import {
  callPiPlatformApi,
  extractPiSession,
  getPiApiKey,
  getSessionSecret,
  PI_APP_STUDIO_LOGIN_URL,
  PI_ID_REGEX,
  PI_PLATFORM_API_BASE,
  PI_TXID_REGEX,
  readJsonBody,
  sendJson,
  setPiSessionCookieHeader,
  signPiSessionToken,
  type ServerlessRequest,
} from './_piShared.js';

async function handlePiLogin(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  try {
    const body = await readJsonBody(req);
    const accessToken = body?.accessToken;
    if (
      !accessToken ||
      typeof accessToken !== 'string' ||
      accessToken.trim().length < 8 ||
      accessToken.length > 4096
    ) {
      sendJson(res, 400, { error: 'Token akses Pi Network tidak valid.' });
      return;
    }

    const trimmedToken = accessToken.trim();
    let verifiedUid: string | undefined;
    let verifiedUsername: string | undefined;
    let appStudioSessionToken: string | undefined;
    let lastErrorMessage = '';

    try {
      const appStudioRes = await fetch(PI_APP_STUDIO_LOGIN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: trimmedToken }),
        signal: AbortSignal.timeout(15000),
      });
      const appStudioData = await appStudioRes.json().catch(() => ({}));
      const candidateUid = appStudioData?.user?.uid || appStudioData?.uid;
      const candidateUsername = appStudioData?.user?.username || appStudioData?.username;
      if (
        appStudioRes.ok &&
        typeof candidateUid === 'string' &&
        candidateUid &&
        typeof candidateUsername === 'string' &&
        candidateUsername
      ) {
        verifiedUid = candidateUid;
        verifiedUsername = candidateUsername;
        if (typeof appStudioData?.sessionToken === 'string' && appStudioData.sessionToken) {
          appStudioSessionToken = appStudioData.sessionToken;
        }
      } else {
        lastErrorMessage = appStudioData?.error || appStudioData?.message || '';
      }
    } catch (appStudioErr: any) {
      lastErrorMessage = appStudioErr?.message || '';
    }

    if (!verifiedUid || !verifiedUsername) {
      const platformRes = await fetch(`${PI_PLATFORM_API_BASE}/me`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${trimmedToken}` },
        signal: AbortSignal.timeout(15000),
      });
      const platformData = await platformRes.json().catch(() => ({}));
      if (
        platformRes.ok &&
        typeof platformData?.uid === 'string' &&
        platformData.uid &&
        typeof platformData?.username === 'string' &&
        platformData.username
      ) {
        verifiedUid = platformData.uid;
        verifiedUsername = platformData.username;
      } else {
        lastErrorMessage =
          platformData?.error_message ||
          platformData?.error ||
          platformData?.message ||
          lastErrorMessage;
      }
    }

    if (!verifiedUid || !verifiedUsername) {
      sendJson(res, 401, {
        appStudioAttempted: true,
        errorCode: 'piErrServerVerifyFailed',
        error: lastErrorMessage || 'Verifikasi token Pi Network dengan server Pi gagal.',
      });
      return;
    }

    const secret = getSessionSecret();
    if (secret) {
      const sessionToken = signPiSessionToken(
        { uid: verifiedUid, username: verifiedUsername },
        secret
      );
      setPiSessionCookieHeader(req, res, sessionToken);
      sendJson(res, 200, {
        token: sessionToken,
        sessionToken,
        authType: 'pi',
        user: { uid: verifiedUid, username: verifiedUsername },
      });
      return;
    }

    const resolvedSessionToken = appStudioSessionToken || `pi_${verifiedUid}`;
    sendJson(res, 200, {
      token: resolvedSessionToken,
      sessionToken: resolvedSessionToken,
      authType: 'pi',
      stateless: true,
      user: { uid: verifiedUid, username: verifiedUsername },
    });
  } catch {
    sendJson(res, 502, {
      appStudioAttempted: true,
      errorCode: 'piErrNetwork',
      error: 'Gagal menghubungi layanan autentikasi Pi Network.',
    });
  }
}

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  const url = new URL(req.url || '/api/pi', 'http://localhost');
  const subPath = (
    url.searchParams.get('path') || url.pathname.replace(/^\/api\/pi\/?/, '')
  ).replace(/\/$/, '');

  if (subPath === 'status') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }
    sendJson(res, 200, { apiKeyConfigured: Boolean(getPiApiKey()) });
    return;
  }

  if (subPath === 'auth/login') {
    await handlePiLogin(req, res);
    return;
  }

  if (subPath === 'auth/logout') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }
    setPiSessionCookieHeader(req, res, '', 0);
    sendJson(res, 200, { success: true });
    return;
  }

  if (subPath === 'auth/me') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }
    const secret = getSessionSecret();
    if (!secret) {
      sendJson(res, 200, { authenticated: false, stateless: true });
      return;
    }
    const session = extractPiSession(req, secret);
    if (!session) {
      sendJson(res, 401, {
        authenticated: false,
        error: 'Sesi Pi Network tidak ditemukan atau sudah kedaluwarsa.',
      });
      return;
    }
    sendJson(res, 200, {
      authenticated: true,
      user: { uid: session.uid, username: session.username },
    });
    return;
  }

  if (subPath === 'payments/approve' || subPath === 'payments/complete') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }
    const secret = getSessionSecret();
    if (!secret) {
      sendJson(res, 503, { error: 'SESSION_SECRET belum dikonfigurasi di server.' });
      return;
    }
    const session = extractPiSession(req, secret);
    if (!session) {
      sendJson(res, 401, { error: 'Silakan login dengan akun Pi Network terlebih dahulu.' });
      return;
    }
    const body = await readJsonBody(req);
    const { paymentId, txid } = body || {};
    if (typeof paymentId !== 'string' || !PI_ID_REGEX.test(paymentId)) {
      sendJson(res, 400, { error: 'paymentId tidak valid.' });
      return;
    }
    if (subPath === 'payments/complete' && (typeof txid !== 'string' || !PI_TXID_REGEX.test(txid))) {
      sendJson(res, 400, { error: 'txid transaksi tidak valid.' });
      return;
    }
    if (!getPiApiKey()) {
      sendJson(res, 503, { error: 'PI_NETWORK_API_KEY belum dikonfigurasi di server.' });
      return;
    }

    try {
      const paymentLookup = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}`,
        'GET'
      );
      if (!paymentLookup.ok) {
        sendJson(res, paymentLookup.status, {
          error:
            paymentLookup.data?.error_message || 'Pembayaran tidak ditemukan di server Pi Network.',
        });
        return;
      }
      const payment = paymentLookup.data;
      if (payment?.user_uid !== session.uid) {
        sendJson(res, 403, { error: 'Pembayaran bukan milik akun Pi yang sedang login.' });
        return;
      }

      if (subPath === 'payments/approve') {
        if (payment?.direction !== 'user_to_app' || !(Number(payment?.amount) > 0)) {
          sendJson(res, 400, { error: 'Detail pembayaran tidak valid.' });
          return;
        }
        const approveResult = await callPiPlatformApi(
          `/payments/${encodeURIComponent(paymentId)}/approve`,
          'POST'
        );
        if (!approveResult.ok) {
          sendJson(res, approveResult.status, {
            error:
              approveResult.data?.error_message || 'Pi Platform menolak persetujuan pembayaran.',
          });
          return;
        }
        sendJson(res, 200, { approved: true, paymentId, payment: approveResult.data });
        return;
      }

      const completeResult = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}/complete`,
        'POST',
        { txid }
      );
      if (!completeResult.ok) {
        sendJson(res, completeResult.status, {
          error:
            completeResult.data?.error_message || 'Pi Platform gagal menyelesaikan pembayaran.',
        });
        return;
      }
      sendJson(res, 200, { completed: true, paymentId, txid, payment: completeResult.data });
      return;
    } catch (error: any) {
      sendJson(res, 502, {
        error: error?.message || 'Gagal memproses pembayaran Pi Network.',
      });
      return;
    }
  }

  if (subPath === 'payments/incomplete') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }
    const body = await readJsonBody(req);
    const paymentId = body?.paymentId;
    if (typeof paymentId !== 'string' || !PI_ID_REGEX.test(paymentId)) {
      sendJson(res, 400, { error: 'paymentId tidak valid.' });
      return;
    }
    if (!getPiApiKey()) {
      sendJson(res, 200, { skipped: true, reason: 'PI_NETWORK_API_KEY not configured' });
      return;
    }
    try {
      const lookup = await callPiPlatformApi(`/payments/${encodeURIComponent(paymentId)}`, 'GET');
      if (!lookup.ok) {
        sendJson(res, lookup.status, { error: 'Pembayaran tidak ditemukan.' });
        return;
      }
      const payment = lookup.data;
      const authoritativeTxid = payment?.transaction?.txid;
      if (
        payment?.direction === 'user_to_app' &&
        !payment?.status?.developer_completed &&
        !payment?.status?.cancelled &&
        typeof authoritativeTxid === 'string' &&
        PI_TXID_REGEX.test(authoritativeTxid)
      ) {
        const completed = await callPiPlatformApi(
          `/payments/${encodeURIComponent(paymentId)}/complete`,
          'POST',
          { txid: authoritativeTxid }
        );
        sendJson(res, 200, {
          handled: completed.ok,
          action: 'completed',
          payment: completed.data,
        });
        return;
      }
      sendJson(res, 200, { handled: true, action: 'checked' });
      return;
    } catch {
      sendJson(res, 502, { error: 'Gagal memeriksa pembayaran yang tertunda.' });
      return;
    }
  }

  sendJson(res, 404, { error: 'Pi Network route not found.' });
}
