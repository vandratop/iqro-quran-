import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const PI_APP_STUDIO_LOGIN_URL =
  'https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login';
export const PI_PLATFORM_API_BASE = 'https://api.minepi.com/v2';
export const PI_SESSION_COOKIE_NAME = 'iqro_pi_session';
export const PI_ID_REGEX = /^[a-zA-Z0-9_-]{4,128}$/;
export const PI_TXID_REGEX = /^[a-zA-Z0-9_-]{8,256}$/;

export interface ServerlessRequest extends IncomingMessage {
  body?: unknown;
}

export interface VerifiedPiSession {
  uid: string;
  username: string;
  iat: number;
  exp: number;
}

export function getSessionSecret(): string | undefined {
  const val = process.env.SESSION_SECRET?.trim();
  return val || undefined;
}

export function getPiApiKey(): string | undefined {
  const key = process.env.PI_NETWORK_API_KEY?.trim();
  return key || undefined;
}

export async function callPiPlatformApi(
  endpointPath: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>
): Promise<{ ok: boolean; status: number; data: any }> {
  const apiKey = getPiApiKey();
  if (!apiKey) {
    throw new Error('PI_NETWORK_API_KEY belum dikonfigurasi di server.');
  }

  const res = await fetch(`${PI_PLATFORM_API_BASE}${endpointPath}`, {
    method,
    headers: {
      Authorization: `Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export function sendJson(
  res: ServerResponse,
  statusCode: number,
  data: Record<string, unknown>
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export async function readJsonBody(req: ServerlessRequest): Promise<Record<string, any>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, any>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function signPiSessionToken(
  user: { uid: string; username: string },
  secret: string
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: VerifiedPiSession = {
    uid: user.uid,
    username: user.username,
    iat: now,
    exp: now + 60 * 60 * 24,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyPiSessionToken(
  token: string | undefined,
  secret: string
): VerifiedPiSession | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as VerifiedPiSession;
    const now = Math.floor(Date.now() / 1000);
    if (
      !parsed?.uid ||
      !parsed?.username ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < now
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (name) {
      try {
        cookies[name] = decodeURIComponent(val);
      } catch {
        cookies[name] = val;
      }
    }
  }
  return cookies;
}

export function extractPiSession(req: IncomingMessage, secret: string): VerifiedPiSession | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice('Bearer '.length).trim();
    const verified = verifyPiSessionToken(bearerToken, secret);
    if (verified) return verified;
  }
  const cookies = parseCookies(req.headers.cookie);
  return verifyPiSessionToken(cookies[PI_SESSION_COOKIE_NAME], secret);
}

export function setPiSessionCookieHeader(
  req: IncomingMessage,
  res: ServerResponse,
  token: string,
  maxAgeSeconds = 60 * 60 * 24
): void {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const isHttps = proto.split(',')[0].trim() === 'https' || Boolean((req.socket as any)?.encrypted);
  const parts = [
    `${PI_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}
