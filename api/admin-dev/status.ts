import type { ServerResponse } from 'node:http';
import { handleAdminDevStatus, type AccountRequest } from '../_accountCore';

export default function handler(req: AccountRequest, res: ServerResponse): void {
  handleAdminDevStatus(req, res);
}
