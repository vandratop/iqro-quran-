import type { ServerResponse } from 'node:http';
import {
  handleAdminDevBackup,
  handleAdminDevDeleteUser,
  handleAdminDevGuruNgajiRecords,
  handleAdminDevLogin,
  handleAdminDevMe,
  handleAdminDevRelationships,
  handleAdminDevSetup,
  handleAdminDevStatus,
  handleAdminDevUpdateUser,
  handleAdminDevUserRole,
  handleAdminDevUsers,
  sendAccountJson,
  type AccountRequest,
} from './_accountCore.js';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  try {
    const url = new URL(req.url || '/api/admin-dev', 'http://localhost');
    const subPath =
      url.searchParams.get('path') ||
      url.pathname.replace(/^\/api\/admin-dev\/?/, '');
    const cleanSub = subPath.replace(/\/$/, '');

    const roleMatch = /^users\/([^/]+)\/role$/.exec(cleanSub);
    if (roleMatch) {
      await handleAdminDevUserRole(req, res, decodeURIComponent(roleMatch[1]));
      return;
    }

    const userMatch = /^users\/([^/]+)$/.exec(cleanSub);
    if (userMatch) {
      const id = decodeURIComponent(userMatch[1]);
      if (req.method === 'PATCH') {
        await handleAdminDevUpdateUser(req, res, id);
        return;
      }
      if (req.method === 'DELETE') {
        await handleAdminDevDeleteUser(req, res, id);
        return;
      }
    }

    const relMatch = /^relationships\/([^/]+)$/.exec(cleanSub);
    if (relMatch) {
      await handleAdminDevRelationships(req, res, decodeURIComponent(relMatch[1]));
      return;
    }

    switch (cleanSub) {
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
        await handleAdminDevUsers(req, res);
        return;
      case 'relationships':
        await handleAdminDevRelationships(req, res);
        return;
      case 'guru-ngaji':
        await handleAdminDevGuruNgajiRecords(req, res);
        return;
      case 'backup':
        await handleAdminDevBackup(req, res);
        return;
      default:
        sendAccountJson(res, 404, { error: 'Admin dev route not found.' });
    }
  } catch (err) {
    console.error('[api/admin-dev] Unhandled error:', err);
    if (!res.headersSent && !res.writableEnded) {
      sendAccountJson(res, 500, {
        code: 'INTERNAL_ERROR',
        error: err instanceof Error ? err.message : 'Administrator service error.',
      });
    }
  }
}
