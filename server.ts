import express from "express";
import http from "http";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import * as nodeModule from "node:module";

dotenv.config();

let tsExtensionHookRegistered = false;
function ensureTsExtensionHook(): void {
  if (tsExtensionHookRegistered) return;
  tsExtensionHookRegistered = true;

  const mod = nodeModule as unknown as {
    registerHooks?: (hooks: {
      resolve: (
        specifier: string,
        context: { parentURL?: string },
        nextResolve: (spec: string, ctx?: unknown) => unknown
      ) => unknown;
    }) => void;
    register?: (specifier: string, parentURL?: string | URL) => void;
  };

  if (typeof mod.registerHooks === "function") {
    mod.registerHooks({
      resolve(specifier, context, nextResolve) {
        if (
          (specifier.startsWith("./") || specifier.startsWith("../")) &&
          specifier.endsWith(".js") &&
          context.parentURL?.startsWith("file:")
        ) {
          const tsUrl = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
          const jsUrl = new URL(specifier, context.parentURL);
          if (!fs.existsSync(jsUrl) && fs.existsSync(tsUrl)) {
            return { url: tsUrl.href, shortCircuit: true };
          }
        }
        return nextResolve(specifier, context);
      },
    });
  } else if (typeof mod.register === "function") {
    const hookSource = `
      import fs from "node:fs";
      export async function resolve(specifier, context, nextResolve) {
        if (
          (specifier.startsWith("./") || specifier.startsWith("../")) &&
          specifier.endsWith(".js") &&
          context.parentURL && context.parentURL.startsWith("file:")
        ) {
          const tsUrl = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
          const jsUrl = new URL(specifier, context.parentURL);
          if (!fs.existsSync(jsUrl) && fs.existsSync(tsUrl)) {
            return { url: tsUrl.href, shortCircuit: true };
          }
        }
        return nextResolve(specifier, context);
      }
    `;
    mod.register(
      `data:text/javascript;base64,${Buffer.from(hookSource, "utf8").toString("base64")}`,
      import.meta.url
    );
  }
}

const PI_APP_STUDIO_LOGIN_URL =
  "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
const PI_PLATFORM_API_BASE = "https://api.minepi.com/v2";
const PI_SESSION_COOKIE_NAME = "iqro_pi_session";
const PI_ID_REGEX = /^[a-zA-Z0-9_-]{4,128}$/;
const PI_TXID_REGEX = /^[a-zA-Z0-9_-]{8,256}$/;

let SESSION_SECRET = "";

interface VerifiedPiSession {
  uid: string;
  username: string;
  iat: number;
  exp: number;
}

function signPiSessionToken(user: { uid: string; username: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: VerifiedPiSession = {
    uid: user.uid,
    username: user.username,
    iat: now,
    exp: now + 60 * 60 * 24, // 24 hours
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

function verifyPiSessionToken(token: string | undefined): VerifiedPiSession | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encodedPayload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as VerifiedPiSession;
    const now = Math.floor(Date.now() / 1000);
    if (
      !parsed?.uid ||
      !parsed?.username ||
      typeof parsed.exp !== "number" ||
      parsed.exp < now
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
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

function extractPiSession(req: express.Request): VerifiedPiSession | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice("Bearer ".length).trim();
    const verified = verifyPiSessionToken(bearerToken);
    if (verified) return verified;
  }

  const cookies = parseCookies(req.headers.cookie);
  return verifyPiSessionToken(cookies[PI_SESSION_COOKIE_NAME]);
}

function isHttpsRequest(req: express.Request): boolean {
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  return req.secure || forwardedProto.split(",")[0].trim() === "https";
}

function setPiSessionCookie(
  req: express.Request,
  res: express.Response,
  token: string
): void {
  const isHttps = isHttpsRequest(req);
  res.cookie(PI_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
    ...(isHttps ? { partitioned: true } : {}),
  } as express.CookieOptions);
}

function clearPiSessionCookie(req: express.Request, res: express.Response): void {
  const isHttps = isHttpsRequest(req);
  res.clearCookie(PI_SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
    ...(isHttps ? { partitioned: true } : {}),
  } as express.CookieOptions);
}

function getPiApiKey(): string | undefined {
  const key = process.env.PI_NETWORK_API_KEY?.trim();
  return key || undefined;
}

