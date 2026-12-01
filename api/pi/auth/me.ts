import type { ServerResponse } from 'node:http';
import {
  extractPiSession,
  getSessionSecret,
  sendJson,
  type ServerlessRequest,
} from '../_shared';

export default function handler(req: ServerlessRequest, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const secret = getSessionSecret();
  if (!secret) {
    sendJson(res, 200, {
      authenticated: false,
      stateless: true,
    });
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
    user: {
      uid: session.uid,
      username: session.username,
    },
  });
}
