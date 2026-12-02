import express from "express";
import http from "http";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, ThinkingLevel, Type } from "@google/genai";
import type { LiveServerMessage } from "@google/genai";

dotenv.config();

const PI_APP_STUDIO_LOGIN_URL =
  "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
const PI_PLATFORM_API_BASE = "https://api.minepi.com/v2";
const PI_SESSION_COOKIE_NAME = "iqro_pi_session";
const PI_ID_REGEX = /^[a-zA-Z0-9_-]{4,128}$/;
const PI_TXID_REGEX = /^[a-zA-Z0-9_-]{8,256}$/;

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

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

function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.API_KEY || undefined;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const status = err?.status;
      if ((status === 429 || status === 503) && attempt < maxAttempts) {
        const delayMs = 300 * Math.pow(2, attempt - 1);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function generateWithFallback(
  ai: GoogleGenAI,
  buildParams: (model: string, useLowThinking: boolean) => Parameters<GoogleGenAI["models"]["generateContent"]>[0]
) {
  try {
    return await withRetry(() => ai.models.generateContent(buildParams("gemini-4-hydrogen", true)), 2);
  } catch (err: any) {
    const status = err?.status;
    if (status === 429 || status === 503) {
      return await withRetry(() => ai.models.generateContent(buildParams("gemini-3.1-flash-lite", false)), 2);
    }
    throw err;
  }
}

function stripWavHeaderIfPresent(base64Audio: string): string {
  const buffer = Buffer.from(base64Audio, "base64");
  if (buffer.length > 44 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WAVE") {
    // Find "data" chunk in WAV header to strip cleanly
    let offset = 12;
    while (offset + 8 <= buffer.length) {
      const chunkId = buffer.toString("ascii", offset, offset + 4);
      const chunkSize = buffer.readUInt32LE(offset + 4);
      if (chunkId === "data") {
        return buffer.subarray(offset + 8).toString("base64");
      }
      offset += 8 + chunkSize;
    }
    return buffer.subarray(44).toString("base64");
  }
  return base64Audio;
}

function sendWsJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set("trust proxy", 1);

  // Pi Network Sandbox / PiNet & AI Studio iframe + CSP rules
  app.use((req, res, next) => {
    res.removeHeader("X-Frame-Options");
    res.setHeader(
      "Content-Security-Policy",
      [
        "frame-ancestors 'self' https://*.pinet.com https://*.minepi.com https://aistudio.google.com https://*.google.com https://*.googleusercontent.com",
        "connect-src 'self' ws: wss: https://socialchain.app https://sdk.minepi.com https://*.minepi.com https://*.pinet.com https://api.alquran.cloud https://cdn.islamic.network https://www.mp3quran.net https://mp3quran.net https://*.mp3quran.net https://win.holol.com https://esm.sh https://raw.githubusercontent.com https://github.com https://cdn.tailwindcss.com https://fonts.googleapis.com https://fonts.gstatic.com",
      ].join("; ")
    );
    if (req.path === "/sw.js" || req.path === "/" || req.path === "/index.html") {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    }
    next();
  });

  app.use(express.json({ limit: "25mb" }));

  // Health & Admin API routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: Boolean(getGeminiApiKey()),
      piPaymentsConfigured: Boolean(getPiApiKey()),
    });
  });

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      res.json({ success: true, message: "Login successful" });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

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

  // Server-side Gemini TTS
  app.post("/api/gemini/speech", async (req, res) => {
    try {
      const { text, voice = "Kore", languageHint = "Indonesian", isArabic = false } = req.body || {};
      if (!text || typeof text !== "string") {
        res.status(400).json({ error: "Missing or invalid 'text' field." });
        return;
      }

      const ai = getGeminiClient();
      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [{ text }],
          },
        ],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
          },
        },
      }));

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inlineData?.data) {
        res.status(502).json({ error: "No audio data received from Gemini API." });
        return;
      }

      res.json({
        audio: inlineData.data,
        mimeType: inlineData.mimeType || "audio/wav",
      });
    } catch (error: any) {
      console.error("Server Gemini speech error:", error);
      const status = error?.status && Number.isInteger(error.status) ? error.status : 500;
      res.status(status).json({ error: error?.message || "Failed to generate speech." });
    }
  });

  // Server-side Gemini Translation
  app.post("/api/gemini/translate", async (req, res) => {
    try {
      const { texts, targetLanguage } = req.body || {};
      if (!texts || typeof texts !== "object" || !targetLanguage || typeof targetLanguage !== "string") {
        res.status(400).json({ error: "Missing 'texts' object or 'targetLanguage' string." });
        return;
      }

      const ai = getGeminiClient();
      const prompt = [
        `Translate the JSON object string values from Indonesian to ${targetLanguage}.`,
        `Rules:`,
        `1. Maintain the exact JSON object structure and exact keys.`,
        `2. Keep any {{placeholder}} tokens intact without translating placeholder names.`,
        `3. NEVER translate Arabic script characters, Quran verses, Hijaiyah letters, or Arabic symbols — preserve them verbatim.`,
        `4. NEVER translate Arabic/Quranic/Iqro/Doa Latin phonetic reading/transliteration tokens (such as "A", "Ba", "Ta", "Tsa", "Ba-na", "Nā-sho-ro", "Fathah", "Kasrah", "Dhammah", "Fathatain", "Kasratain", "Dhammatain", "Sukun", "Qolqolah", "Tasydid", "Mad Ashli", "Tajwid", "Makhraj", "Ghunnah", "Istila'", "Al-Jalalayn", "Iqro", "Murotal", "Mushaf", "Surah", "Ayat", "Juz", "Tafsir") — keep those Islamic/phonetic terms accurately preserved while translating all surrounding UI labels, sentences, headings, and button texts naturally into ${targetLanguage}.`,
        `5. Return valid JSON only.`,
        `Input JSON: ${JSON.stringify(texts)}`,
      ].join("\n");

      const runTranslate = async (model: string, useLowThinking: boolean) =>
        withRetry(
          () =>
            ai.models.generateContent({
              model,
              contents: prompt,
              config: {
                responseMimeType: "application/json",
                ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
              },
            }),
          2
        );

      let response;
      try {
        response = await runTranslate("gemini-3.1-flash-lite", false);
      } catch (primaryErr: any) {
        const status = primaryErr?.status;
        if (status === 429 || status === 503) {
          response = await runTranslate("gemini-4-hydrogen", true);
        } else {
          throw primaryErr;
        }
      }

      const translatedText = response.text;
      if (!translatedText) {
        res.status(502).json({ error: "No response text from translation API." });
        return;
      }

      const stripped = translatedText.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();
      const firstBrace = stripped.indexOf("{");
      const lastBrace = stripped.lastIndexOf("}");
      const cleanedJsonString =
        firstBrace !== -1 && lastBrace > firstBrace
          ? stripped.slice(firstBrace, lastBrace + 1)
          : stripped;

      const translations = JSON.parse(cleanedJsonString);
      res.json({ translations });
    } catch (error: any) {
      console.error("Server Gemini translation error:", error);
      const status = error?.status && Number.isInteger(error.status) ? error.status : 500;
      res.status(status).json({ error: error?.message || "Failed to translate texts." });
    }
  });

  // Server-side Gemini Recitation Analysis (replaces browser -> ttspro external call)
  app.post("/api/gemini/analyze-recitation", async (req, res) => {
    try {
      const { audioBase64, mimeType, textToAnalyze, languageHint = "Arabic" } = req.body || {};
      if (!audioBase64 || typeof audioBase64 !== "string" || !mimeType || typeof mimeType !== "string") {
        res.status(400).json({ error: "Missing 'audioBase64' or 'mimeType'." });
        return;
      }

      const ai = getGeminiClient();
      const cleanMimeType = mimeType.split(";")[0].trim() || "audio/webm";

      const prompt = textToAnalyze
        ? `Listen carefully to the user's ${languageHint} recitation audio and compare it to the target text: "${textToAnalyze}". Evaluate pronunciation (makhraj), tajwid, harakat accuracy, and fluency. Provide constructive, encouraging feedback in Indonesian, and give a fair accuracy score from 0 to 100.`
        : `Listen carefully to the user's ${languageHint} Quran recitation audio. Evaluate pronunciation (makhraj), tajwid, and fluency. Provide constructive, encouraging feedback in Indonesian, and give an overall score from 0 to 100.`;

      const analysisResponse = await generateWithFallback(ai, (model, useLowThinking) => ({
        model,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: audioBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              feedback: {
                type: Type.STRING,
                description: "Constructive recitation feedback in Indonesian.",
              },
              score: {
                type: Type.INTEGER,
                description: "Recitation accuracy score from 0 to 100.",
              },
            },
            required: ["feedback", "score"],
          },
        },
      }));

      const rawJson = (analysisResponse.text ?? "{}").replace(/^```json\s*|```\s*$/g, "").trim();
      const parsed = JSON.parse(rawJson);
      const feedback = typeof parsed.feedback === "string" ? parsed.feedback : "Analisis bacaan selesai.";
      const score = typeof parsed.score === "number" ? Math.max(0, Math.min(100, Math.round(parsed.score))) : undefined;

      // Optionally generate reference pronunciation audio when target text is provided
      let modelAudio: string | undefined;
      if (textToAnalyze && typeof textToAnalyze === "string") {
        try {
          const ttsResponse = await withRetry(() => ai.models.generateContent({
            model: "gemini-3.8-flash-lite-tts",
            contents: [
              {
                role: "user",
                parts: [{ text: textToAnalyze }],
              },
            ],
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Kore" },
                },
              },
            },
          }));
          const rawTtsBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (rawTtsBase64) {
            modelAudio = stripWavHeaderIfPresent(rawTtsBase64);
          }
        } catch (ttsErr) {
          console.warn("Optional reference TTS generation skipped:", ttsErr);
        }
      }

      res.json({
        feedback,
        score,
        modelAudio,
      });
    } catch (error: any) {
      console.error("Server Gemini recitation analysis error:", error);
      const status = error?.status && Number.isInteger(error.status) ? error.status : 500;
      res.status(status).json({
        feedback: `Gagal menganalisis bacaan: ${error?.message || "Unknown error"}`,
        error: error?.message || "Failed to analyze recitation.",
      });
    }
  });

  // Server-side Gemini Audio Transcription using gemini-3.5-transcribe
  app.post("/api/gemini/transcribe", async (req, res) => {
    try {
      const { audioBase64, mimeType, languageHint } = req.body || {};
      if (!audioBase64 || typeof audioBase64 !== "string" || !mimeType || typeof mimeType !== "string") {
        res.status(400).json({ error: "Missing 'audioBase64' or 'mimeType'." });
        return;
      }

      const ai = getGeminiClient();
      const cleanMimeType = mimeType.split(";")[0].trim() || "audio/webm";
      const prompt = languageHint
        ? `Transcribe this ${languageHint} audio accurately. Output only the transcribed text.`
        : "Transcribe this audio accurately. Output only the transcribed text.";

      const response = await withRetry(() => ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: audioBase64,
              },
            },
            { text: prompt },
          ],
        },
      }));

      const transcription = (response.text ?? "").trim();
      res.json({ transcription });
    } catch (error: any) {
      console.error("Server Gemini transcription error:", error);
      const status = error?.status && Number.isInteger(error.status) ? error.status : 500;
      res.status(status).json({ error: error?.message || "Failed to transcribe audio." });
    }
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
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const pathname = new URL(request.url || "", "http://localhost").pathname;
    if (pathname === "/api/gemini/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  });

  wss.on("connection", (clientWs) => {
    let liveSession: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;
    let isConnecting = false;
    let isClosed = false;

    const cleanupSession = () => {
      isClosed = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch (err) {
          console.error("Error closing Gemini Live session:", err);
        }
        liveSession = null;
      }
    };

    clientWs.on("message", async (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString());

        if (msg.type === "start") {
          if (liveSession || isConnecting) return;
          isConnecting = true;

          try {
            const ai = getGeminiClient();
            const session = await ai.live.connect({
              model: "gemini-3.8-live",
              config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: msg.voiceName || "Kore" },
                  },
                },
                ...(msg.systemInstruction ? { systemInstruction: msg.systemInstruction } : {}),
              },
              callbacks: {
                onopen: () => {
                  sendWsJson(clientWs, { type: "ready" });
                },
                onmessage: (message: LiveServerMessage) => {
                  if (isClosed) return;
                  if (message.serverContent?.inputTranscription?.text) {
                    sendWsJson(clientWs, {
                      type: "inputTranscription",
                      text: message.serverContent.inputTranscription.text,
                    });
                  }
                  for (const part of message.serverContent?.modelTurn?.parts ?? []) {
                    if (part.inlineData?.data) {
                      sendWsJson(clientWs, {
                        type: "audio",
                        data: part.inlineData.data,
                      });
                    }
                  }
                  if (message.serverContent?.interrupted) {
                    sendWsJson(clientWs, { type: "interrupted" });
                  }
                  if (message.serverContent?.turnComplete) {
                    sendWsJson(clientWs, { type: "turnComplete" });
                  }
                },
                onerror: (err: any) => {
                  console.error("Gemini Live session error:", err);
                  sendWsJson(clientWs, {
                    type: "error",
                    message: err?.message || "Gemini Live API error.",
                  });
                  cleanupSession();
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close();
                  }
                },
                onclose: () => {
                  if (!isClosed) {
                    sendWsJson(clientWs, { type: "closed" });
                    if (clientWs.readyState === WebSocket.OPEN) {
                      clientWs.close();
                    }
                  }
                  liveSession = null;
                },
              },
            });

            if (isClosed) {
              session.close();
            } else {
              liveSession = session;
              sendWsJson(clientWs, { type: "ready" });
            }
          } catch (err: any) {
            console.error("Failed to connect Gemini Live session:", err);
            sendWsJson(clientWs, {
              type: "error",
              message: err?.message || "Failed to connect to Gemini Live API.",
            });
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          } finally {
            isConnecting = false;
          }
        } else if (msg.type === "audio" && msg.data && liveSession) {
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } else if (msg.type === "stop") {
          cleanupSession();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        }
      } catch (err: any) {
        console.error("Error handling Live WebSocket message:", err);
      }
    });

    clientWs.on("close", cleanupSession);
    clientWs.on("error", cleanupSession);
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
