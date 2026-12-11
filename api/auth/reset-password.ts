import type { ServerResponse } from 'node:http';
import { handleAuthResetPassword, type AccountRequest } from '../_accountCore';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  await handleAuthResetPassword(req, res);
}
