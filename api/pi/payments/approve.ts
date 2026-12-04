import type { ServerResponse } from 'node:http';
import {
  callPiPlatformApi,
  extractPiSession,
  getPiApiKey,
  getSessionSecret,
  PI_ID_REGEX,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
} from '../_shared';

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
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
  const paymentId = body?.paymentId;
  if (typeof paymentId !== 'string' || !PI_ID_REGEX.test(paymentId)) {
    sendJson(res, 400, { error: 'paymentId tidak valid.' });
    return;
  }

  if (!getPiApiKey()) {
    sendJson(res, 503, {
      error: 'PI_NETWORK_API_KEY belum dikonfigurasi di server.',
    });
    return;
  }

  try {
    const paymentLookup = await callPiPlatformApi(
      `/payments/${encodeURIComponent(paymentId)}`,
      'GET'
    );
    if (!paymentLookup.ok) {
      sendJson(res, paymentLookup.status, {
        error: paymentLookup.data?.error_message || 'Pembayaran tidak ditemukan di server Pi Network.',
      });
      return;
    }

    const payment = paymentLookup.data;
    if (payment?.user_uid !== session.uid) {
      sendJson(res, 403, { error: 'Pembayaran bukan milik akun Pi yang sedang login.' });
      return;
    }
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
        error: approveResult.data?.error_message || 'Pi Platform menolak persetujuan pembayaran.',
      });
      return;
    }

    sendJson(res, 200, {
      approved: true,
      paymentId,
      payment: approveResult.data,
    });
  } catch (error: any) {
    sendJson(res, 502, {
      error: error?.message || 'Gagal menyetujui pembayaran Pi Network.',
    });
  }
}
