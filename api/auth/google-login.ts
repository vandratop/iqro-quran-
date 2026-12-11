import type { ServerResponse } from 'node:http';
import { handleAuthGoogleLogin, type AccountRequest } from '../_accountCore';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  await handleAuthGoogleLogin(req, res);
}
