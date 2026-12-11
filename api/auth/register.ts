import type { ServerResponse } from 'node:http';
import { handleAuthRegister, type AccountRequest } from '../_accountCore';

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  await handleAuthRegister(req, res);
}
