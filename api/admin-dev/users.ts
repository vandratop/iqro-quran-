import type { ServerResponse } from 'node:http';
import { handleAdminDevUsers, type AccountRequest } from '../_accountCore';

export default function handler(req: AccountRequest, res: ServerResponse): void {
  handleAdminDevUsers(req, res);
}
