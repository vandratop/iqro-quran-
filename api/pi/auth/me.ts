import { createHmac, timingSafeEqual } from 'node:crypto';

type Request = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
};

type Response = {
  setHeader: (name: string, value: string | string[]) => void;
  status: (code: number) => Response;
  json: (body: unknown) => void;
};

type PiSession = {
  uid: string;
  username: string;
  iat?: number;
  exp: number;
};

const COOKIE_NAME = 'iqro_pi_session';

function readCookie(cookieHeader?: string | string[]): string | null {
  const header = Array.isArray(cookieHeader) ? cookieHeader[0] : cookieHeader;
  if (!header) return null;

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;

    const name = part.slice(0, separator).trim();
    if (name !== COOKIE_NAME) continue;

    const value = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  return null;
}

function readBearerToken(
  authorization?: string | string[]
): string | null {
  const value = Array.isArray(authorization) ? authorization[0] : authorization;
  if (!value?.startsWith('Bearer ')) return null;

  return value.slice('Bearer '.length).trim() || null;
}

function verifySessionToken(
  token: string | null,
  secret: string
): PiSession | null {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSignature] = parts;
  if (!encodedPayload || !providedSignature) return null;

  const expectedSignature = createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuffer = Buffer.from(providedSignature, 'utf8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as PiSession;

    const now = Math.floor(Date.now() / 1000);

    if (
      typeof payload?.uid !== 'string' ||
      !payload.uid ||
      typeof payload?.username !== 'string' ||
      !payload.username ||
      typeof payload?.exp !== 'number' ||
      payload.exp <= now
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export default function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) {
    return res.status(500).json({
      authenticated: false,
      error: 'SESSION_SECRET belum dikonfigurasi pada server.',
    });
  }

  // Frontend mengirim Bearer token; cookie menjadi fallback.
  const token =
    readBearerToken(req.headers.authorization) ??
    readCookie(req.headers.cookie);

  const session = verifySessionToken(token, secret);

  if (!session) {
    return res.status(401).json({
      authenticated: false,
      error: 'Sesi Pi Network tidak ditemukan atau sudah kedaluwarsa.',
    });
  }

  return res.status(200).json({
    authenticated: true,
    user: {
      uid: session.uid,
      username: session.username,
    },
  });
}