async function callPiPlatformApi(
  endpointPath: string,
  method: "GET" | "POST",
  body?: Record<string, unknown>
): Promise<{ ok: boolean; status: number; data: any }> {
  const apiKey = getPiApiKey();
  if (!apiKey) {
    throw new Error(
      "PI_NETWORK_API_KEY belum dikonfigurasi di server (Settings > Secrets)."
    );
  }

  const res = await fetch(`${PI_PLATFORM_API_BASE}${endpointPath}`, {
    method,
    headers: {
      Authorization: `Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

// Gemini helpers & quota-aware fallback handlers live in ./server/geminiFeatures.js

async function startServer() {
  ensureTsExtensionHook();
  const [{ registerAccountAndAdminRoutes }, { getSharedSessionSecret }, geminiFeatures] =
    await Promise.all([
      import("./server/accountAuth.js"),
      import("./api/_accountCore.js"),
      import("./server/geminiFeatures.js"),
    ]);

  const {
    getEnvGeminiKey,
    handleAnalyzeRecitationRequest,
    handleChatRequest,
    handleDecisionsRequest,
    handleEmbedSearchRequest,
    handleSpeechRequest,
    handleTranscribeRequest,
    handleTranslateRequest,
    isCurrentGeminiKeyRejected,
    markGeminiKeyRejectedIfApplicable,
    setupLiveAudioWebSockets,
  } = geminiFeatures;

  SESSION_SECRET = getSharedSessionSecret();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set("trust proxy", 1);

  const ALLOWED_APP_ORIGINS = [
    "https://ais-dev-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app",
    "https://ais-pre-ta2o5ktyg7fohr4re762dm-121152400361.asia-east1.run.app",
    "https://iqroalquran.vercel.app",
  ];
  const ALLOWED_APP_ORIGINS_STR = ALLOWED_APP_ORIGINS.join(" ");

  // Pi Network Sandbox / PiNet & AI Studio iframe + CSP + Google Workspace rules
  app.use((req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (requestOrigin && ALLOWED_APP_ORIGINS.includes(requestOrigin)) {
      res.setHeader("Access-Control-Allow-Origin", requestOrigin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Vary", "Origin");
      if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
      }
    }

    res.removeHeader("X-Frame-Options");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader(
      "Content-Security-Policy",
      [
        `frame-ancestors 'self' https://*.pinet.com https://*.minepi.com https://aistudio.google.com https://*.google.com https://*.googleusercontent.com ${ALLOWED_APP_ORIGINS_STR}`,
        `connect-src 'self' ws: wss: https://socialchain.app https://sdk.minepi.com https://*.minepi.com https://*.pinet.com https://*.googleapis.com https://googleapis.com https://apis.google.com https://accounts.google.com https://www.google.com https://*.gstatic.com https://*.firebaseapp.com https://*.firebaseio.com https://*.firebase.com https://*.firebasestorage.app https://firebasestorage.googleapis.com ${ALLOWED_APP_ORIGINS_STR} https://api.alquran.cloud https://cdn.islamic.network https://everyayah.com https://www.mp3quran.net https://mp3quran.net https://*.mp3quran.net https://win.holol.com https://esm.sh https://raw.githubusercontent.com https://github.com https://cdn.tailwindcss.com https://fonts.googleapis.com https://fonts.gstatic.com`,
      ].join("; ")
    );
    if (
      req.path === "/sw.js" ||
      req.path === "/" ||
      req.path === "/index.html" ||
      req.path === "/page.html" ||
      req.path === "/privacy.html" ||
      req.path === "/terms.html"
    ) {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    }
    next();
  });

  app.use(express.json({ limit: "25mb" }));

  // Health & Admin API routes
  app.get("/api/health", (req, res) => {
    const geminiConfigured = Boolean(getEnvGeminiKey());
    res.json({
      status: "ok",
      geminiConfigured,
      geminiAvailable: geminiConfigured && !isCurrentGeminiKeyRejected(),
      piPaymentsConfigured: Boolean(getPiApiKey()),
    });
  });

  const COUNTRY_TO_SPEECH_LOCALE: Record<string, string> = {
    ID: "id-ID",
    MY: "ms-MY",
    SG: "en-SG",
    BN: "ms-BN",
    SA: "ar-SA",
    AE: "ar-AE",
    EG: "ar-EG",
    QA: "ar-QA",
    KW: "ar-KW",
    BH: "ar-BH",
    OM: "ar-OM",
    JO: "ar-JO",
    LB: "ar-LB",
    IQ: "ar-IQ",
    MA: "ar-MA",
    DZ: "ar-DZ",
    TN: "ar-TN",
    US: "en-US",
    GB: "en-GB",
    AU: "en-AU",
    CA: "en-CA",
    NZ: "en-NZ",
    IE: "en-IE",
    NL: "nl-NL",
    BE: "nl-BE",
    DE: "de-DE",
    AT: "de-AT",
    CH: "de-CH",
    FR: "fr-FR",
    ES: "es-ES",
    MX: "es-MX",
    AR: "es-AR",
    IT: "it-IT",
    TR: "tr-TR",
    RU: "ru-RU",
    JP: "ja-JP",
    KR: "ko-KR",
    CN: "zh-CN",
    TW: "zh-TW",
    HK: "zh-HK",
    IN: "hi-IN",
    PK: "ur-PK",
    TH: "th-TH",
    VN: "vi-VN",
    PH: "fil-PH",
    IR: "fa-IR",
    PT: "pt-PT",
    BR: "pt-BR",
    PL: "pl-PL",
    SE: "sv-SE",
    UZ: "uz-UZ",
  };

  app.get("/api/device-locale", async (req, res) => {
    const headerCountry = String(
      req.headers["cf-ipcountry"] ||
        req.headers["x-vercel-ip-country"] ||
        req.headers["x-appengine-country"] ||
        req.headers["x-country-code"] ||
        ""
    )
      .trim()
      .toUpperCase();

    let countryCode = /^[A-Z]{2}$/.test(headerCountry) && headerCountry !== "XX" && headerCountry !== "T1"
      ? headerCountry
      : "";

    const rawForwarded = String(req.headers["x-forwarded-for"] || "");
    const candidateIp = (rawForwarded.split(",")[0] || req.ip || "").trim().replace(/^::ffff:/, "");
    const isPrivateIp =
      !candidateIp ||
      candidateIp === "127.0.0.1" ||
      candidateIp === "::1" ||
      candidateIp.startsWith("10.") ||
      candidateIp.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(candidateIp);

    if (!countryCode && !isPrivateIp) {
      try {
        const geoRes = await fetch(`https://ipwho.is/${encodeURIComponent(candidateIp)}?fields=success,country_code`, {
          signal: AbortSignal.timeout(1500),
        });
        if (geoRes.ok) {
          const geoData = (await geoRes.json().catch(() => null)) as { success?: boolean; country_code?: string } | null;
          if (geoData?.success && typeof geoData.country_code === "string" && /^[A-Z]{2}$/i.test(geoData.country_code)) {
            countryCode = geoData.country_code.toUpperCase();
          }
        }
      } catch {
        // Ignore IP geo timeout and fall back to Accept-Language
      }
    }

    const acceptLangHeader = String(req.headers["accept-language"] || "");
    const primaryAcceptLang = acceptLangHeader.split(",")[0]?.split(";")[0]?.trim() || "";
    const resolvedLocale =
      (countryCode && COUNTRY_TO_SPEECH_LOCALE[countryCode]) ||
      (/^[a-z]{2,3}(-[a-zA-Z0-9]{2,4})?$/.test(primaryAcceptLang) ? primaryAcceptLang : "") ||
      "en-US";

    res.json({
      countryCode: countryCode || null,
      locale: resolvedLocale,
    });
  });

  app.get("/api/client-ip", (req, res) => {
    const rawForwarded = String(req.headers["x-forwarded-for"] || "");
    const candidateIp = (rawForwarded.split(",")[0] || req.ip || req.socket?.remoteAddress || "127.0.0.1")
      .trim()
      .replace(/^::ffff:/, "");
    const ipSeed = crypto.createHash("sha256").update(candidateIp).digest("hex").slice(0, 16);
    res.json({ ipSeed });
  });

  app.post("/api/login", (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME?.trim() || "";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD?.trim() || "";

    if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !username || !password) {
      res.status(401).json({ success: false, message: "Invalid credentials" });
      return;
    }

    const userDigest = crypto.createHash("sha256").update(username, "utf8").digest();
    const expectedUserDigest = crypto.createHash("sha256").update(ADMIN_USERNAME, "utf8").digest();
    const passDigest = crypto.createHash("sha256").update(password, "utf8").digest();
    const expectedPassDigest = crypto.createHash("sha256").update(ADMIN_PASSWORD, "utf8").digest();

    if (
      crypto.timingSafeEqual(userDigest, expectedUserDigest) &&
      crypto.timingSafeEqual(passDigest, expectedPassDigest)
    ) {
      res.json({ success: true, message: "Login successful" });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // User accounts, Google sign-in directory sync, password reset, and private "iqro sign-in" admin routes
  registerAccountAndAdminRoutes(app, SESSION_SECRET);

  // --- Pi Network Authentication & Payments ---
  app.get("/api/pi/status", (req, res) => {
    res.json({
      apiKeyConfigured: Boolean(getPiApiKey()),
    });
  });

  // Server-side exchange of Pi SDK accessToken (App Studio first, then Pi Platform /v2/me fallback)
  app.post("/api/pi/auth/login", async (req, res) => {
    try {
      const { accessToken } = req.body || {};
      if (
        !accessToken ||
        typeof accessToken !== "string" ||
        accessToken.trim().length < 8 ||
        accessToken.length > 4096
      ) {
        res.status(400).json({ error: "Token akses Pi Network tidak valid." });
        return;
      }

      const trimmedToken = accessToken.trim();
      let verifiedUid: string | undefined;
      let verifiedUsername: string | undefined;
      let lastStatus = 401;
      let lastErrorMessage = "";

      try {
        const appStudioRes = await fetch(PI_APP_STUDIO_LOGIN_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ accessToken: trimmedToken }),
          signal: AbortSignal.timeout(15000),
        });

        const appStudioData = await appStudioRes.json().catch(() => ({}));
        const candidateUid = appStudioData?.user?.uid || appStudioData?.uid;
        const candidateUsername =
          appStudioData?.user?.username || appStudioData?.username;

        if (
          appStudioRes.ok &&
          typeof candidateUid === "string" &&
          candidateUid &&
          typeof candidateUsername === "string" &&
          candidateUsername
        ) {
          verifiedUid = candidateUid;
          verifiedUsername = candidateUsername;
        } else {
          lastStatus = appStudioRes.status;
          lastErrorMessage =
            appStudioData?.error || appStudioData?.message || "";
        }
      } catch (appStudioErr: any) {
        lastErrorMessage = appStudioErr?.message || "";
      }

      // Fallback per Pi Platform APIs docs (GET /v2/me with Bearer accessToken)
      // for standard Pi Developer Portal apps registered with Pi Sign-In / OAuth Client ID
      if (!verifiedUid || !verifiedUsername) {
        const platformRes = await fetch(`${PI_PLATFORM_API_BASE}/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${trimmedToken}`,
          },
          signal: AbortSignal.timeout(15000),
        });
        const platformData = await platformRes.json().catch(() => ({}));
        if (
          platformRes.ok &&
          typeof platformData?.uid === "string" &&
          platformData.uid &&
          typeof platformData?.username === "string" &&
          platformData.username
        ) {
          verifiedUid = platformData.uid;
          verifiedUsername = platformData.username;
        } else {
          lastStatus = platformRes.status;
          lastErrorMessage =
            platformData?.error_message ||
            platformData?.error ||
            platformData?.message ||
            lastErrorMessage;
        }
      }

      if (!verifiedUid || !verifiedUsername) {
        console.warn(
          "[pi/auth/login] Pi verification failed:",
          lastStatus,
          lastErrorMessage
        );
        res.status(401).json({
          appStudioAttempted: true,
          errorCode: "piErrServerVerifyFailed",
          error:
            lastErrorMessage ||
            "Verifikasi token Pi Network dengan server Pi gagal.",
        });
        return;
      }

      const sessionToken = signPiSessionToken({
        uid: verifiedUid,
        username: verifiedUsername,
      });
      setPiSessionCookie(req, res, sessionToken);

      res.json({
        token: sessionToken,
        sessionToken,
        authType: "pi",
        user: {
          uid: verifiedUid,
          username: verifiedUsername,
        },
      });
    } catch (error: any) {
      console.error("Pi login verification error:", error);
      res.status(502).json({
        appStudioAttempted: true,
        errorCode: "piErrNetwork",
        error: "Gagal menghubungi layanan autentikasi Pi Network.",
      });
    }
  });

  app.get("/api/pi/auth/me", (req, res) => {
    const session = extractPiSession(req);
    if (!session) {
      res.status(401).json({
        authenticated: false,
        error: "Sesi Pi Network tidak ditemukan atau sudah kedaluwarsa.",
      });
      return;
    }
    res.json({
      authenticated: true,
      user: {
        uid: session.uid,
        username: session.username,
      },
    });
  });

  app.post("/api/pi/auth/logout", (req, res) => {
    clearPiSessionCookie(req, res);
    res.json({ success: true });
  });

  app.post("/api/pi/payments/approve", async (req, res) => {
    const session = extractPiSession(req);
    if (!session) {
      res.status(401).json({
        error: "Silakan login dengan akun Pi Network terlebih dahulu.",
      });
      return;
    }

    const { paymentId } = req.body || {};
    if (typeof paymentId !== "string" || !PI_ID_REGEX.test(paymentId)) {
      res.status(400).json({ error: "paymentId tidak valid." });
      return;
    }

    if (!getPiApiKey()) {
      res.status(503).json({
        error:
          "PI_NETWORK_API_KEY belum dikonfigurasi di server. Hubungi administrator aplikasi.",
      });
      return;
    }

    try {
      // Verify payment belongs to authenticated Pi user and is a valid user_to_app payment
      const paymentLookup = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}`,
        "GET"
      );
      if (!paymentLookup.ok) {
        res.status(paymentLookup.status).json({
          error:
            paymentLookup.data?.error_message ||
            "Pembayaran tidak ditemukan di server Pi Network.",
        });
        return;
      }

      const payment = paymentLookup.data;
      if (payment?.user_uid !== session.uid) {
        res.status(403).json({
          error: "Pembayaran bukan milik akun Pi yang sedang login.",
        });
        return;
      }
      if (payment?.direction !== "user_to_app" || !(Number(payment?.amount) > 0)) {
        res.status(400).json({ error: "Detail pembayaran tidak valid." });
        return;
      }

      const approveResult = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}/approve`,
        "POST"
      );
      if (!approveResult.ok) {
        res.status(approveResult.status).json({
          error:
            approveResult.data?.error_message ||
            "Pi Platform menolak persetujuan pembayaran.",
        });
        return;
      }

      res.json({
        approved: true,
        paymentId,
        payment: approveResult.data,
      });
    } catch (error: any) {
      console.error("Pi payment approve error:", error);
      res.status(502).json({
        error: error?.message || "Gagal menyetujui pembayaran Pi Network.",
      });
    }
  });

  app.post("/api/pi/payments/complete", async (req, res) => {
    const session = extractPiSession(req);
    if (!session) {
      res.status(401).json({
        error: "Silakan login dengan akun Pi Network terlebih dahulu.",
      });
      return;
    }

    const { paymentId, txid } = req.body || {};
    if (typeof paymentId !== "string" || !PI_ID_REGEX.test(paymentId)) {
      res.status(400).json({ error: "paymentId tidak valid." });
      return;
    }
    if (typeof txid !== "string" || !PI_TXID_REGEX.test(txid)) {
      res.status(400).json({ error: "txid transaksi tidak valid." });
      return;
    }

    if (!getPiApiKey()) {
      res.status(503).json({
        error:
          "PI_NETWORK_API_KEY belum dikonfigurasi di server. Hubungi administrator aplikasi.",
      });
      return;
    }

    try {
      const paymentLookup = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}`,
        "GET"
      );
      if (!paymentLookup.ok) {
        res.status(paymentLookup.status).json({
          error:
            paymentLookup.data?.error_message ||
            "Pembayaran tidak ditemukan di server Pi Network.",
        });
        return;
      }

      if (paymentLookup.data?.user_uid !== session.uid) {
        res.status(403).json({
          error: "Pembayaran bukan milik akun Pi yang sedang login.",
        });
        return;
      }

      const completeResult = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}/complete`,
        "POST",
        { txid }
      );
      if (!completeResult.ok) {
        res.status(completeResult.status).json({
          error:
            completeResult.data?.error_message ||
            "Pi Platform gagal menyelesaikan pembayaran.",
        });
        return;
      }

      res.json({
        completed: true,
        paymentId,
        txid,
        payment: completeResult.data,
      });
    } catch (error: any) {
      console.error("Pi payment complete error:", error);
      res.status(502).json({
        error: error?.message || "Gagal menyelesaikan pembayaran Pi Network.",
      });
    }
  });

  app.post("/api/pi/payments/incomplete", async (req, res) => {
    const { paymentId } = req.body || {};
    if (typeof paymentId !== "string" || !PI_ID_REGEX.test(paymentId)) {
      res.status(400).json({ error: "paymentId tidak valid." });
      return;
    }

    if (!getPiApiKey()) {
      res.status(200).json({ skipped: true, reason: "PI_NETWORK_API_KEY not configured" });
      return;
    }

    try {
      // Query authoritative payment state directly from Pi Platform API
      const lookup = await callPiPlatformApi(
        `/payments/${encodeURIComponent(paymentId)}`,
        "GET"
      );
      if (!lookup.ok) {
        res.status(lookup.status).json({ error: "Pembayaran tidak ditemukan." });
        return;
      }

      const payment = lookup.data;
      const authoritativeTxid = payment?.transaction?.txid;
      if (
        payment?.direction === "user_to_app" &&
        !payment?.status?.developer_completed &&
        !payment?.status?.cancelled &&
        typeof authoritativeTxid === "string" &&
        PI_TXID_REGEX.test(authoritativeTxid)
      ) {
        const completed = await callPiPlatformApi(
          `/payments/${encodeURIComponent(paymentId)}/complete`,
          "POST",
          { txid: authoritativeTxid }
        );
        res.json({
          handled: completed.ok,
          action: "completed",
          payment: completed.data,
        });
        return;
      }

      res.json({ handled: true, action: "checked" });
    } catch (error: any) {
      console.error("Pi incomplete payment check error:", error);
      res.status(502).json({ error: "Gagal memeriksa pembayaran yang tertunda." });
    }
  });

  // Server-side Gemini endpoints (shared with Vercel serverless handler in api/gemini.ts)
  app.post("/api/gemini/speech", handleSpeechRequest);
  app.post("/api/gemini/translate", handleTranslateRequest);
  app.post("/api/gemini/analyze-recitation", handleAnalyzeRecitationRequest);
  app.post("/api/gemini/transcribe", handleTranscribeRequest);
  app.post("/api/gemini/decisions", handleDecisionsRequest);
  app.post("/api/gemini/embed-search", handleEmbedSearchRequest);
  app.post("/api/gemini/chat", handleChatRequest);

  // Same-origin Quran ayah audio proxy with multi-CDN fallback and Range support
  app.get("/api/quran-audio/:ayahNum", async (req, res) => {
    const ayahNum = Number(req.params.ayahNum);
    if (!Number.isInteger(ayahNum) || ayahNum < 1 || ayahNum > 6236) {
      res.status(400).json({ error: "Invalid ayah number." });
      return;
    }

    const surahNum = Number(req.query.surah);
    const ayahInSurah = Number(req.query.ayah);
    const hasValidSurahAyah =
      Number.isInteger(surahNum) &&
      surahNum >= 1 &&
      surahNum <= 114 &&
      Number.isInteger(ayahInSurah) &&
      ayahInSurah >= 1 &&
      ayahInSurah <= 286;

    const candidates: string[] = [
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayahNum}.mp3`,
    ];
    if (hasValidSurahAyah) {
      const sPad = String(surahNum).padStart(3, "0");
      const aPad = String(ayahInSurah).padStart(3, "0");
      candidates.push(`https://everyayah.com/data/Alafasy_128kbps/${sPad}${aPad}.mp3`);
    }
    candidates.push(`https://cdn.islamic.network/quran/audio/64/ar.alafasy/${ayahNum}.mp3`);

    for (const upstreamUrl of candidates) {
      try {
        const upstreamRes = await fetch(upstreamUrl, {
          signal: AbortSignal.timeout(8000),
        });
        if (!upstreamRes.ok) continue;
        const contentType = upstreamRes.headers.get("content-type") || "audio/mpeg";
        if (!contentType.includes("audio") && !contentType.includes("octet-stream")) continue;

        const arrayBuf = await upstreamRes.arrayBuffer();
        if (arrayBuf.byteLength < 128) continue;

        const buf = Buffer.from(arrayBuf);
        const total = buf.length;
        const rangeHeader = req.headers.range;

        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Cache-Control", "public, max-age=86400");

        if (typeof rangeHeader === "string" && rangeHeader.startsWith("bytes=")) {
          const match = /^bytes=(\d+)-(\d*)/.exec(rangeHeader.trim());
          if (match) {
            const start = Number(match[1]);
            const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
            if (!Number.isNaN(start) && start < total && end >= start) {
              const sliced = buf.subarray(start, end + 1);
              res.status(206);
              res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
              res.setHeader("Content-Length", String(sliced.length));
              res.send(sliced);
              return;
            }
          }
        }

        res.status(200);
        res.setHeader("Content-Length", String(total));
        res.send(buf);
        return;
      } catch {
        // Try next upstream mirror
      }
    }

    res.status(502).json({ error: "Unable to load Quran audio from upstream mirrors." });
  });

  // Same-origin AlQuran Cloud proxy with in-memory caching and retry
  const alquranCache = new Map<string, { payload: unknown; expiresAt: number }>();
  const ALQURAN_CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
  const ALQURAN_CACHE_MAX_ENTRIES = 500;
  const ALQURAN_ALLOWED_PATH =
    /^\/(surah(\/\d{1,3}(\/(editions\/[a-zA-Z0-9.,_-]+|[a-zA-Z0-9._-]+))?)?|juz\/\d{1,2}\/[a-zA-Z0-9._-]+|ayah\/\d{1,4}\/editions\/[a-zA-Z0-9.,_-]+|edition\/type\/[a-zA-Z0-9._-]+|search\/[^/]+\/(all|\d{1,3})\/[a-zA-Z0-9._-]+)$/;

  app.use("/api/alquran", async (req, res) => {
    if (req.method !== "GET") {
      res.status(405).json({ error: "Method not allowed." });
      return;
    }

    const rawPath = req.path || "/";
    if (!ALQURAN_ALLOWED_PATH.test(rawPath)) {
      res.status(400).json({ error: "Invalid AlQuran API path." });
      return;
    }

    const now = Date.now();
    const cached = alquranCache.get(rawPath);
    if (cached && cached.expiresAt > now) {
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.json(cached.payload);
      return;
    }

    const upstreamUrl = `https://api.alquran.cloud/v1${rawPath}`;
    let lastStatus = 502;
    let lastError = "Failed to fetch AlQuran data from upstream.";

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const upstreamRes = await fetch(upstreamUrl, {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(12000),
        });
        lastStatus = upstreamRes.status;

        if (!upstreamRes.ok) {
          lastError = `Upstream AlQuran API returned status ${upstreamRes.status}`;
          if (upstreamRes.status === 404 || upstreamRes.status === 400) {
            break;
          }
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }

        const payload = await upstreamRes.json();
        if (alquranCache.size >= ALQURAN_CACHE_MAX_ENTRIES) {
          const oldestKey = alquranCache.keys().next().value;
          if (oldestKey) alquranCache.delete(oldestKey);
        }
        alquranCache.set(rawPath, {
          payload,
          expiresAt: Date.now() + ALQURAN_CACHE_TTL_MS,
        });

        res.setHeader("Cache-Control", "public, max-age=3600");
        res.json(payload);
        return;
      } catch (err: any) {
        lastError = err?.message || lastError;
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }

    res.status(lastStatus >= 400 ? lastStatus : 502).json({ error: lastError });
  });

  // Ensure unmatched /api/* routes and API middleware errors always return JSON (never HTML)
  app.use("/api", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith("/api/")) {
      const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
      res.status(status).json({ error: err?.message || "Internal server error." });
      return;
    }
    next(err);
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      res.sendFile(path.resolve("dist", "index.html"));
    });
  }

  const server = http.createServer(app);
  setupLiveAudioWebSockets(
    server,
    isCurrentGeminiKeyRejected,
    markGeminiKeyRejectedIfApplicable
  );

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
