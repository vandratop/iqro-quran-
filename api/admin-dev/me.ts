import type { ServerResponse } from 'node:http';
import { handleAdminDevMe, type AccountRequest } from '../_accountCore';

export default function handler(req: AccountRequest, res: ServerResponse): void {
  handleAdminDevMe(req, res);
}
