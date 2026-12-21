import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, ThinkingLevel, Type } from "@google/genai";
import type { Content, LiveServerMessage } from "@google/genai";
import { tajwidData } from "../data/tajwidData.js";
import { doaData } from "../data/doaData.js";
import {
  checkRateLimit,
  extractBearerToken,
  getSharedSessionSecret,
  verifyFirebaseIdToken,
  verifyUserSessionToken,
} from "../api/_accountCore.js";

export interface ApiRequest {
  method?: string;
  url?: string;
  headers: Record<string, unknown>;
  body?: Record<string, any>;
  query?: Record<string, unknown>;
  socket?: { remoteAddress?: string };
}

export interface ApiResponse {
  headersSent: boolean;
  setHeader: (name: string, value: any) => any;
  status: (code: number) => any;
  json: (data: any) => any;
  write: (chunk: any) => any;
  end: (chunk?: any) => any;
  flushHeaders?: () => void;
}

export type GeminiAuthMode = "google" | "guest";

let cachedKey: string | undefined;
let cachedDefaultAi: GoogleGenAI | null = null;
let cachedV1BetaAi: GoogleGenAI | null = null;
let rejectedGeminiKey: string | null = null;
let paidModelQuotaCooldownUntil = 0;

const PAID_QUOTA_COOLDOWN_MS = 5 * 60 * 1000;

export function getEnvGeminiKey(): string | undefined {
  return process.env.GEMINI_API_KEY?.trim() || process.env.API_KEY?.trim() || undefined;
}

export function isCurrentGeminiKeyRejected(): boolean {
  const key = getEnvGeminiKey();
  return Boolean(key && rejectedGeminiKey === key);
}

export function isKeyRejectionError(parsed: { status: number; code?: string; message: string }): boolean {
  return (
    parsed.status === 403 ||
    parsed.status === 401 ||
    parsed.code === "PERMISSION_DENIED" ||
    parsed.code === "API_KEY_INVALID" ||
    /api key|leaked|permission_denied|not configured/i.test(parsed.message)
  );
}

export function markGeminiKeyRejectedIfApplicable(parsed: {
  status: number;
  code?: string;
  message: string;
}): boolean {
  const key = getEnvGeminiKey();
  if (!key) return true;
  if (isKeyRejectionError(parsed)) {
    if (rejectedGeminiKey !== key) {
      console.warn(
        "[Gemini] API key unavailable or rejected upstream; using graceful local fallback until GEMINI_API_KEY is updated."
      );
    }
    rejectedGeminiKey = key;
    return true;
  }
  return false;
}

export function isQuotaErrorLike(status?: number, code?: string, message?: string): boolean {
  if (status === 429 || code === "RESOURCE_EXHAUSTED" || code === "QUOTA_LIMITED") {
    return true;
  }
  if (!message) return false;
  return /\b429\b|quota|resource_exhausted|rate[\s_-]?limit|too many requests|exhausted/i.test(
    message
  );
}

function markPaidQuotaCooldown(): void {
  paidModelQuotaCooldownUntil = Date.now() + PAID_QUOTA_COOLDOWN_MS;
}

function isPaidModelInCooldown(): boolean {
  return Date.now() < paidModelQuotaCooldownUntil;
}

const MAX_GEMINI_MEDIA_BYTES = 18 * 1024 * 1024;
const AUDIO_MIME_RE = /^audio\/[a-z0-9.+-]+$/i;
const IMAGE_MIME_RE = /^image\/[a-z0-9.+-]+$/i;

export async function verifyGeminiCallerToken(
  token: string | undefined
): Promise<{ valid: boolean; uid?: string }> {
  if (!token || typeof token !== "string") {
    return { valid: false };
  }
  const userSession = verifyUserSessionToken(token, getSharedSessionSecret());
  if (userSession) {
    return { valid: true, uid: userSession.sub };
  }
  try {
    const firebaseClaims = await verifyFirebaseIdToken(token);
    return { valid: true, uid: firebaseClaims.sub };
  } catch {
    return { valid: false };
  }
}

export async function resolveVerifiedGeminiAuth(
  req: ApiRequest,
  requestedAuthMode?: unknown
): Promise<{
  ok: boolean;
  authMode?: GeminiAuthMode;
  uid?: string;
  status?: number;
  code?: string;
  error?: string;
}> {
  if (!checkRateLimit(req as any, "gemini_api", 60, 60 * 1000)) {
    return {
      ok: false,
      status: 429,
      code: "QUOTA_LIMITED",
      error: "Rate limit exceeded. Please wait a moment and try again.",
    };
  }

  const bearerToken = extractBearerToken(req as any);
  if (bearerToken) {
    const verified = await verifyGeminiCallerToken(bearerToken);
    if (!verified.valid) {
      return {
        ok: false,
        status: 401,
        code: "INVALID_OR_EXPIRED_TOKEN",
        error: "Authentication token is invalid or expired.",
      };
    }
    return {
      ok: true,
      authMode: "google",
      uid: verified.uid,
    };
  }

  if (requestedAuthMode === "google") {
    return {
      ok: false,
      status: 401,
      code: "AUTH_TOKEN_REQUIRED",
      error: "Verified authentication token is required for Google-tier AI access.",
    };
  }

  return {
    ok: true,
    authMode: "guest",
  };
}

function validateBase64Media(
  base64: string,
  mimeType: string,
  kind: "audio" | "image"
): { ok: boolean; cleanMimeType?: string; status?: number; error?: string } {
  const cleanMimeType = mimeType.split(";")[0].trim().toLowerCase();
  const re = kind === "audio" ? AUDIO_MIME_RE : IMAGE_MIME_RE;
  if (!re.test(cleanMimeType)) {
    return {
      ok: false,
      status: 400,
      error: `Unsupported ${kind} MIME type.`,
    };
  }
  const approxBytes = Buffer.byteLength(base64, "base64");
  if (approxBytes <= 0 || approxBytes > MAX_GEMINI_MEDIA_BYTES) {
    return {
      ok: false,
      status: 413,
      error: `${kind} payload exceeds maximum allowed size (18 MB).`,
    };
  }
  return { ok: true, cleanMimeType };
}

function buildQuotaErrorMessage(authMode: GeminiAuthMode): string {
  return authMode === "google"
    ? "Quota is currently limited, please try again."
    : "This feature can only be accessed using Google / Gmail login.";
}

function buildQuotaPayload(
  authMode: GeminiAuthMode,
  extra?: Record<string, unknown>
): Record<string, unknown> {
  const requiresGoogleLogin = authMode !== "google";
  return {
    ...extra,
    code: "QUOTA_LIMITED",
    quotaExceeded: true,
    requiresGoogleLogin,
    error: buildQuotaErrorMessage(authMode),
  };
}

