import type { ServerResponse } from 'node:http';
import { handleAdminDevLogin, type AccountRequest } from '../_accountCore';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  await handleAdminDevLogin(req, res);
}
