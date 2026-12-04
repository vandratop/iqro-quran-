import type { ServerResponse } from 'node:http';
import {
  getSessionSecret,
  PI_APP_STUDIO_LOGIN_URL,
  PI_PLATFORM_API_BASE,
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

    const trimmedToken = accessToken.trim();
    let verifiedUid: string | undefined;
    let verifiedUsername: string | undefined;
    let appStudioSessionToken: string | undefined;
    let lastErrorMessage = '';

    try {
      const appStudioRes = await fetch(PI_APP_STUDIO_LOGIN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accessToken: trimmedToken }),
        signal: AbortSignal.timeout(15000),
      });

      const appStudioData = await appStudioRes.json().catch(() => ({}));
      const candidateUid = appStudioData?.user?.uid || appStudioData?.uid;
      const candidateUsername = appStudioData?.user?.username || appStudioData?.username;

      if (
        appStudioRes.ok &&
        typeof candidateUid === 'string' &&
        candidateUid &&
        typeof candidateUsername === 'string' &&
        candidateUsername
      ) {
        verifiedUid = candidateUid;
        verifiedUsername = candidateUsername;
        if (typeof appStudioData?.sessionToken === 'string' && appStudioData.sessionToken) {
          appStudioSessionToken = appStudioData.sessionToken;
        }
      } else {
        lastErrorMessage = appStudioData?.error || appStudioData?.message || '';
      }
    } catch (appStudioErr: any) {
      lastErrorMessage = appStudioErr?.message || '';
    }

    // Fallback per Pi Platform APIs docs (GET /v2/me with Bearer accessToken)
    if (!verifiedUid || !verifiedUsername) {
      const platformRes = await fetch(`${PI_PLATFORM_API_BASE}/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${trimmedToken}`,
        },
        signal: AbortSignal.timeout(15000),
      });
      const platformData = await platformRes.json().catch(() => ({}));
      if (
        platformRes.ok &&
        typeof platformData?.uid === 'string' &&
        platformData.uid &&
        typeof platformData?.username === 'string' &&
        platformData.username
      ) {
        verifiedUid = platformData.uid;
        verifiedUsername = platformData.username;
      } else {
        lastErrorMessage =
          platformData?.error_message ||
          platformData?.error ||
          platformData?.message ||
          lastErrorMessage;
      }
    }

    if (!verifiedUid || !verifiedUsername) {
      sendJson(res, 401, {
        appStudioAttempted: true,
        errorCode: 'piErrServerVerifyFailed',
        error:
          lastErrorMessage || 'Verifikasi token Pi Network dengan server Pi gagal.',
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

    const resolvedSessionToken = appStudioSessionToken || `pi_${verifiedUid}`;
    sendJson(res, 200, {
      token: resolvedSessionToken,
      sessionToken: resolvedSessionToken,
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
