import type { ServerResponse } from 'node:http';
import { handleAuthMe, type AccountRequest } from '../_accountCore';

export default function handler(req: AccountRequest, res: ServerResponse): void {
  handleAuthMe(req, res);
}
