import type { ServerResponse } from 'node:http';
import { sendJson, type ServerlessRequest } from './_shared';

export default function handler(req: ServerlessRequest, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  sendJson(res, 200, {
    apiKeyConfigured: Boolean(process.env.PI_NETWORK_API_KEY?.trim()),
  });
}
