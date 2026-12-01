import type { ServerResponse } from 'node:http';
import {
  getSessionSecret,
  PI_APP_STUDIO_LOGIN_URL,
  readJsonBody,
  sendJson,
  setPiSessionCookieHeader,
  signPiSessionToken,
  type ServerlessRequest,
} from '../_shared';

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const accessToken = body?.accessToken;
    if (
      !accessToken ||
      typeof accessToken !== 'string' ||
      accessToken.trim().length < 8 ||
      accessToken.length > 4096
    ) {
      sendJson(res, 400, { error: 'Token akses Pi Network tidak valid.' });
      return;
    }

    const appStudioRes = await fetch(PI_APP_STUDIO_LOGIN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ accessToken: accessToken.trim() }),
      signal: AbortSignal.timeout(15000),
    });

    const appStudioData = await appStudioRes.json().catch(() => ({}));
    const verifiedUid = appStudioData?.user?.uid || appStudioData?.uid;
    const verifiedUsername = appStudioData?.user?.username || appStudioData?.username;

    if (
      !appStudioRes.ok ||
      typeof verifiedUid !== 'string' ||
      !verifiedUid ||
      typeof verifiedUsername !== 'string' ||
      !verifiedUsername
    ) {
      sendJson(res, 401, {
        appStudioAttempted: true,
        errorCode: 'piErrServerVerifyFailed',
        error:
          appStudioData?.error ||
          appStudioData?.message ||
          'Verifikasi token Pi Network dengan App Studio gagal.',
      });
      return;
    }

    const secret = getSessionSecret();
    if (secret) {
      const sessionToken = signPiSessionToken(
        { uid: verifiedUid, username: verifiedUsername },
        secret
      );
      setPiSessionCookieHeader(req, res, sessionToken);
      sendJson(res, 200, {
        token: sessionToken,
        sessionToken,
        authType: 'pi',
        user: {
          uid: verifiedUid,
          username: verifiedUsername,
        },
      });
      return;
    }

    // Stateless mode when SESSION_SECRET is not configured on serverless deployment:
    // App Studio already verified the accessToken and issued a sessionToken.
    const appStudioSessionToken =
      typeof appStudioData?.sessionToken === 'string' && appStudioData.sessionToken
        ? appStudioData.sessionToken
        : `pi_${verifiedUid}`;

    sendJson(res, 200, {
      token: appStudioSessionToken,
      sessionToken: appStudioSessionToken,
      authType: 'pi',
      stateless: true,
      user: {
        uid: verifiedUid,
        username: verifiedUsername,
      },
    });
  } catch {
    sendJson(res, 502, {
      appStudioAttempted: true,
      errorCode: 'piErrNetwork',
      error: 'Gagal menghubungi layanan autentikasi Pi Network.',
    });
  }
}