function stripRawJsonAndStatusCodes(message: string, fallback: string): string {
  const trimmed = message.trim();
  if (!trimmed || trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return fallback;
  }
  const cleaned = trimmed
    .replace(/\b(?:status|code|http)\s*:?\s*429\b/gi, "")
    .replace(/\b429\b/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned || fallback;
}

function getDefaultAi(): GoogleGenAI {
  const key = getEnvGeminiKey();
  if (!key) {
    throw Object.assign(
      new Error("AI service is temporarily unavailable."),
      { status: 503, code: "GEMINI_KEY_MISSING" }
    );
  }
  if (!cachedDefaultAi || cachedKey !== key) {
    cachedKey = key;
    cachedDefaultAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    cachedV1BetaAi = new GoogleGenAI({
      apiKey: key,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedDefaultAi;
}

export function getV1BetaAi(): GoogleGenAI {
  getDefaultAi();
  return cachedV1BetaAi!;
}

export function isNetworkFetchError(error: unknown, message?: string): boolean {
  const errObj = error as {
    name?: string;
    code?: string;
    message?: string;
    cause?: { code?: string; message?: string; name?: string };
  } | null;
  const parts = [
    errObj?.name,
    errObj?.code,
    errObj?.message,
    errObj?.cause?.name,
    errObj?.cause?.code,
    errObj?.cause?.message,
    message,
  ]
    .filter((v): v is string => typeof v === "string" && v.length > 0)
    .join(" ");
  return /fetch failed|econnrefused|enotfound|etimedout|econnreset|epipe|eai_again|und_err_|socket hang up|aborterror|network error|failed to fetch/i.test(
    parts
  );
}

export async function withGeminiRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const parsed = parseServerGeminiError(err, "Request failed");
      if (
        (parsed.status === 429 || parsed.status === 503 || isNetworkFetchError(err, parsed.message)) &&
        attempt < maxAttempts
      ) {
        const delayMs = 250 * Math.pow(2, attempt - 1);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export function parseServerGeminiError(
  error: unknown,
  fallbackMessage: string,
  authMode: GeminiAuthMode = "guest"
): { status: number; message: string; code?: string; quotaExceeded: boolean } {
  const errObj = error as { status?: number; code?: string; message?: string } | null;
  const rawMessage = typeof errObj?.message === "string" ? errObj.message.trim() : "";
  let parsedStatus =
    errObj?.status && Number.isInteger(errObj.status) ? errObj.status : undefined;
  let parsedCode = typeof errObj?.code === "string" ? errObj.code : undefined;
  let parsedMessage = rawMessage;

  const jsonStart = rawMessage.indexOf("{");
  if (rawMessage.startsWith("{") || (jsonStart >= 0 && jsonStart < 32 && rawMessage.includes('"error"'))) {
    try {
      const json = JSON.parse(rawMessage.slice(jsonStart));
      const inner = json?.error || json;
      if (typeof inner?.code === "number" && !parsedStatus) {
        parsedStatus = inner.code;
      }
      if (typeof inner?.status === "string") {
        parsedCode = inner.status;
      }
      if (typeof inner?.message === "string" && inner.message.trim()) {
        parsedMessage = inner.message.trim();
      }
    } catch {
      // Keep string message for quota pattern inspection below
    }
  }

  const quotaExceeded = isQuotaErrorLike(parsedStatus, parsedCode, rawMessage) ||
    isQuotaErrorLike(parsedStatus, parsedCode, parsedMessage);

  if (quotaExceeded) {
    return {
      status: 429,
      code: "QUOTA_LIMITED",
      quotaExceeded: true,
      message: buildQuotaErrorMessage(authMode),
    };
  }

  const status =
    parsedStatus && parsedStatus >= 400 && parsedStatus < 600 ? parsedStatus : 500;
  const keyRejected = isKeyRejectionError({
    status,
    code: parsedCode,
    message: parsedMessage,
  });

  if (keyRejected) {
    return {
      status: status === 500 ? 403 : status,
      code: "QUOTA_LIMITED",
      quotaExceeded: true,
      message: buildQuotaErrorMessage(authMode),
    };
  }

  return {
    status,
    code: parsedCode,
    quotaExceeded: false,
    message: stripRawJsonAndStatusCodes(parsedMessage, fallbackMessage),
  };
}

function sendWs(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function stripWavHeaderIfPresent(base64Audio: string): string {
  const buffer = Buffer.from(base64Audio, "base64");
  if (
    buffer.length > 44 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WAVE"
  ) {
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

// ============================================================================
// 1. DECISIONS API (gemini-decision-1 + free gemini-3.5-flash-lite fallback)
// ============================================================================
interface DecisionQuestionPayload {
  type: "noul" | "choice" | "score";
  instructions: string;
  criteria?: Record<string, string> | string[] | { true_description?: string; false_description?: string };
}

async function evaluateDecisionsWithFreeModel(
  ai: GoogleGenAI,
  input: string | unknown[],
  questionEntries: Array<[string, DecisionQuestionPayload]>
): Promise<Record<string, unknown>> {
  const questionSpecs = questionEntries.map(([key, q]) => ({
    key,
    type: q.type,
    instructions: q.instructions,
    criteria: q.criteria,
  }));

  const prompt = [
    "Evaluate the user's Arabic/Tajwid/Makhraj/Quranic recitation note against each rubric question.",
    "Return valid JSON ONLY with an `answers` object containing every question `key`.",
    "For `choice` questions, set `{ \"type\": \"choice\", \"choice\": \"<exact option key>\", \"confidence\": 0.0-1.0 }`.",
    "For `score` questions, set `{ \"type\": \"score\", \"score\": <integer 0..(levels-1)>, \"confidence\": 0.0-1.0 }`.",
    "For `noul` questions, set `{ \"type\": \"noul\", \"noul\": <number 0.0-1.0>, \"confidence\": 0.0-1.0 }`.",
    `Questions: ${JSON.stringify(questionSpecs)}`,
    `Input: ${typeof input === "string" ? input : JSON.stringify(input)}`,
  ].join("\n");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const raw = (response.text ?? "{}").replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();
  const parsed = JSON.parse(raw) as { answers?: Record<string, unknown> } | Record<string, unknown>;
  const candidateAnswers =
    (parsed && typeof parsed === "object" && "answers" in parsed && parsed.answers && typeof parsed.answers === "object"
      ? (parsed.answers as Record<string, unknown>)
      : (parsed as Record<string, unknown>)) || {};

  const normalized: Record<string, unknown> = {};
  for (const [key, q] of questionEntries) {
    const val = (candidateAnswers[key] as Record<string, unknown> | undefined) || {};
    if (q.type === "choice") {
      const optionKeys = q.criteria && !Array.isArray(q.criteria) ? Object.keys(q.criteria) : [];
      const chosen =
        typeof val.choice === "string" && optionKeys.includes(val.choice)
          ? val.choice
          : optionKeys[0] || "";
      normalized[key] = {
        type: "choice",
        choice: chosen,
        confidence: typeof val.confidence === "number" ? val.confidence : 0.85,
      };
    } else if (q.type === "score") {
      const maxIdx = Array.isArray(q.criteria) ? Math.max(0, q.criteria.length - 1) : 2;
      const numericScore =
        typeof val.score === "number" && Number.isFinite(val.score)
          ? Math.max(0, Math.min(maxIdx, Math.round(val.score)))
          : 1;
      normalized[key] = {
        type: "score",
        score: numericScore,
        confidence: typeof val.confidence === "number" ? val.confidence : 0.85,
      };
    } else {
      const numericNoul =
        typeof val.noul === "number" && Number.isFinite(val.noul)
          ? Math.max(0, Math.min(1, val.noul))
          : 0.75;
      normalized[key] = {
        type: "noul",
        noul: numericNoul,
        confidence: typeof val.confidence === "number" ? val.confidence : 0.85,
      };
    }
  }
  return normalized;
}

export async function handleDecisionsRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const { input, questions } = req.body || {};
    if (!input || (typeof input !== "string" && !Array.isArray(input))) {
      res.status(400).json({ error: "Missing or invalid 'input' for Decisions API." });
      return;
    }
    if (typeof input === "string" && !input.trim()) {
      res.status(400).json({ error: "'input' text cannot be empty." });
      return;
    }
    if (!questions || typeof questions !== "object" || Object.keys(questions).length === 0) {
      res.status(400).json({ error: "Missing or empty 'questions' map." });
      return;
    }

    const questionEntries = Object.entries(questions as Record<string, DecisionQuestionPayload>);
    if (questionEntries.length > 50) {
      res.status(400).json({ error: "Too many questions in one request (max 50)." });
      return;
    }

    for (const [key, q] of questionEntries) {
      if (!q || typeof q !== "object" || !q.instructions || typeof q.instructions !== "string") {
        res.status(400).json({ error: `Question '${key}' requires string 'instructions'.` });
        return;
      }
      if (q.type === "choice") {
        if (!q.criteria || typeof q.criteria !== "object" || Array.isArray(q.criteria) || Object.keys(q.criteria).length < 2) {
          res.status(400).json({ error: `Choice question '${key}' requires at least 2 option criteria entries.` });
          return;
        }
      } else if (q.type === "score") {
        if (!Array.isArray(q.criteria) || q.criteria.length < 2) {
          res.status(400).json({ error: `Score question '${key}' requires at least 2 ordered rubric levels.` });
          return;
        }
      } else if (q.type !== "noul") {
        res.status(400).json({ error: `Unsupported question type '${String(q.type)}'.` });
        return;
      }
    }

    if (authMode === "google" && isPaidModelInCooldown()) {
      const answers = await evaluateDecisionsWithFreeModel(getDefaultAi(), input, questionEntries);
      res.json({ answers, model: "gemini-3.5-flash-lite" });
      return;
    }

    try {
      const decisionsAi = getV1BetaAi();
      const result = await decisionsAi.decisions.create({
        model: "gemini-decision-1",
        input,
        questions: questions as Parameters<GoogleGenAI["decisions"]["create"]>[0]["questions"],
      });

      if (!result.answers || Object.keys(result.answers).length === 0) {
        res.status(502).json({ error: "Decisions API returned no answers." });
        return;
      }

      res.json({
        answers: result.answers,
        model: "gemini-decision-1",
      });
    } catch (primaryErr) {
      const parsedPrimary = parseServerGeminiError(
        primaryErr,
        "Failed to evaluate Decisions API request.",
        authMode
      );
      if (parsedPrimary.quotaExceeded || parsedPrimary.status === 503) {
        if (parsedPrimary.quotaExceeded) markPaidQuotaCooldown();
        if (authMode === "google") {
          const answers = await evaluateDecisionsWithFreeModel(getDefaultAi(), input, questionEntries);
          res.json({ answers, model: "gemini-3.5-flash-lite" });
          return;
        }
        res.status(429).json(buildQuotaPayload("guest"));
        return;
      }
      throw primaryErr;
    }
  } catch (err) {
    const parsed = parseServerGeminiError(err, "Failed to evaluate Decisions API request.", authMode);
    console.error("[Gemini Decisions] Error:", parsed.message);
    if (parsed.quotaExceeded) {
      markPaidQuotaCooldown();
      res.status(429).json(buildQuotaPayload(authMode));
      return;
    }
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
}

// ============================================================================
// 2. SEMANTIC & MULTIMODAL SEARCH (gemini-embedding-2)
// ============================================================================
export interface KnowledgeCorpusDoc {
  id: string;
  category: "surah" | "iqro" | "tajwid" | "makhraj" | "doa";
  title: string;
  subtitle: string;
  description: string;
  arabic?: string;
  route: string;
}

const CURATED_SURAH_CORPUS: KnowledgeCorpusDoc[] = [
  { id: "surah-1", category: "surah", title: "Al-Fatihah (Surah 1)", subtitle: "Pembukaan · 7 Ayat · Makkiyah", arabic: "الفاتحة", description: "Ummul Qur'an, inti doa hidayah, pujian kepada Allah Rabb semesta alam, wajib dibaca setiap rakaat shalat.", route: "/surah/1" },
  { id: "surah-2", category: "surah", title: "Al-Baqarah (Surah 2)", subtitle: "Sapi Betina · 286 Ayat · Madaniyah", arabic: "البقرة", description: "Surah terpanjang dalam Al-Qur'an, memuat Ayat Kursi (255), hukum puasa, infak, dan doa sapu jagad.", route: "/surah/2" },
  { id: "surah-12", category: "surah", title: "Yusuf (Surah 12)", subtitle: "Nabi Yusuf · 111 Ayat · Makkiyah", arabic: "يوسف", description: "Kisah lengkap ketabahan dan kebijaksanaan Nabi Yusuf a.s., kesabaran Nabi Ya'qub, dan pengampunan saudara.", route: "/surah/12" },
  { id: "surah-18", category: "surah", title: "Al-Kahf (Surah 18)", subtitle: "Penghuni Gua · 110 Ayat · Makkiyah", arabic: "الكهف", description: "Sunnah dibaca hari Jumat; kisah Ashabul Kahfi, Nabi Musa dan Khidir, serta Dzulqarnain sebagai pelindung fitnah.", route: "/surah/18" },
  { id: "surah-19", category: "surah", title: "Maryam (Surah 19)", subtitle: "Maryam · 98 Ayat · Makkiyah", arabic: "مريم", description: "Kisah kesabaran Nabi Zakariya, kelahiran Nabi Yahya dan Nabi Isa a.s., serta keteguhan tauhid Nabi Ibrahim.", route: "/surah/19" },
  { id: "surah-36", category: "surah", title: "Yasin (Surah 36)", subtitle: "Ya Sin · 83 Ayat · Makkiyah", arabic: "يس", description: "Jantung Al-Qur'an tentang risalah kerasulan, tanda kekuasaan Allah di alam semesta, dan hari kebangkitan.", route: "/surah/36" },
  { id: "surah-55", category: "surah", title: "Ar-Rahman (Surah 55)", subtitle: "Yang Maha Pemurah · 78 Ayat · Madaniyah", arabic: "الرحمن", description: "Pengulangan indah Fabi-ayyi ala-i Rabbikuma tukadzdziban yang mengingatkan nikmat Al-Qur'an, alam, dan surga.", route: "/surah/55" },
  { id: "surah-56", category: "surah", title: "Al-Waqi'ah (Surah 56)", subtitle: "Hari Kiamat · 96 Ayat · Makkiyah", arabic: "الواقعة", description: "Tiga golongan manusia di akhirat: as-sabiqun, ashabul yamin, dan ashabus syimal beserta keutamaan rezeki berkah.", route: "/surah/56" },
  { id: "surah-67", category: "surah", title: "Al-Mulk (Surah 67)", subtitle: "Kerajaan · 30 Ayat · Makkiyah", arabic: "الملك", description: "Pelindung azab kubur; keagungan penciptaan tujuh langit dan seruan bertawakal serta mencari rezeki di bumi.", route: "/surah/67" },
  { id: "surah-78", category: "surah", title: "An-Naba' (Surah 78)", subtitle: "Berita Besar · 40 Ayat · Makkiyah", arabic: "النبأ", description: "Pembuka Juz Amma (Juz 30) tentang berita hari kebangkitan, gunung pasak bumi, hujan, dan balasan takwa.", route: "/surah/78" },
  { id: "surah-87", category: "surah", title: "Al-A'la (Surah 87)", subtitle: "Yang Paling Tinggi · 19 Ayat · Makkiyah", arabic: "الأعلى", description: "Bertasbih kepada Rabb Yang Maha Tinggi, kemudahan menghafal Al-Qur'an, dan kejayaan orang yang menyucikan jiwa.", route: "/surah/87" },
  { id: "surah-93", category: "surah", title: "Ad-Dhuha (Surah 93)", subtitle: "Waktu Dhuha · 11 Ayat · Makkiyah", arabic: "الضحى", description: "Penghibur hati saat sedih: Tuhan tidak meninggalkanmu; anjuran memuliakan anak yatim dan mensyukuri nikmat.", route: "/surah/93" },
  { id: "surah-94", category: "surah", title: "Al-Insyirah (Surah 94)", subtitle: "Kelapangan · 8 Ayat · Makkiyah", arabic: "الشرح", description: "Janji bahwa bersama setiap kesulitan selalu ada dua kemudahan (Inna ma'al 'usri yusra) dan perintah bersungguh-sungguh.", route: "/surah/94" },
  { id: "surah-97", category: "surah", title: "Al-Qadr (Surah 97)", subtitle: "Kemuliaan · 5 Ayat · Makkiyah", arabic: "القدر", description: "Malam Lailatul Qadar saat turunnya Al-Qur'an yang nilainya lebih baik dari seribu bulan penuh kedamaian.", route: "/surah/97" },
  { id: "surah-103", category: "surah", title: "Al-'Ashr (Surah 103)", subtitle: "Masa/Waktu · 3 Ayat · Makkiyah", arabic: "العصر", description: "Manusia merugi kecuali yang beriman, beramal saleh, serta saling menasihati dalam kebenaran dan kesabaran.", route: "/surah/103" },
  { id: "surah-108", category: "surah", title: "Al-Kautsar (Surah 108)", subtitle: "Nikmat Berlimpah · 3 Ayat · Makkiyah", arabic: "الكوثر", description: "Surah terpendek: telaga Al-Kautsar, perintah mendirikan shalat dan berkurban ikhlas karena Allah.", route: "/surah/108" },
  { id: "surah-112", category: "surah", title: "Al-Ikhlas (Surah 112)", subtitle: "Kemurnian Keesaan · 4 Ayat · Makkiyah", arabic: "الإخلاص", description: "Inti tauhid murni (Qul Huwallahu Ahad), sebanding sepertiga Al-Qur'an, menegaskan keesaan Allah Ash-Shamad.", route: "/surah/112" },
  { id: "surah-113", category: "surah", title: "Al-Falaq (Surah 113)", subtitle: "Waktu Subuh · 5 Ayat · Makkiyah", arabic: "الفلق", description: "Al-Mu'awwidzatain: doa perlindungan kepada Rabb pemilik fajar dari kejahatan malam, sihir, dan dengki.", route: "/surah/113" },
  { id: "surah-114", category: "surah", title: "An-Nas (Surah 114)", subtitle: "Manusia · 6 Ayat · Makkiyah", arabic: "الناس", description: "Doa perlindungan dari bisikan was-was syaitan jin dan manusia yang bersemayam di dada.", route: "/surah/114" },
];

const IQRO_CURRICULUM_CORPUS: KnowledgeCorpusDoc[] = [
  { id: "iqro-1", category: "iqro", title: "Iqro Jilid 1 — Huruf Tunggal Fathah", subtitle: "Dasar Hijaiyah Alif hingga Ya · 1 Ketukan", arabic: "اَ بَ تَ ثَ جَ حَ خَ", description: "Pengenalan 28 huruf Hijaiyah berharakat fathah secara langsung tanpa mengeja, cepat, dan jelas makhrajnya.", route: "/iqro/1" },
  { id: "iqro-2", category: "iqro", title: "Iqro Jilid 2 — Huruf Sambung & Mad Ashli", subtitle: "Bentuk Awal, Tengah, Akhir & Bacaan Panjang 2 Harakat", arabic: "بَتَ يَدَ قَالَ", description: "Latihan membaca huruf sambung dengan fathah dan pengenalan pemanjangan Mad Thobi'i dua harakat dengan Alif.", route: "/iqro/2" },
  { id: "iqro-3", category: "iqro", title: "Iqro Jilid 3 — Kasrah, Dhammah & Mad Ya/Wau", subtitle: "Vokal i dan u serta pemanjangan Ya Sukun & Wau Sukun", arabic: "بِ تِ ثِ بُ تُ قِيْلَ يَقُوْلُ", description: "Menguasai harakat Kasrah, Dhammah, dan bacaan mad dengan Ya mati maupun Wau mati secara seimbang.", route: "/iqro/3" },
  { id: "iqro-4", category: "iqro", title: "Iqro Jilid 4 — Tanwin, Sukun & Qalqalah", subtitle: "An-In-Un, Nun/Mim Mati, Pantulan Ba-Jim-Dal-Tho-Qof", arabic: "بً بٍ بٌ مِنْهُ أَبْ", description: "Latihan tanwin fathatain-kasratain-dhammatain, huruf bersukun termasuk Qalqalah yang memantul, dan huruf layyin.", route: "/iqro/4" },
  { id: "iqro-5", category: "iqro", title: "Iqro Jilid 5 — Tasydid, Alif Lam & Waqaf", subtitle: "Ghunnah, Idgham, Lafzhul Jalalah, dan Cara Berhenti", arabic: "إِنَّ الشَّمْسَ اللّٰهُ", description: "Membaca huruf bertasydid, Alif Lam Syamsiyah dan Qamariyah, aturan waqaf akhir ayat, serta mad wajib/jaiz.", route: "/iqro/5" },
  { id: "iqro-6", category: "iqro", title: "Iqro Jilid 6 — Tajwid Lengkap & Gharib", subtitle: "Iqlab, Ikhfa', Fawatihus Suwar & Persiapan Mushaf", arabic: "الٓمٓ مِمَّنْ سَمِيعٌ بَصِيرٌ", description: "Pemantapan seluruh hukum Nun Sukun/Tanwin, Mim Sukun, tanda waqaf Al-Qur'an, dan bacaan Fawatihus Suwar.", route: "/iqro/6" },
];

const MAKHRAJ_CORPUS: KnowledgeCorpusDoc[] = [
  { id: "makhraj-jauf", category: "makhraj", title: "Makhraj Al-Jauf (Rongga Mulut & Tenggorokan)", subtitle: "Huruf Mad: ا و ي (Alif, Wau, Ya Mad)", arabic: "قَالَ · قِيْلَ · يَقُوْلُ", description: "Tempat keluarnya udara getaran panjang untuk huruf-huruf Mad Thobi'i dan Mad Far'i melalui rongga tenggorokan hingga mulut.", route: "/makhraj-3d" },
  { id: "makhraj-halq", category: "makhraj", title: "Makhraj Al-Halq (Tenggorokan)", subtitle: "ء هـ (Pangkal) · ع ح (Tengah) · غ خ (Ujung)", arabic: "ء هـ ع ح غ خ", description: "Enam huruf Izhar Halqi yang keluar dari tiga tingkat tenggorokan bawah, tengah, dan atas.", route: "/makhraj-3d" },
  { id: "makhraj-lisan", category: "makhraj", title: "Makhraj Al-Lisan (Lidah)", subtitle: "ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث", arabic: "ق ك ج ش ض ل ن ر ط ص", description: "Artikulasi 18 huruf Hijaiyah dari pangkal, tengah, tepi (Dhod), hingga ujung lidah bertemu langit-langit atau gigi.", route: "/makhraj-3d" },
  { id: "makhraj-shafatan", category: "makhraj", title: "Makhraj Ash-Shafatan (Dua Bibir)", subtitle: "ف (Bibir Bawah+Gigi Atas) · ب م و (Kedua Bibir)", arabic: "ف ب م و", description: "Huruf bibir: Fa menyentuh gigi seri atas dengan bibir bawah, Ba menutup rapat, Mim dengung, Wau membulat.", route: "/makhraj-3d" },
  { id: "makhraj-khayshum", category: "makhraj", title: "Makhraj Al-Khayshum (Pangkal Hidung)", subtitle: "Ghunnah (Dengung) 2 Harakat", arabic: "إِنَّ · مِمَّا · مِنْهُمْ", description: "Rongga pangkal hidung tempat keluarnya suara dengung pada Nun/Mim tasydid, Idgham Bi Ghunnah, Ikhfa', dan Iqlab.", route: "/makhraj-3d" },
];

function buildKnowledgeCorpus(): KnowledgeCorpusDoc[] {
  const tajwidDocs: KnowledgeCorpusDoc[] = [];
  for (const item of tajwidData) {
    if ("subRules" in item && Array.isArray(item.subRules)) {
      for (const sub of item.subRules) {
        tajwidDocs.push({
          id: `tajwid-${sub.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          category: "tajwid",
          title: `${item.rule}: ${sub.name}`,
          subtitle: "Hukum Tajwid Bacaan Al-Qur'an",
          arabic: sub.examples?.[0]?.arabic,
          description: sub.explanation,
          route: "/tafsir",
        });
      }
    } else {
      tajwidDocs.push({
        id: `tajwid-${item.rule.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        category: "tajwid",
        title: `Tajwid: ${item.rule}`,
        subtitle: item.letters ? `Huruf: ${item.letters}` : "Hukum Tajwid Al-Qur'an",
        arabic: item.examples?.[0]?.arabic,
        description: item.explanation,
        route: "/tafsir",
      });
    }
  }

  const doaDocs: KnowledgeCorpusDoc[] = doaData.map((d) => ({
    id: `doa-${d.id}`,
    category: "doa",
    title: d.title,
    subtitle: d.source || "Doa Harian",
    arabic: d.arabic,
    description: `${d.latin} — ${d.translation}`,
    route: "/doa",
  }));

  return [
    ...MAKHRAJ_CORPUS,
    ...IQRO_CURRICULUM_CORPUS,
    ...tajwidDocs,
    ...doaDocs,
    ...CURATED_SURAH_CORPUS,
  ];
}

const KNOWLEDGE_CORPUS = buildKnowledgeCorpus();

interface IndexedCorpusEntry {
  doc: KnowledgeCorpusDoc;
  unitVector: number[];
}

let cachedCorpusIndex: IndexedCorpusEntry[] | null = null;
let cachedIndexKey: string | undefined;

function normalizeVector(vec: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const mag = Math.sqrt(sumSq);
  if (mag === 0) return vec;
  return vec.map((v) => v / mag);
}

function dotProduct(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

async function embedSingleText(ai: GoogleGenAI, text: string): Promise<number[] | null> {
  const res = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
  });
  const values = res.embeddings?.[0]?.values;
  return values && values.length > 0 ? normalizeVector(values) : null;
}

async function ensureCorpusIndex(): Promise<IndexedCorpusEntry[]> {
  const ai = getDefaultAi();
  const key = getEnvGeminiKey();
  if (cachedCorpusIndex && cachedIndexKey === key) {
    return cachedCorpusIndex;
  }

  const concurrency = 10;
  const entries: IndexedCorpusEntry[] = [];
  for (let i = 0; i < KNOWLEDGE_CORPUS.length; i += concurrency) {
    const slice = KNOWLEDGE_CORPUS.slice(i, i + concurrency);
    const results = await Promise.all(
      slice.map(async (doc) => {
        const text = `${doc.title}. ${doc.subtitle}. ${doc.arabic ? `Arabic: ${doc.arabic}. ` : ""}${doc.description}`;
        const unitVector = await embedSingleText(ai, text);
        return unitVector ? { doc, unitVector } : null;
      })
    );
    for (const entry of results) {
      if (entry) entries.push(entry);
    }
  }

  cachedCorpusIndex = entries;
  cachedIndexKey = key;
  return entries;
}

const translatedDocCache = new Map<
  string,
  { title: string; subtitle: string; description: string }
>();

function isIndonesianLanguage(lang: string): boolean {
  const lower = lang.trim().toLowerCase();
  return lower === "id" || lower.startsWith("indonesia");
}

async function translateSearchResultsBatch(
  ai: GoogleGenAI,
  docs: Array<{
    id: string;
    title: string;
    subtitle: string;
    description: string;
  }>,
  targetLanguage: string,
  cacheable: boolean
): Promise<Map<string, { title: string; subtitle: string; description: string }>> {
  const outMap = new Map<string, { title: string; subtitle: string; description: string }>();
  if (docs.length === 0 || isIndonesianLanguage(targetLanguage)) {
    return outMap;
  }

  const langKey = targetLanguage.trim().toLowerCase();
  const pendingPayload: Record<string, { title: string; subtitle: string; description: string }> = {};

  for (const doc of docs) {
    const cacheKey = `${langKey}::${doc.id}`;
    const cached = cacheable ? translatedDocCache.get(cacheKey) : undefined;
    if (cached) {
      outMap.set(doc.id, cached);
    } else {
      pendingPayload[doc.id] = {
        title: doc.title,
        subtitle: doc.subtitle,
        description: doc.description,
      };
    }
  }

  if (Object.keys(pendingPayload).length === 0) {
    return outMap;
  }

  const prompt = [
    `Translate each object's title, subtitle, and description naturally into ${targetLanguage}.`,
    `Rules:`,
    `1. Return valid JSON ONLY matching the exact outer keys (${Object.keys(pendingPayload).join(", ")}), each containing { "title", "subtitle", "description" }.`,
    `2. Preserve proper Qur'an surah titles and Islamic/tajwid terms accurately (e.g. Iqro, Tajwid, Makhraj, Surah, Al-Fatihah, Qalqalah, Iqlab, Mad Thobi-i) while translating surrounding explanations naturally into ${targetLanguage}.`,
    `3. NEVER alter or translate Arabic script characters.`,
    `Input JSON: ${JSON.stringify(pendingPayload)}`,
  ].join("\n");

  const runTranslate = async (model: string, useLowThinking: boolean) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
      },
    });

  try {
    let response;
    try {
      response = await runTranslate("gemini-3.5-flash-lite", false);
    } catch (primaryErr: any) {
      const parsedErr = parseServerGeminiError(primaryErr, "Result translation error");
      if ((parsedErr.status === 429 || parsedErr.status === 503) && !isPaidModelInCooldown()) {
        response = await runTranslate("gemini-4-hydrogen", true);
      } else {
        throw primaryErr;
      }
    }

    const raw = (response.text ?? "").replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();
    const firstBrace = raw.indexOf("{");
    const lastBrace = raw.lastIndexOf("}");
    const jsonStr = firstBrace !== -1 && lastBrace > firstBrace ? raw.slice(firstBrace, lastBrace + 1) : raw;
    const parsed = JSON.parse(jsonStr) as Record<
      string,
      { title?: string; subtitle?: string; description?: string }
    >;

    for (const [id, orig] of Object.entries(pendingPayload)) {
      const tr = parsed?.[id];
      const normalized = {
        title: typeof tr?.title === "string" && tr.title.trim() ? tr.title.trim() : orig.title,
        subtitle: typeof tr?.subtitle === "string" && tr.subtitle.trim() ? tr.subtitle.trim() : orig.subtitle,
        description:
          typeof tr?.description === "string" && tr.description.trim()
            ? tr.description.trim()
            : orig.description,
      };
      outMap.set(id, normalized);
      if (cacheable) {
        translatedDocCache.set(`${langKey}::${id}`, normalized);
      }
    }
  } catch (err) {
    console.warn("[Gemini EmbedSearch] Result translation warning:", (err as Error)?.message || err);
  }

  return outMap;
}

export async function handleEmbedSearchRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const {
      queryText,
      imageBase64,
      imageMimeType,
      audioBase64,
      audioMimeType,
      categoryFilter,
      customCandidates,
      topK = 8,
      targetLanguage = "English",
    } = req.body || {};

    const resolvedTargetLang =
      typeof targetLanguage === "string" && targetLanguage.trim()
        ? targetLanguage.trim()
        : "English";

    const hasText = typeof queryText === "string" && queryText.trim().length > 0;
    const hasImage =
      typeof imageBase64 === "string" &&
      imageBase64.length > 0 &&
      typeof imageMimeType === "string";
    const hasAudio =
      typeof audioBase64 === "string" &&
      audioBase64.length > 0 &&
      typeof audioMimeType === "string";

    if (!hasText && !hasImage && !hasAudio) {
      res.status(400).json({
        error: "Provide a text query, image upload, or audio upload to run semantic search.",
      });
      return;
    }
    if (hasText && queryText.length > 4000) {
      res.status(400).json({ error: "Query text is too long (max 4000 characters)." });
      return;
    }

    const ai = getDefaultAi();

    const queryParts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];
    if (hasText) {
      queryParts.push({ text: queryText.trim() });
    }
    if (hasImage) {
      const check = validateBase64Media(imageBase64, imageMimeType, "image");
      if (!check.ok) {
        res.status(check.status).json({ error: check.error });
        return;
      }
      queryParts.push({
        inlineData: {
          data: imageBase64,
          mimeType: check.cleanMimeType,
        },
      });
    }
    if (hasAudio) {
      const check = validateBase64Media(audioBase64, audioMimeType, "audio");
      if (!check.ok) {
        res.status(check.status).json({ error: check.error });
        return;
      }
      queryParts.push({
        inlineData: {
          data: audioBase64,
          mimeType: check.cleanMimeType,
        },
      });
    }

    const queryContent: Content | string =
      queryParts.length === 1 && "text" in queryParts[0]
        ? queryParts[0].text
        : { role: "user", parts: queryParts };

    const queryRes = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: queryContent,
    });
    const rawQueryVec = queryRes.embeddings?.[0]?.values;
    if (!rawQueryVec || rawQueryVec.length === 0) {
      res.status(502).json({ error: "Embedding API did not return a query vector." });
      return;
    }
    const queryUnit = normalizeVector(rawQueryVec);

    if (Array.isArray(customCandidates) && customCandidates.length > 0) {
      const cleaned = customCandidates
        .map((c) => (typeof c === "string" ? c.trim() : ""))
        .filter(Boolean)
        .slice(0, 30);
      if (cleaned.length === 0) {
        res.status(400).json({ error: "Custom candidate list contains no valid strings." });
        return;
      }

      const customMatches: Array<{
        id: string;
        category: "custom";
        title: string;
        subtitle: string;
        description: string;
        route: string;
        similarity: number;
        matchPercent: number;
      }> = [];
      const candConcurrency = 8;
      for (let i = 0; i < cleaned.length; i += candConcurrency) {
        const slice = cleaned.slice(i, i + candConcurrency);
        const vecs = await Promise.all(slice.map((text) => embedSingleText(ai, text)));
        slice.forEach((text, offset) => {
          const unit = vecs[offset];
          const sim = unit ? dotProduct(queryUnit, unit) : 0;
          customMatches.push({
            id: `custom-${i + offset}`,
            category: "custom",
            title: text,
            subtitle: "Custom Match Candidate",
            description: text,
            route: "/ai-lab",
            similarity: Number(sim.toFixed(4)),
            matchPercent: Math.max(0, Math.min(100, Math.round(((sim + 1) / 2) * 100))),
          });
        });
      }
      customMatches.sort((a, b) => b.similarity - a.similarity);
      const slicedCustom = customMatches.slice(0, Math.max(1, Math.min(20, Number(topK) || 8)));
      const translatedMap = await translateSearchResultsBatch(ai, slicedCustom, resolvedTargetLang, false);
      const localizedCustom = slicedCustom.map((item) => {
        const tr = translatedMap.get(item.id);
        return tr ? { ...item, ...tr } : item;
      });

      res.json({
        model: "gemini-embedding-2",
        mode: "custom",
        language: resolvedTargetLang,
        results: localizedCustom,
      });
      return;
    }

    const corpusIndex = await ensureCorpusIndex();
    const filtered =
      typeof categoryFilter === "string" && categoryFilter !== "all"
        ? corpusIndex.filter((item) => item.doc.category === categoryFilter)
        : corpusIndex;

    const ranked = filtered
      .map((entry) => {
        const similarity = dotProduct(queryUnit, entry.unitVector);
        return {
          ...entry.doc,
          similarity: Number(similarity.toFixed(4)),
          matchPercent: Math.max(0, Math.min(100, Math.round(Math.max(0, similarity) * 100))),
        };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, Math.max(1, Math.min(20, Number(topK) || 8)));

    const translatedMap = await translateSearchResultsBatch(ai, ranked, resolvedTargetLang, true);
    const localizedResults = ranked.map((item) => {
      const tr = translatedMap.get(item.id);
      return tr ? { ...item, ...tr } : item;
    });

    res.json({
      model: "gemini-embedding-2",
      mode: "corpus",
      language: resolvedTargetLang,
      corpusSize: corpusIndex.length,
      results: localizedResults,
    });
  } catch (err) {
    const parsed = parseServerGeminiError(err, "Failed to perform semantic search.", authMode);
    console.error("[Gemini EmbedSearch] Error:", parsed.message);
    if (parsed.quotaExceeded) {
      res.status(429).json(buildQuotaPayload(authMode));
      return;
    }
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
}

// ============================================================================
// 3. MULTI-TURN CHATBOT (gemini-4-hydrogen -> free gemini-3.5-flash-lite)
// ============================================================================
const CHAT_PERSONA_INSTRUCTIONS: Record<string, string> = {
  general:
    "Anda adalah Asisten Qurani IQRO QURAN yang ramah, berwawasan luas tentang Al-Qur'an, Iqro Jilid 1-6, Tajwid, Makhraj huruf, dan doa harian. Berikan jawaban akurat, terstruktur rapi, mudah dipahami pelajar dan guru, serta sertakan contoh tulisan Arab bila relevan.",
  tajwid:
    "Anda adalah Pembimbing Ahli Tajwid & Makharijul Huruf. Jelaskan hukum tajwid (Nun Sukun, Mim Sukun, Mad, Qalqalah, Makhraj Al-Halq/Al-Lisan/Ash-Shafatan/Al-Khayshum/Al-Jauf) dengan contoh huruf Arab, cara pelafalan praktis, dan kesalahan umum yang harus dihindari.",
  iqro:
    "Anda adalah Guru Iqro Sabar & Sistematis (Metode CBSA Jilid 1 sampai 6). Jelaskan langkah membaca langsung tanpa mengeja dengan ketukan pendek/panjang yang jelas dan berikan latihan bertahap bagi pemula maupun anak-anak.",
  tafsir:
    "Anda adalah Penjelas Kandungan Surah & Doa Al-Qur'an yang moderat dan berbasis sumber mu'tabar. Bantu pengguna memahami hikmah ayat, asbabun nuzul singkat, serta adab berdoa secara menyentuh dan membumi.",
};

export async function handleChatRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const {
      message,
      history = [],
      persona = "general",
      mode = "smart",
      language = "English",
      stream = true,
    } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Missing 'message' text." });
      return;
    }
    if (message.length > 16000) {
      res.status(400).json({ error: "Message exceeds maximum length (16000 characters)." });
      return;
    }

    const ai = getDefaultAi();
    const useFreeDirectly = mode === "fast" || (authMode === "google" && isPaidModelInCooldown());
    const selectedModel = useFreeDirectly ? "gemini-3.5-flash-lite" : "gemini-4-hydrogen";
    const thinkingLevel =
      selectedModel === "gemini-3.5-flash-lite"
        ? undefined
        : mode === "deep"
        ? ThinkingLevel.HIGH
        : ThinkingLevel.LOW;

    if (authMode === "guest" && selectedModel !== "gemini-3.5-flash-lite" && isPaidModelInCooldown()) {
      res.status(429).json(buildQuotaPayload("guest"));
      return;
    }

    const targetLang = String(language || "English").trim() || "English";
    const basePersona =
      CHAT_PERSONA_INSTRUCTIONS[String(persona)] || CHAT_PERSONA_INSTRUCTIONS.general;
    const systemInstruction = `${basePersona}\nIMPORTANT: Reply in ${targetLang}. All explanations, headings, bullet points, and guidance must be written naturally in ${targetLang}, while keeping Arabic Qur'an verses and Hijaiyah examples in their original Arabic script.`;

    const formattedHistory: Content[] = Array.isArray(history)
      ? history
          .filter(
            (item: any) =>
              item &&
              (item.role === "user" || item.role === "model") &&
              typeof item.text === "string" &&
              item.text.trim().length > 0
          )
          .slice(-20)
          .map((item: { role: "user" | "model"; text: string }) => ({
            role: item.role,
            parts: [{ text: item.text }],
          }))
      : [];

    const runChatModel = async (targetModel: string, lvl?: ThinkingLevel) => {
      const chat = ai.chats.create({
        model: targetModel,
        history: formattedHistory,
        config: {
          systemInstruction,
          ...(lvl ? { thinkingConfig: { thinkingLevel: lvl } } : {}),
        },
      });
      if (!stream) {
        const response = await chat.sendMessage({ message: message.trim() });
        return { text: response.text ?? "", model: targetModel };
      }

      // Open stream and pull first iterator step BEFORE flushing SSE headers so 429/503 fallback can run cleanly
      const streamResponse = await chat.sendMessageStream({ message: message.trim() });
      const iterator = streamResponse[Symbol.asyncIterator]();
      const firstStep = await iterator.next();

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();

      if (!firstStep.done && firstStep.value?.text) {
        res.write(`data: ${JSON.stringify({ text: firstStep.value.text, model: targetModel })}\n\n`);
      }

      while (true) {
        const step = await iterator.next();
        if (step.done) break;
        const text = step.value?.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text, model: targetModel })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true, model: targetModel })}\n\n`);
      res.end();
      return null;
    };

    try {
      const nonStreamResult = await runChatModel(selectedModel, thinkingLevel);
      if (nonStreamResult) {
        res.json(nonStreamResult);
      }
    } catch (primaryErr) {
      const parsedPrimary = parseServerGeminiError(primaryErr, "Chat error", authMode);
      if (parsedPrimary.quotaExceeded || parsedPrimary.status === 503) {
        if (parsedPrimary.quotaExceeded && selectedModel !== "gemini-3.5-flash-lite") {
          markPaidQuotaCooldown();
        }
        if (!res.headersSent) {
          if (authMode === "google" && selectedModel !== "gemini-3.5-flash-lite") {
            const fallbackResult = await runChatModel("gemini-3.5-flash-lite", undefined);
            if (fallbackResult) {
              res.json(fallbackResult);
            }
            return;
          }
          res.status(429).json(buildQuotaPayload(authMode));
          return;
        }
      }
      throw primaryErr;
    }
  } catch (err) {
    const parsed = parseServerGeminiError(err, "Failed to generate chat response.", authMode);
    console.error("[Gemini Chat] Error:", parsed.message);
    if (res.headersSent) {
      res.write(
        `data: ${JSON.stringify({
          error: parsed.message,
          code: parsed.quotaExceeded ? "QUOTA_LIMITED" : parsed.code,
          quotaExceeded: parsed.quotaExceeded,
          requiresGoogleLogin: parsed.quotaExceeded && authMode !== "google",
        })}\n\n`
      );
      res.end();
      return;
    }
    if (parsed.quotaExceeded) {
      res.status(429).json(buildQuotaPayload(authMode));
      return;
    }
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
}

// ============================================================================
// 4. SPEECH, TRANSLATION, RECITATION ANALYSIS & AUDIO TRANSCRIPTION
// ============================================================================
export async function handleSpeechRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const { text, voice = "Kore" } = req.body || {};
    if (!text || typeof text !== "string" || text.length > 8000) {
      res.status(400).json({ error: "Missing or invalid 'text' field (max 8000 characters)." });
      return;
    }

    if (!getEnvGeminiKey() || isCurrentGeminiKeyRejected()) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        message: "Gemini speech service unavailable; use Web Speech fallback.",
      });
      return;
    }

    const ai = getV1BetaAi();
    const response = await withGeminiRetry(() =>
      ai.models.generateContent({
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
      })
    );

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inlineData?.data) {
      res.status(502).json({ error: "No audio data received from Gemini API." });
      return;
    }

    res.json({
      audio: inlineData.data,
      mimeType: inlineData.mimeType || "audio/wav",
    });
  } catch (error: unknown) {
    const parsed = parseServerGeminiError(error, "Failed to generate speech.", authMode);
    if (markGeminiKeyRejectedIfApplicable(parsed)) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        errorCode: "GEMINI_KEY_UNAVAILABLE",
        message: parsed.message,
      });
      return;
    }
    if (isNetworkFetchError(error, parsed.message)) {
      console.warn("[Gemini] Speech service temporarily unreachable; using Web Speech fallback.");
      res.json({
        unavailable: true,
        reason: "GEMINI_NETWORK_UNAVAILABLE",
        errorCode: "GEMINI_NETWORK_UNAVAILABLE",
        message: "Gemini speech service unreachable; use Web Speech fallback.",
      });
      return;
    }
    console.error("Server Gemini speech error:", parsed.message);
    if (parsed.quotaExceeded) {
      res.status(429).json(buildQuotaPayload(authMode, { unavailable: true, reason: "QUOTA_LIMITED" }));
      return;
    }
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
}

export async function handleTranslateRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const { texts, targetLanguage } = req.body || {};
    if (!texts || typeof texts !== "object" || !targetLanguage || typeof targetLanguage !== "string") {
      res.status(400).json({ error: "Missing 'texts' object or 'targetLanguage' string." });
      return;
    }
    if (Object.keys(texts).length > 150) {
      res.status(400).json({ error: "Too many translation keys in one batch (max 150)." });
      return;
    }

    if (!getEnvGeminiKey() || isCurrentGeminiKeyRejected()) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        translations: null,
        message: "Translation API key unavailable; using bundled strings.",
      });
      return;
    }

    const ai = getV1BetaAi();
    const prompt = [
      `Translate the JSON object string values from their original language (typically Indonesian or English) into ${targetLanguage}.`,
      `Rules:`,
      `1. Maintain the exact JSON object structure and exact keys.`,
      `2. Keep any {{placeholder}} tokens intact without translating placeholder names.`,
      `3. NEVER translate Arabic script characters, Quran verses, Hijaiyah letters, or Arabic symbols — preserve them verbatim.`,
      `4. NEVER translate Arabic/Quranic/Iqro/Doa Latin phonetic reading/transliteration tokens (such as "A", "Ba", "Ta", "Tsa", "Ba-na", "Nā-sho-ro", "Fathah", "Kasrah", "Dhammah", "Fathatain", "Kasratain", "Dhammatain", "Sukun", "Qolqolah", "Tasydid", "Mad Ashli", "Tajwid", "Makhraj", "Ghunnah", "Istila'", "Al-Jalalayn", "Iqro", "Murotal", "Mushaf", "Surah", "Ayat", "Juz", "Tafsir") — keep those Islamic/phonetic terms accurately preserved while translating all surrounding UI labels, sentences, headings, and button texts naturally into ${targetLanguage}.`,
      `5. Return valid JSON only.`,
      `Input JSON: ${JSON.stringify(texts)}`,
    ].join("\n");

    const runTranslate = async (model: string, useLowThinking: boolean) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });

    if (isPaidModelInCooldown()) {
      res.status(429).json(
        buildQuotaPayload(authMode, {
          unavailable: true,
          translations: null,
        })
      );
      return;
    }

    let response;
    try {
      response = await runTranslate("gemini-3.5-flash-lite", false);
    } catch (primaryErr: unknown) {
      const parsedErr = parseServerGeminiError(primaryErr, "Translation error", authMode);
      if ((parsedErr.status === 429 || parsedErr.status === 503) && !isPaidModelInCooldown()) {
        try {
          response = await runTranslate("gemini-4-hydrogen", true);
        } catch (fallbackErr: unknown) {
          const parsedFallback = parseServerGeminiError(fallbackErr, "Translation error", authMode);
          if (parsedFallback.quotaExceeded) {
            markPaidQuotaCooldown();
          }
          throw fallbackErr;
        }
      } else {
        if (parsedErr.quotaExceeded) {
          markPaidQuotaCooldown();
        }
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
  } catch (error: unknown) {
    const parsed = parseServerGeminiError(error, "Failed to translate texts.", authMode);
    if (markGeminiKeyRejectedIfApplicable(parsed)) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        errorCode: "GEMINI_KEY_UNAVAILABLE",
        translations: null,
        message: parsed.message,
      });
      return;
    }
    if (isNetworkFetchError(error, parsed.message)) {
      console.warn("[Gemini] Translation service temporarily unreachable; using bundled strings.");
      res.json({
        unavailable: true,
        reason: "GEMINI_NETWORK_UNAVAILABLE",
        errorCode: "GEMINI_NETWORK_UNAVAILABLE",
        translations: null,
        message: "Translation service temporarily unreachable; using bundled strings.",
      });
      return;
    }
    if (parsed.quotaExceeded) {
      markPaidQuotaCooldown();
      console.warn(
        `[Gemini] Translation quota limited (${authMode}); returning graceful fallback signal.`
      );
      res.status(429).json(
        buildQuotaPayload(authMode, {
          unavailable: true,
          translations: null,
        })
      );
      return;
    }
    console.error("Server Gemini translation error:", parsed.message);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
}

export async function handleAnalyzeRecitationRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const {
      audioBase64,
      mimeType,
      textToAnalyze,
      languageHint = "Arabic",
      responseLanguage = "English",
    } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== "string" || !mimeType || typeof mimeType !== "string") {
      res.status(400).json({ error: "Missing 'audioBase64' or 'mimeType'." });
      return;
    }
    const mediaCheck = validateBase64Media(audioBase64, mimeType, "audio");
    if (!mediaCheck.ok) {
      res.status(mediaCheck.status).json({ error: mediaCheck.error });
      return;
    }

    if (!getEnvGeminiKey() || isCurrentGeminiKeyRejected()) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        errorCode: "GEMINI_KEY_UNAVAILABLE",
        message: "Gemini recitation analysis is currently unavailable; using local fallback.",
      });
      return;
    }

    const safeLang =
      typeof responseLanguage === "string" && /^[a-zA-Z ()/-]{2,40}$/.test(responseLanguage.trim())
        ? responseLanguage.trim()
        : "English";

    const ai = getV1BetaAi();
    const cleanMimeType = mediaCheck.cleanMimeType;

    const criteriaBlock = [
      `Strict Tajwid & Makhraj Evaluation Criteria:`,
      `1. Makhraj accuracy across the 5 main articulation zones: Al-Jauf (oral/throat cavity for Mad Alif, Waw, Ya), Al-Halq (deep, mid, upper throat), Al-Lisan (deep, mid, edges, and tip of tongue), Asy-Syafatan (two lips), and Al-Khaisyum (nasal cavity for Ghunnah).`,
      `2. Confused or swapped letter pairs (huruf yang sering tertukar): carefully check whether any letter sounds replaced or blurred with a nearby sound, especially ص/س/ث, ذ/ز/ظ, ض/د, ط/ت, ق/ك, ح/ه/خ, ع/ء, غ/خ, ش/س, ف/ب, and ر/ل.`,
      `3. Common articulation errors (lahn jali and lahn khafi): detect missing tafkhim/isti'la heaviness, bleeding nasalization onto oral letters, weak or missing ghunnah, dropped or exaggerated qalqalah, and incorrect sibilance (shafir) or spreading (tafasysyi).`,
      `4. Harakat perfection and Sifat Huruf: verify Fathah, Kasrah, Dhammah, Sukun, Tanwin, Tasydid, and Mad length balance, along with breath/airflow and pressure qualities (hams/jahr, syiddah/tawassuth/rakhawah, ithbaq/infitah, istithalah).`,
      `5. Fluency and recording clarity: assess pacing, breath control, pauses, and whether background noise or clipping limits precision.`,
      `6. Realistic, calibrated scoring: do NOT inflate scores. Give <65 if major letter swaps or clear lahn jali occur; 65-79 if noticeable makhraj, harakat, or madd mistakes occur; 80-89 for good recitation with minor corrections; 90-94 for very accurate recitation; 95-100 only for near-flawless articulation. Remind gently in feedback that AI supports practice and does not replace verification by a qualified Tajwid teacher.`,
    ].join(" ");

    const prompt = textToAnalyze
      ? `Listen carefully to the user's ${languageHint} recitation audio and compare it strictly against the target text: "${textToAnalyze}". ${criteriaBlock} Write all explanations in ${safeLang}. Return calibrated integer scores (0-100) for overall accuracy, makhraj, intonation, and fluency, concise per-aspect notes, any confused/swapped letters detected, any common lahn errors detected, harakat/mad notes, and concrete pronunciation correction tips.`
      : `Listen carefully to the user's ${languageHint} Quran recitation audio. ${criteriaBlock} Write all explanations in ${safeLang}. Return calibrated integer scores (0-100) for overall accuracy, makhraj, intonation, and fluency, concise per-aspect notes, any confused/swapped letters detected, any common lahn errors detected, harakat/mad notes, and concrete pronunciation correction tips.`;

    const buildParams = (model: string, useLowThinking: boolean) => ({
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
              description: `Constructive, realistic recitation feedback written in ${safeLang}, including a brief reminder that a qualified Tajwid teacher remains essential.`,
            },
            score: {
              type: Type.INTEGER,
              description: "Calibrated overall recitation accuracy score from 0 to 100.",
            },
            makhrajScore: {
              type: Type.INTEGER,
              description: "Calibrated makhraj (articulation point & sifat) accuracy score from 0 to 100.",
            },
            intonationScore: {
              type: Type.INTEGER,
              description: "Calibrated intonation (harakat perfection, tartil tone & madd balance) score from 0 to 100.",
            },
            fluencyScore: {
              type: Type.INTEGER,
              description: "Calibrated fluency (smoothness, rhythm, pacing & clarity) score from 0 to 100.",
            },
            makhrajFeedback: {
              type: Type.STRING,
              description: `Brief evaluation of makhraj articulation and sifat huruf in ${safeLang}.`,
            },
            intonationFeedback: {
              type: Type.STRING,
              description: `Brief evaluation of harakat perfection, intonation, and madd in ${safeLang}.`,
            },
            fluencyFeedback: {
              type: Type.STRING,
              description: `Brief evaluation of fluency, rhythm, and recording clarity in ${safeLang}.`,
            },
            confusedLetters: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: `List of confused or swapped letter pairs detected (e.g. 'س vs ص: ...'), written briefly in ${safeLang}. Return empty array if none detected.`,
            },
            commonErrors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: `List of specific articulation or lahn errors observed in ${safeLang}. Return empty array if none observed.`,
            },
            harakatNotes: {
              type: Type.STRING,
              description: `Concise note on Fathah, Kasrah, Dhammah, Sukun, Tanwin, Tasydid, and Mad accuracy in ${safeLang}.`,
            },
            pronunciationTips: {
              type: Type.STRING,
              description: `Actionable, step-by-step articulator correction tip for the learner in ${safeLang}.`,
            },
          },
          required: ["feedback", "score", "makhrajScore", "intonationScore", "fluencyScore"],
        },
      },
    });

    if (authMode === "guest" && isPaidModelInCooldown()) {
      res.status(429).json(buildQuotaPayload("guest", { feedback: buildQuotaErrorMessage("guest") }));
      return;
    }

    let analysisResponse;
    if (authMode === "google" && isPaidModelInCooldown()) {
      analysisResponse = await withGeminiRetry(
        () => ai.models.generateContent(buildParams("gemini-3.5-flash-lite", false)),
        2
      );
    } else {
      try {
        analysisResponse = await withGeminiRetry(
          () => ai.models.generateContent(buildParams("gemini-4-hydrogen", true)),
          2
        );
      } catch (primaryErr: unknown) {
        const parsedPrimary = parseServerGeminiError(primaryErr, "Recitation error", authMode);
        if (parsedPrimary.quotaExceeded || parsedPrimary.status === 503) {
          if (parsedPrimary.quotaExceeded) markPaidQuotaCooldown();
          if (authMode === "google") {
            analysisResponse = await withGeminiRetry(
              () => ai.models.generateContent(buildParams("gemini-3.5-flash-lite", false)),
              2
            );
          } else {
            res.status(429).json(buildQuotaPayload("guest", { feedback: buildQuotaErrorMessage("guest") }));
            return;
          }
        } else {
          throw primaryErr;
        }
      }
    }

    const rawJson = (analysisResponse.text ?? "{}").replace(/^```json\s*|```\s*$/g, "").trim();
    const parsed = JSON.parse(rawJson);
    const feedback = typeof parsed.feedback === "string" ? parsed.feedback : "Recitation analysis completed.";
    const clampPct = (val: unknown): number | undefined =>
      typeof val === "number" && Number.isFinite(val) ? Math.max(0, Math.min(100, Math.round(val))) : undefined;
    const cleanStringList = (val: unknown, maxItems = 6): string[] | undefined => {
      if (!Array.isArray(val)) return undefined;
      const items = val
        .filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
        .map((entry) => entry.trim().slice(0, 220))
        .slice(0, maxItems);
      return items.length > 0 ? items : undefined;
    };
    const score = clampPct(parsed.score);
    const makhrajScore = clampPct(parsed.makhrajScore) ?? score;
    const intonationScore = clampPct(parsed.intonationScore) ?? score;
    const fluencyScore = clampPct(parsed.fluencyScore) ?? score;
    const makhrajFeedback = typeof parsed.makhrajFeedback === "string" ? parsed.makhrajFeedback : undefined;
    const intonationFeedback = typeof parsed.intonationFeedback === "string" ? parsed.intonationFeedback : undefined;
    const fluencyFeedback = typeof parsed.fluencyFeedback === "string" ? parsed.fluencyFeedback : undefined;
    const confusedLetters = cleanStringList(parsed.confusedLetters);
    const commonErrors = cleanStringList(parsed.commonErrors);
    const harakatNotes =
      typeof parsed.harakatNotes === "string" && parsed.harakatNotes.trim().length > 0
        ? parsed.harakatNotes.trim().slice(0, 400)
        : undefined;
    const pronunciationTips =
      typeof parsed.pronunciationTips === "string" && parsed.pronunciationTips.trim().length > 0
        ? parsed.pronunciationTips.trim().slice(0, 450)
        : undefined;

    let modelAudio: string | undefined;
    if (textToAnalyze && typeof textToAnalyze === "string") {
      try {
        const ttsResponse = await withGeminiRetry(() =>
          ai.models.generateContent({
            model: "gemini-3.8-flash-lite-tts",
            contents: [{ role: "user", parts: [{ text: textToAnalyze }] }],
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Kore" },
                },
              },
            },
          })
        );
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
      makhrajScore,
      intonationScore,
      fluencyScore,
      makhrajFeedback,
      intonationFeedback,
      fluencyFeedback,
      confusedLetters,
      commonErrors,
      harakatNotes,
      pronunciationTips,
      modelAudio,
    });
  } catch (error: unknown) {
    const parsed = parseServerGeminiError(error, "Failed to analyze recitation.", authMode);
    if (markGeminiKeyRejectedIfApplicable(parsed)) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        errorCode: "GEMINI_KEY_UNAVAILABLE",
        message: parsed.message,
      });
      return;
    }
    console.error("Server Gemini recitation analysis error:", parsed.message);
    if (parsed.quotaExceeded) {
      markPaidQuotaCooldown();
      res.status(429).json(buildQuotaPayload(authMode, { feedback: parsed.message }));
      return;
    }
    res.status(parsed.status).json({
      feedback: parsed.message,
      quotaExceeded: false,
      error: parsed.message,
      code: parsed.code,
    });
  }
}

