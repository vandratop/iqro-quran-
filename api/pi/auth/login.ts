import { createHmac } from 'node:crypto';

const PI_APP_STUDIO_LOGIN_URL =
  'https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login';

type Request = {
  method?: string;
  body?: unknown;
};

type Response = {
  setHeader: (name: string, value: string | string[]) => void;
  status: (code: number) => Response;
  json: (body: unknown) => void;
};

type VerifiedPiSession = {
  uid: string;
  username: string;
  iat: number;
  exp: number;
};

function createSessionToken(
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

  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );

  const signature = createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // Harus dibuat di Vercel Environment Variables dengan nilai yang stabil.
  // Jangan gunakan random secret per request atau per deployment.
  const sessionSecret = process.env.SESSION_SECRET?.trim();
  if (!sessionSecret) {
    return res.status(500).json({
      error: 'SESSION_SECRET belum dikonfigurasi pada server.',
    });
  }

  let body: any = req.body;

  // Menangani body JSON string jika platform belum mem-parsing request.
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }

  const accessToken = body?.accessToken;

  if (
    typeof accessToken !== 'string' ||
    accessToken.trim().length < 8 ||
    accessToken.length > 4096
  ) {
    return res.status(400).json({
      error: 'Token akses Pi Network tidak valid.',
    });
  }

  try {
    const verifyResponse = await fetch(PI_APP_STUDIO_LOGIN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ accessToken: accessToken.trim() }),
      signal: AbortSignal.timeout(15000),
    });

    const verifyData: any = await verifyResponse.json().catch(() => ({}));

    // Identitas hanya diambil dari hasil verifikasi server, bukan dari browser.
    const uid = verifyData?.user?.uid || verifyData?.uid;
    const username = verifyData?.user?.username || verifyData?.username;

    if (
      !verifyResponse.ok ||
      typeof uid !== 'string' ||
      !uid ||
      typeof username !== 'string' ||
      !username
    ) {
      return res.status(401).json({
        errorCode: 'piErrServerVerifyFailed',
        error: 'Verifikasi sesi Pi Network gagal. Coba login kembali.',
      });
    }

    const token = createSessionToken({ uid, username }, sessionSecret);

    res.setHeader(
      'Set-Cookie',
      `iqro_pi_session=${token}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=None; Partitioned`
    );

    return res.status(200).json({
      token,
      authType: 'pi',
      user: { uid, username },
    });
  } catch {
    // Jangan mencatat atau mengembalikan access token maupun secret ke log/client.
    return res.status(502).json({
      errorCode: 'piErrNetwork',
      error: 'Tidak dapat menghubungi layanan verifikasi Pi Network.',
    });
  }
      }
