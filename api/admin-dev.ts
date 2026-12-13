import type { ServerResponse } from 'node:http';
import {
  handleAdminDevLogin,
  handleAdminDevMe,
  handleAdminDevSetup,
  handleAdminDevStatus,
  handleAdminDevUserRole,
  handleAdminDevUsers,
  sendAccountJson,
  type AccountRequest,
} from './_accountCore.js';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  const url = new URL(req.url || '/api/admin-dev', 'http://localhost');
  const subPath =
    url.searchParams.get('path') ||
    url.pathname.replace(/^\/api\/admin-dev\/?/, '');

  const roleMatch = /^users\/([^/]+)\/role\/?$/.exec(subPath);
  if (roleMatch) {
    await handleAdminDevUserRole(req, res, decodeURIComponent(roleMatch[1]));
    return;
  }

  switch (subPath.replace(/\/$/, '')) {
    case 'status':
      handleAdminDevStatus(req, res);
      return;
    case 'setup':
      await handleAdminDevSetup(req, res);
      return;
    case 'login':
      await handleAdminDevLogin(req, res);
      return;
    case 'me':
      handleAdminDevMe(req, res);
      return;
    case 'users':
      handleAdminDevUsers(req, res);
      return;
    default:
      sendAccountJson(res, 404, { error: 'Admin dev route not found.' });
  }
}
