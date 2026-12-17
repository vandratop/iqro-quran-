import type { GeminiAuthMode } from "../utils/authHelpers";
import { buildGeminiRequestHeaders } from "../utils/geminiAuthHeaders";

export type ChatMode = "smart" | "deep" | "fast";
export type ChatPersona = "general" | "tajwid" | "iqro" | "tafsir";

export interface ChatHistoryTurn {
  role: "user" | "model";
  text: string;
}

export interface DecisionQuestionInput {
  type: "noul" | "choice" | "score";
  instructions: string;
  criteria?:
    | Record<string, string>
    | string[]
    | { true_description?: string; false_description?: string };
}

export interface DecisionAnswerResult {
  type: "noul" | "choice" | "score";
  noul?: number;
  choice?: string;
  score?: number;
  confidence?: number;
  probabilities?: Record<string, number>;
  legend?: Record<string, string>;
}

export interface EmbedSearchResult {
  id: string;
  category: "surah" | "iqro" | "tajwid" | "makhraj" | "doa" | "custom";
  title: string;
  subtitle: string;
  description: string;
  arabic?: string;
  route: string;
  similarity: number;
  matchPercent: number;
}

export class GeminiApiError extends Error {
  status?: number;
  code?: string;
  quotaExceeded?: boolean;
  requiresGoogleLogin?: boolean;

  constructor(
    message: string,
    opts?: {
      status?: number;
      code?: string;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
    }
  ) {
    super(message);
    this.name = "GeminiApiError";
    this.status = opts?.status;
    this.code = opts?.code;
    this.quotaExceeded = opts?.quotaExceeded;
    this.requiresGoogleLogin = opts?.requiresGoogleLogin;
  }
}

function isQuotaTextOrStatus(status: number, code?: string, msg?: string): boolean {
  if (
    status === 429 ||
    code === "QUOTA_LIMITED" ||
    code === "RESOURCE_EXHAUSTED" ||
    code === "GEMINI_KEY_MISSING" ||
    code === "GEMINI_KEY_UNAVAILABLE" ||
    code === "PERMISSION_DENIED"
  ) {
    return true;
  }
  return /\b429\b|quota|resource_exhausted|rate[\s_-]?limit|too many requests|exhausted|gemini_api_key|settings\s*>\s*secrets|permission_denied|not configured/i.test(
    msg || ""
  );
}

async function parseApiError(response: Response, fallback: string): Promise<GeminiApiError> {
  const raw = await response.text().catch(() => "");
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("<")) {
    const quota = response.status === 429 || response.status === 503;
    return new GeminiApiError(
      quota ? "Quota is currently limited, please try again." : fallback,
      {
        status: response.status,
        code: quota ? "QUOTA_LIMITED" : undefined,
        quotaExceeded: quota,
      }
    );
  }
  try {
    const parsed = JSON.parse(trimmed) as {
      error?: string | { message?: string; code?: number; status?: string };
      message?: string;
      code?: string;
      quotaExceeded?: boolean;
      requiresGoogleLogin?: boolean;
    };
    const msgRaw =
      (typeof parsed?.error === "object" ? parsed.error?.message : parsed?.error) ||
      parsed?.message ||
      "";
    const msg = typeof msgRaw === "string" ? msgRaw.trim() : "";
    const code =
      typeof parsed?.code === "string"
        ? parsed.code
        : typeof parsed?.error === "object" && typeof parsed.error?.status === "string"
        ? parsed.error.status
        : undefined;
    const quotaExceeded =
      Boolean(parsed?.quotaExceeded) || isQuotaTextOrStatus(response.status, code, msg);
    const cleanMsg =
      !msg || msg.startsWith("{") || /\b429\b|gemini_api_key|settings\s*>\s*secrets|permission_denied/i.test(msg)
        ? quotaExceeded
          ? "Quota is currently limited, please try again."
          : fallback
        : msg;
    return new GeminiApiError(cleanMsg, {
      status: response.status,
      code: quotaExceeded ? "QUOTA_LIMITED" : code,
      quotaExceeded,
      requiresGoogleLogin: Boolean(parsed?.requiresGoogleLogin),
    });
  } catch {
    const quota = isQuotaTextOrStatus(response.status, undefined, trimmed);
    return new GeminiApiError(
      quota || trimmed.startsWith("{")
        ? quota
          ? "Quota is currently limited, please try again."
          : fallback
        : trimmed.slice(0, 180),
      {
        status: response.status,
        code: quota ? "QUOTA_LIMITED" : undefined,
        quotaExceeded: quota,
      }
    );
  }
}

