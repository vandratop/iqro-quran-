import type { ServerResponse } from 'node:http';
import { sendJson, setPiSessionCookieHeader, type ServerlessRequest } from '../_shared';

export default function handler(req: ServerlessRequest, res: ServerResponse): void {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  setPiSessionCookieHeader(req, res, '', 0);
  sendJson(res, 200, { success: true });
}
