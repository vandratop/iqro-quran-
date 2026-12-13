import type { IncomingMessage, ServerResponse } from 'node:http';
import { readAccountJsonBody, type AccountRequest } from './_accountCore.js';

export interface ShimRequest {
  method?: string;
  url?: string;
  headers: IncomingMessage['headers'];
  body?: Record<string, any>;
  query: Record<string, string | string[] | undefined>;
}

export interface ShimResponse {
  headersSent: boolean;
  statusCode: number;
  setHeader: (name: string, value: string | string[]) => ShimResponse;
  status: (code: number) => ShimResponse;
  json: (data: unknown) => void;
  send: (data: unknown) => void;
  write: (chunk: string | Uint8Array) => boolean;
  end: (chunk?: string | Uint8Array) => void;
  flushHeaders?: () => void;
}

export async function createShimReqRes(
  req: AccountRequest,
  res: ServerResponse
): Promise<{ shimReq: ShimRequest; shimRes: ShimResponse; pathname: string; searchParams: URLSearchParams }> {
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const query: Record<string, string | string[] | undefined> = {};
  parsedUrl.searchParams.forEach((value, key) => {
    const existing = query[key];
    if (existing === undefined) {
      query[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      query[key] = [existing, value];
    }
  });

  const body =
    req.method && req.method !== 'GET' && req.method !== 'HEAD'
      ? await readAccountJsonBody(req)
      : undefined;

  const shimReq: ShimRequest = {
    method: req.method,
    url: req.url,
    headers: req.headers,
    body,
    query,
  };

  const shimRes: ShimResponse = {
    get headersSent() {
      return res.headersSent;
    },
    get statusCode() {
      return res.statusCode;
    },
    set statusCode(code: number) {
      res.statusCode = code;
    },
    setHeader(name: string, value: string | string[]) {
      res.setHeader(name, value);
      return shimRes;
    },
    status(code: number) {
      res.statusCode = code;
      return shimRes;
    },
    json(data: unknown) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
      }
      res.end(JSON.stringify(data));
    },
    send(data: unknown) {
      if (Buffer.isBuffer(data) || typeof data === 'string') {
        res.end(data);
      } else {
        res.end(JSON.stringify(data));
      }
    },
    write(chunk: string | Uint8Array) {
      return res.write(chunk);
    },
    end(chunk?: string | Uint8Array) {
      if (chunk !== undefined) {
        res.end(chunk);
      } else {
        res.end();
      }
    },
    flushHeaders() {
      if (typeof (res as any).flushHeaders === 'function') {
        (res as any).flushHeaders();
      }
    },
  };

  return {
    shimReq,
    shimRes,
    pathname: parsedUrl.pathname,
    searchParams: parsedUrl.searchParams,
  };
}
