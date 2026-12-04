import type { ServerResponse } from 'node:http';
import {
  callPiPlatformApi,
  getPiApiKey,
  PI_ID_REGEX,
  PI_TXID_REGEX,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
} from '../_shared';

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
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
  } catch {
    sendJson(res, 502, { error: 'Gagal memeriksa pembayaran yang tertunda.' });
  }
}