export async function handleTranscribeRequest(req: ApiRequest, res: ApiResponse) {
  const authCheck = await resolveVerifiedGeminiAuth(req, req.body?.authMode);
  if (!authCheck.ok) {
    res.status(authCheck.status).json({ error: authCheck.error, code: authCheck.code });
    return;
  }
  const authMode = authCheck.authMode;
  try {
    const { audioBase64, mimeType, languageHint } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== "string" || !mimeType || typeof mimeType !== "string") {
      res.status(400).json({ error: "Missing 'audioBase64' or 'mimeType'." });
      return;
    }
    const mediaCheck = validateBase64Media(audioBase64, mimeType, "audio");
    if (!mediaCheck.ok) {
      res.status(mediaCheck.status).json({ error: mediaCheck.error });
      return;
    }

    if (!getEnvGeminiKey() || isCurrentGeminiKeyRejected()) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        errorCode: "GEMINI_KEY_UNAVAILABLE",
        transcription: null,
        message: "Gemini transcription is currently unavailable; using browser fallback.",
      });
      return;
    }

    const ai = getV1BetaAi();
    const cleanMimeType = mediaCheck.cleanMimeType;
    const prompt = languageHint
      ? `Transcribe this ${languageHint} audio accurately. Output only the transcribed text.`
      : "Transcribe this audio accurately. Output only the transcribed text.";

    const runTranscribe = (model: string) =>
      withGeminiRetry(() =>
        ai.models.generateContent({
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
        })
      );

    if (authMode === "guest" && isPaidModelInCooldown()) {
      res.status(429).json(buildQuotaPayload("guest", { transcription: null }));
      return;
    }

    let response;
    if (authMode === "google" && isPaidModelInCooldown()) {
      response = await runTranscribe("gemini-3.5-flash-lite");
    } else {
      try {
        response = await runTranscribe("gemini-3.5-transcribe");
      } catch (primaryErr: unknown) {
        const parsedPrimary = parseServerGeminiError(primaryErr, "Transcription error", authMode);
        if (parsedPrimary.quotaExceeded || parsedPrimary.status === 503) {
          if (parsedPrimary.quotaExceeded) markPaidQuotaCooldown();
          if (authMode === "google") {
            response = await runTranscribe("gemini-3.5-flash-lite");
          } else {
            res.status(429).json(buildQuotaPayload("guest", { transcription: null }));
            return;
          }
        } else {
          throw primaryErr;
        }
      }
    }

    const transcription = (response.text ?? "").trim();
    res.json({ transcription });
  } catch (error: unknown) {
    const parsed = parseServerGeminiError(error, "Failed to transcribe audio.", authMode);
    if (markGeminiKeyRejectedIfApplicable(parsed)) {
      res.json({
        unavailable: true,
        reason: "GEMINI_KEY_UNAVAILABLE",
        errorCode: "GEMINI_KEY_UNAVAILABLE",
        transcription: null,
        message: parsed.message,
      });
      return;
    }
    console.error("Server Gemini transcription error:", parsed.message);
    if (parsed.quotaExceeded) {
      markPaidQuotaCooldown();
      res.status(429).json(buildQuotaPayload(authMode, { transcription: null }));
      return;
    }
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
}

