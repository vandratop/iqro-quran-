import type { ServerResponse } from 'node:http';
import { handleAuthLogin, type AccountRequest } from '../_accountCore';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  await handleAuthLogin(req, res);
}
