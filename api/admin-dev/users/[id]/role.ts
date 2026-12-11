import type { ServerResponse } from 'node:http';
import { handleAdminDevUserRole, type AccountRequest } from '../../../_accountCore';

interface DynamicAccountRequest extends AccountRequest {
  query?: Record<string, string | string[] | undefined>;
}

export default async function handler(
  req: DynamicAccountRequest,
  res: ServerResponse
): Promise<void> {
  const rawId = req.query?.id;
  let targetId = Array.isArray(rawId) ? rawId[0] : rawId || '';
  if (!targetId && req.url) {
    const match = /\/api\/admin-dev\/users\/([^/?#]+)\/role/.exec(req.url);
    if (match) {
      targetId = decodeURIComponent(match[1]);
    }
  }
  await handleAdminDevUserRole(req, res, targetId);
}