// ============================================================================
// 5. WEBSOCKET LIVE BRIDGES:
//    - /api/gemini/live (gemini-4-live)
//    - /api/gemini/live-translate (gemini-4-live-translate)
//    - /api/gemini/live-transcribe (gemini-3.5-transcribe-live)
// ============================================================================
export function setupLiveAudioWebSockets(
  server: import("http").Server,
  isKeyRejectedFn: () => boolean,
  markKeyRejectedFn: (parsed: { status: number; code?: string; message: string }) => boolean
) {
  const liveWss = new WebSocketServer({ noServer: true });
  const translateWss = new WebSocketServer({ noServer: true });
  const transcribeWss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const pathname = new URL(request.url || "", "http://localhost").pathname;
    if (pathname === "/api/gemini/live") {
      liveWss.handleUpgrade(request, socket, head, (ws) => {
        liveWss.emit("connection", ws, request);
      });
    } else if (pathname === "/api/gemini/live-translate") {
      translateWss.handleUpgrade(request, socket, head, (ws) => {
        translateWss.emit("connection", ws, request);
      });
    } else if (pathname === "/api/gemini/live-transcribe") {
      transcribeWss.handleUpgrade(request, socket, head, (ws) => {
        transcribeWss.emit("connection", ws, request);
      });
    }
  });

  // --- A. Voice Conversation (gemini-4-live) ---
  liveWss.on("connection", (clientWs) => {
    let liveSession: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;
    let isConnecting = false;
    let isClosed = false;
    let sessionAuthMode: GeminiAuthMode = "guest";

    const cleanup = () => {
      isClosed = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch (e) {
          console.error("Error closing Live session:", e);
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
          if (typeof msg.token === "string" && msg.token.trim()) {
            const verified = await verifyGeminiCallerToken(msg.token.trim());
            if (!verified.valid) {
              sendWs(clientWs, {
                type: "error",
                code: "INVALID_OR_EXPIRED_TOKEN",
                message: "Authentication token is invalid or expired.",
              });
              isConnecting = false;
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close(1008, "Unauthorized");
              }
              return;
            }
            sessionAuthMode = "google";
          } else if (msg.authMode === "google") {
            sendWs(clientWs, {
              type: "error",
              code: "AUTH_TOKEN_REQUIRED",
              message: "Verified authentication token is required.",
            });
            isConnecting = false;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1008, "Unauthorized");
            }
            return;
          } else {
            sessionAuthMode = "guest";
          }

          if (!getEnvGeminiKey() || isKeyRejectedFn()) {
            sendWs(clientWs, {
              type: "fallback",
              code: "GEMINI_KEY_UNAVAILABLE",
              message: "Gemini Live API unavailable; switching to local recorder.",
            });
            isConnecting = false;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1000, "Fallback to local recorder");
            }
            return;
          }

          try {
            const liveAi = getV1BetaAi();
            const thinkingLevel =
              msg.thinkingLevel === "LOW"
                ? ThinkingLevel.LOW
                : msg.thinkingLevel === "HIGH"
                ? ThinkingLevel.HIGH
                : undefined;

            const selectedVoice =
              typeof msg.voiceName === "string" && msg.voiceName.trim() && msg.voiceName !== "mirror"
                ? msg.voiceName.trim()
                : undefined;

            const session = await liveAi.live.connect({
              model: "gemini-4-live",
              config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                ...(selectedVoice
                  ? {
                      speechConfig: {
                        voiceConfig: {
                          prebuiltVoiceConfig: { voiceName: selectedVoice },
                        },
                      },
                    }
                  : {}),
                ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
                ...(msg.systemInstruction ? { systemInstruction: String(msg.systemInstruction) } : {}),
              },
              callbacks: {
                onopen: () => {
                  sendWs(clientWs, { type: "ready", model: "gemini-4-live" });
                },
                onmessage: (message: LiveServerMessage) => {
                  if (isClosed) return;
                  const content = message.serverContent;
                  if (content?.inputTranscription?.text) {
                    sendWs(clientWs, {
                      type: "inputTranscription",
                      text: content.inputTranscription.text,
                    });
                  }
                  if (content?.outputTranscription?.text) {
                    sendWs(clientWs, {
                      type: "outputTranscription",
                      text: content.outputTranscription.text,
                    });
                  }
                  for (const part of content?.modelTurn?.parts ?? []) {
                    if (part.inlineData?.data) {
                      sendWs(clientWs, {
                        type: "audio",
                        data: part.inlineData.data,
                      });
                    }
                  }
                  if (content?.interrupted) {
                    sendWs(clientWs, { type: "interrupted" });
                  }
                  if (content?.turnComplete) {
                    sendWs(clientWs, { type: "turnComplete" });
                  }
                },
                onerror: (err: unknown) => {
                  const parsed = parseServerGeminiError(err, "Gemini Live API error.", sessionAuthMode);
                  if (markKeyRejectedFn(parsed)) {
                    sendWs(clientWs, {
                      type: "fallback",
                      code: "GEMINI_KEY_UNAVAILABLE",
                      message: parsed.message,
                    });
                  } else if (parsed.quotaExceeded) {
                    markPaidQuotaCooldown();
                    sendWs(clientWs, {
                      type: "error",
                      code: "QUOTA_LIMITED",
                      quotaExceeded: true,
                      requiresGoogleLogin: sessionAuthMode !== "google",
                      message: parsed.message,
                    });
                  } else {
                    console.error("[Live 4] Session error:", parsed.message);
                    sendWs(clientWs, { type: "error", message: parsed.message });
                  }
                  cleanup();
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close(1000, "Session ended");
                  }
                },
                onclose: () => {
                  if (!isClosed) {
                    sendWs(clientWs, { type: "closed" });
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
              sendWs(clientWs, { type: "ready", model: "gemini-4-live" });
            }
          } catch (err) {
            const parsed = parseServerGeminiError(err, "Failed to connect to Gemini Live API.", sessionAuthMode);
            if (markKeyRejectedFn(parsed)) {
              sendWs(clientWs, {
                type: "fallback",
                code: "GEMINI_KEY_UNAVAILABLE",
                message: parsed.message,
              });
            } else if (parsed.quotaExceeded) {
              markPaidQuotaCooldown();
              sendWs(clientWs, {
                type: "error",
                code: "QUOTA_LIMITED",
                quotaExceeded: true,
                requiresGoogleLogin: sessionAuthMode !== "google",
                message: parsed.message,
              });
            } else {
              console.error("[Live 4] Connect error:", parsed.message);
              sendWs(clientWs, { type: "error", message: parsed.message });
            }
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1000, "Session ended");
            }
          } finally {
            isConnecting = false;
          }
        } else if (msg.type === "audio" && msg.data && liveSession) {
          liveSession.sendRealtimeInput({
            audio: { data: msg.data, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "stop") {
          cleanup();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        }
      } catch (err) {
        console.error("[Live 4] Message error:", err);
      }
    });

    clientWs.on("close", cleanup);
    clientWs.on("error", cleanup);
  });

  // --- B. Live Speech-to-Speech Translation (gemini-4-live-translate) ---
  translateWss.on("connection", (clientWs) => {
    let translateSession: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;
    let isConnecting = false;
    let isClosed = false;
    let sessionAuthMode: GeminiAuthMode = "guest";

    const cleanup = () => {
      isClosed = true;
      if (translateSession) {
        try {
          translateSession.close();
        } catch (e) {
          console.error("Error closing Live Translate session:", e);
        }
        translateSession = null;
      }
    };

    clientWs.on("message", async (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString());
        if (msg.type === "start") {
          if (translateSession || isConnecting) return;
          isConnecting = true;
          if (typeof msg.token === "string" && msg.token.trim()) {
            const verified = await verifyGeminiCallerToken(msg.token.trim());
            if (!verified.valid) {
              sendWs(clientWs, {
                type: "error",
                code: "INVALID_OR_EXPIRED_TOKEN",
                message: "Authentication token is invalid or expired.",
              });
              isConnecting = false;
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close(1008, "Unauthorized");
              }
              return;
            }
            sessionAuthMode = "google";
          } else if (msg.authMode === "google") {
            sendWs(clientWs, {
              type: "error",
              code: "AUTH_TOKEN_REQUIRED",
              message: "Verified authentication token is required.",
            });
            isConnecting = false;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1008, "Unauthorized");
            }
            return;
          } else {
            sessionAuthMode = "guest";
          }

          if (!getEnvGeminiKey() || isKeyRejectedFn()) {
            sendWs(clientWs, {
              type: "error",
              code: "QUOTA_LIMITED",
              quotaExceeded: true,
              requiresGoogleLogin: sessionAuthMode !== "google",
              message: buildQuotaErrorMessage(sessionAuthMode),
            });
            isConnecting = false;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1000, "Service unavailable");
            }
            return;
          }

          try {
            const liveAi = getV1BetaAi();
            const targetLanguageCode =
              typeof msg.targetLanguageCode === "string" && msg.targetLanguageCode.trim()
                ? msg.targetLanguageCode.trim()
                : "en";
            const voiceName =
              typeof msg.voiceName === "string" && msg.voiceName.trim() && msg.voiceName !== "mirror"
                ? msg.voiceName.trim()
                : undefined;

            const session = await liveAi.live.connect({
              model: "gemini-4-live-translate",
              config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                translationConfig: {
                  targetLanguageCode,
                  echoTargetLanguage: false,
                },
                ...(voiceName
                  ? {
                      speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName } },
                      },
                    }
                  : {}),
              },
              callbacks: {
                onopen: () => {
                  sendWs(clientWs, { type: "ready", model: "gemini-4-live-translate" });
                },
                onmessage: (message: LiveServerMessage) => {
                  if (isClosed) return;
                  const content = message.serverContent;
                  if (content?.inputTranscription?.text) {
                    sendWs(clientWs, {
                      type: "inputTranscript",
                      text: content.inputTranscription.text,
                    });
                  }
                  if (content?.outputTranscription?.text) {
                    sendWs(clientWs, {
                      type: "outputTranscript",
                      text: content.outputTranscription.text,
                    });
                  }
                  for (const part of content?.modelTurn?.parts ?? []) {
                    if (part.inlineData?.data) {
                      sendWs(clientWs, {
                        type: "audio",
                        data: part.inlineData.data,
                      });
                    }
                  }
                  if (content?.interrupted) {
                    sendWs(clientWs, { type: "interrupted" });
                  }
                  if (content?.turnComplete) {
                    sendWs(clientWs, { type: "turnComplete" });
                  }
                },
                onerror: (err: unknown) => {
                  const parsed = parseServerGeminiError(err, "Live translation error.", sessionAuthMode);
                  markKeyRejectedFn(parsed);
                  if (parsed.quotaExceeded) markPaidQuotaCooldown();
                  console.error("[Live Translate] Error:", parsed.message);
                  sendWs(clientWs, {
                    type: "error",
                    code: parsed.quotaExceeded ? "QUOTA_LIMITED" : parsed.code,
                    quotaExceeded: parsed.quotaExceeded,
                    requiresGoogleLogin: parsed.quotaExceeded && sessionAuthMode !== "google",
                    message: parsed.message,
                  });
                  cleanup();
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close(1000, "Session ended");
                  }
                },
                onclose: () => {
                  if (!isClosed) {
                    sendWs(clientWs, { type: "closed" });
                    if (clientWs.readyState === WebSocket.OPEN) {
                      clientWs.close();
                    }
                  }
                  translateSession = null;
                },
              },
            });

            if (isClosed) {
              session.close();
            } else {
              translateSession = session;
              sendWs(clientWs, { type: "ready", model: "gemini-4-live-translate" });
            }
          } catch (err) {
            const parsed = parseServerGeminiError(err, "Failed to start Live Translate session.", sessionAuthMode);
            markKeyRejectedFn(parsed);
            if (parsed.quotaExceeded) markPaidQuotaCooldown();
            console.error("[Live Translate] Connect error:", parsed.message);
            sendWs(clientWs, {
              type: "error",
              code: parsed.quotaExceeded ? "QUOTA_LIMITED" : parsed.code,
              quotaExceeded: parsed.quotaExceeded,
              requiresGoogleLogin: parsed.quotaExceeded && sessionAuthMode !== "google",
              message: parsed.message,
            });
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1000, "Session ended");
            }
          } finally {
            isConnecting = false;
          }
        } else if (msg.type === "audio" && msg.data && translateSession) {
          translateSession.sendRealtimeInput({
            audio: { data: msg.data, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "stop") {
          cleanup();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        }
      } catch (err) {
        console.error("[Live Translate] Message error:", err);
      }
    });

    clientWs.on("close", cleanup);
    clientWs.on("error", cleanup);
  });

  // --- C. Live Speech-to-Text Transcription (gemini-3.5-transcribe-live) ---
  transcribeWss.on("connection", (clientWs) => {
    let transcribeSession: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;
    let isConnecting = false;
    let isClosed = false;
    let sessionAuthMode: GeminiAuthMode = "guest";

    const cleanup = () => {
      isClosed = true;
      if (transcribeSession) {
        try {
          transcribeSession.close();
        } catch (e) {
          console.error("Error closing Live Transcribe session:", e);
        }
        transcribeSession = null;
      }
    };

    clientWs.on("message", async (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString());
        if (msg.type === "start") {
          if (transcribeSession || isConnecting) return;
          isConnecting = true;
          if (typeof msg.token === "string" && msg.token.trim()) {
            const verified = await verifyGeminiCallerToken(msg.token.trim());
            if (!verified.valid) {
              sendWs(clientWs, {
                type: "error",
                code: "INVALID_OR_EXPIRED_TOKEN",
                message: "Authentication token is invalid or expired.",
              });
              isConnecting = false;
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close(1008, "Unauthorized");
              }
              return;
            }
            sessionAuthMode = "google";
          } else if (msg.authMode === "google") {
            sendWs(clientWs, {
              type: "error",
              code: "AUTH_TOKEN_REQUIRED",
              message: "Verified authentication token is required.",
            });
            isConnecting = false;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1008, "Unauthorized");
            }
            return;
          } else {
            sessionAuthMode = "guest";
          }

          if (!getEnvGeminiKey() || isKeyRejectedFn()) {
            sendWs(clientWs, {
              type: "fallback",
              code: "GEMINI_KEY_UNAVAILABLE",
              message: "Live cloud transcription unavailable.",
            });
            isConnecting = false;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1000, "Fallback to local speech recognition");
            }
            return;
          }

          try {
            const liveAi = getV1BetaAi();
            const languageCodes =
              Array.isArray(msg.languageCodes) && msg.languageCodes.length > 0
                ? msg.languageCodes.filter((c: unknown) => typeof c === "string" && c.trim().length > 0)
                : [];

            const session = await liveAi.live.connect({
              model: "gemini-3.5-transcribe-live",
              config: {
                responseModalities: [Modality.TEXT],
                inputAudioTranscription: {
                  languageCodes,
                },
              },
              callbacks: {
                onopen: () => {
                  sendWs(clientWs, { type: "ready", model: "gemini-3.5-transcribe-live" });
                },
                onmessage: (message: LiveServerMessage) => {
                  if (isClosed) return;
                  const content = message.serverContent;
                  if (content?.interimInputTranscription?.text) {
                    sendWs(clientWs, {
                      type: "interimTranscript",
                      text: content.interimInputTranscription.text,
                    });
                  }
                  if (content?.inputTranscription?.text) {
                    sendWs(clientWs, {
                      type: "transcript",
                      text: content.inputTranscription.text,
                    });
                  }
                },
                onerror: (err: unknown) => {
                  const parsed = parseServerGeminiError(err, "Live transcription error.", sessionAuthMode);
                  if (markKeyRejectedFn(parsed)) {
                    sendWs(clientWs, {
                      type: "fallback",
                      code: "GEMINI_KEY_UNAVAILABLE",
                      message: parsed.message,
                    });
                  } else if (parsed.quotaExceeded) {
                    markPaidQuotaCooldown();
                    sendWs(clientWs, {
                      type: "error",
                      code: "QUOTA_LIMITED",
                      quotaExceeded: true,
                      requiresGoogleLogin: sessionAuthMode !== "google",
                      message: parsed.message,
                    });
                  } else {
                    console.error("[Live Transcribe] Error:", parsed.message);
                    sendWs(clientWs, { type: "error", message: parsed.message });
                  }
                  cleanup();
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close(1000, "Session ended");
                  }
                },
                onclose: () => {
                  if (!isClosed) {
                    sendWs(clientWs, { type: "closed" });
                    if (clientWs.readyState === WebSocket.OPEN) {
                      clientWs.close();
                    }
                  }
                  transcribeSession = null;
                },
              },
            });

            if (isClosed) {
              session.close();
            } else {
              transcribeSession = session;
              sendWs(clientWs, { type: "ready", model: "gemini-3.5-transcribe-live" });
            }
          } catch (err) {
            const parsed = parseServerGeminiError(err, "Failed to start live transcription.", sessionAuthMode);
            if (markKeyRejectedFn(parsed)) {
              sendWs(clientWs, {
                type: "fallback",
                code: "GEMINI_KEY_UNAVAILABLE",
                message: parsed.message,
              });
            } else if (parsed.quotaExceeded) {
              markPaidQuotaCooldown();
              sendWs(clientWs, {
                type: "error",
                code: "QUOTA_LIMITED",
                quotaExceeded: true,
                requiresGoogleLogin: sessionAuthMode !== "google",
                message: parsed.message,
              });
            } else {
              console.error("[Live Transcribe] Connect error:", parsed.message);
              sendWs(clientWs, { type: "error", message: parsed.message });
            }
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close(1000, "Session ended");
            }
          } finally {
            isConnecting = false;
          }
        } else if (msg.type === "audio" && msg.data && transcribeSession) {
          transcribeSession.sendRealtimeInput({
            audio: { data: msg.data, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "stop") {
          cleanup();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        }
      } catch (err) {
        console.error("[Live Transcribe] Message error:", err);
      }
    });

    clientWs.on("close", cleanup);
    clientWs.on("error", cleanup);
  });
}