export async function streamGeminiChat(
  params: {
    message: string;
    history: ChatHistoryTurn[];
    persona: ChatPersona;
    mode: ChatMode;
    language: string;
    authMode?: GeminiAuthMode;
  },
  onChunk: (partialText: string, model: string) => void,
  signal?: AbortSignal
): Promise<{ fullText: string; model: string }> {
  const { headers, hasToken } = await buildGeminiRequestHeaders();
  const resolvedAuthMode: GeminiAuthMode =
    hasToken && params.authMode === "google" ? "google" : "guest";
  const response = await fetch("/api/gemini/chat", {
    method: "POST",
    headers,
    body: JSON.stringify({ ...params, authMode: resolvedAuthMode, stream: true }),
    signal,
  });

  if (!response.ok) {
    throw await parseApiError(response, "Failed to reach AI Chatbot");
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("Streaming response is unavailable in this browser.");
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let accumulated = "";
  let activeModel = params.mode === "fast" ? "gemini-3.5-flash-lite" : "gemini-4-hydrogen";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIdx = buffer.indexOf("\n\n");
    while (sepIdx !== -1) {
      const eventBlock = buffer.slice(0, sepIdx);
      buffer = buffer.slice(sepIdx + 2);
      sepIdx = buffer.indexOf("\n\n");

      for (const line of eventBlock.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const payloadStr = line.slice(5).trim();
        if (!payloadStr) continue;
        const parsed = JSON.parse(payloadStr) as {
          text?: string;
          done?: boolean;
          error?: string;
          code?: string;
          quotaExceeded?: boolean;
          requiresGoogleLogin?: boolean;
          model?: string;
        };
        if (parsed.error) {
          throw new GeminiApiError(parsed.error, {
            code: parsed.code,
            quotaExceeded: Boolean(parsed.quotaExceeded) || isQuotaTextOrStatus(0, parsed.code, parsed.error),
            requiresGoogleLogin: Boolean(parsed.requiresGoogleLogin),
          });
        }
        if (parsed.model) {
          activeModel = parsed.model;
        }
        if (parsed.text) {
          accumulated += parsed.text;
          onChunk(accumulated, activeModel);
        }
      }
    }
  }

  return { fullText: accumulated, model: activeModel };
}

export async function runGeminiDecisions(params: {
  input: string | Array<{ type: string; text?: string }>;
  questions: Record<string, DecisionQuestionInput>;
  authMode?: GeminiAuthMode;
}): Promise<{ model: string; answers: Record<string, DecisionAnswerResult> }> {
  const { headers, hasToken } = await buildGeminiRequestHeaders();
  const resolvedAuthMode: GeminiAuthMode =
    hasToken && params.authMode === "google" ? "google" : "guest";
  const response = await fetch("/api/gemini/decisions", {
    method: "POST",
    headers,
    body: JSON.stringify({ ...params, authMode: resolvedAuthMode }),
  });
  if (!response.ok) {
    throw await parseApiError(response, "Decisions API request failed");
  }
  return response.json();
}

export async function runSemanticEmbedSearch(params: {
  queryText?: string;
  imageBase64?: string;
  imageMimeType?: string;
  audioBase64?: string;
  audioMimeType?: string;
  categoryFilter?: string;
  customCandidates?: string[];
  topK?: number;
  targetLanguage?: string;
  authMode?: GeminiAuthMode;
}): Promise<{
  model: string;
  mode: "corpus" | "custom";
  language?: string;
  corpusSize?: number;
  results: EmbedSearchResult[];
}> {
  const { headers, hasToken } = await buildGeminiRequestHeaders();
  const resolvedAuthMode: GeminiAuthMode =
    hasToken && params.authMode === "google" ? "google" : "guest";
  const response = await fetch("/api/gemini/embed-search", {
    method: "POST",
    headers,
    body: JSON.stringify({ ...params, authMode: resolvedAuthMode }),
  });
  if (!response.ok) {
    throw await parseApiError(response, "Semantic search failed");
  }
  return response.json();
}
