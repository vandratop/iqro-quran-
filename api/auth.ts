import type { ServerResponse } from 'node:http';
import {
  handleAuthGoogleLogin,
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthRegister,
  handleAuthResetPassword,
  sendAccountJson,
  type AccountRequest,
} from './_accountCore.js';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  try {
    const url = new URL(req.url || '/api/auth', 'http://localhost');
    const action =
      url.searchParams.get('action') ||
      url.pathname.replace(/^\/api\/auth\/?/, '').split('/')[0] ||
      '';

    switch (action) {
      case 'register':
        await handleAuthRegister(req, res);
        return;
      case 'login':
        await handleAuthLogin(req, res);
        return;
      case 'reset-password':
        await handleAuthResetPassword(req, res);
        return;
      case 'google-login':
        await handleAuthGoogleLogin(req, res);
        return;
      case 'logout':
        handleAuthLogout(req, res);
        return;
      case 'me':
        await handleAuthMe(req, res);
        return;
      default:
        sendAccountJson(res, 404, { error: 'Auth route not found.' });
    }
  } catch (err) {
    console.error('[api/auth] Unhandled error:', err);
    if (!res.headersSent && !res.writableEnded) {
      sendAccountJson(res, 500, {
        code: 'INTERNAL_ERROR',
        error: err instanceof Error ? err.message : 'Authentication service error.',
      });
    }
  }
}
