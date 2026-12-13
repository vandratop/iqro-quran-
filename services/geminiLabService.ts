import {
  type AiServiceError,
  extractSafeErrorText,
  isQuotaErrorLike,
} from "../utils/aiQuotaAuth";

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

function buildAiServiceError(
  message: string,
  meta?: {
    status?: number;
    code?: string;
    quotaExceeded?: boolean;
    requiresGoogleLogin?: boolean;
  }
): AiServiceError {
  const err = new Error(message) as AiServiceError;
  if (meta?.status) err.status = meta.status;
  if (meta?.code) err.code = meta.code;
  if (typeof meta?.quotaExceeded === "boolean") err.quotaExceeded = meta.quotaExceeded;
  if (typeof meta?.requiresGoogleLogin === "boolean") {
    err.requiresGoogleLogin = meta.requiresGoogleLogin;
  }
  return err;
}

async function parseApiError(response: Response, fallback: string): Promise<AiServiceError> {
  const raw = await response.text().catch(() => "");
  const trimmed = raw.trim();
  const status = response.status;

  if (!trimmed || trimmed.startsWith("<")) {
    return buildAiServiceError(fallback, {
      status,
      quotaExceeded: status === 429,
    });
  }

  try {
    const parsed = JSON.parse(trimmed);
    const inner = parsed?.error && typeof parsed.error === "object" ? parsed.error : parsed;
    const rawMsg =
      typeof parsed?.error === "string"
        ? parsed.error
        : typeof inner?.message === "string"
        ? inner.message
        : typeof parsed?.message === "string"
        ? parsed.message
        : "";
    const code =
      typeof parsed?.code === "string"
        ? parsed.code
        : typeof inner?.status === "string"
        ? inner.status
        : undefined;
    const quotaExceeded =
      status === 429 ||
      Boolean(parsed?.quotaExceeded) ||
      Boolean(parsed?.requiresGoogleLogin) ||
      isQuotaErrorLike({ status, code, message: rawMsg || trimmed });
    const requiresGoogleLogin =
      Boolean(parsed?.requiresGoogleLogin) || code === "QUOTA_EXCEEDED_GUEST";

    return buildAiServiceError(extractSafeErrorText(rawMsg, fallback), {
      status,
      code,
      quotaExceeded,
      requiresGoogleLogin,
    });
  } catch {
    const quotaExceeded = status === 429 || isQuotaErrorLike(trimmed);
    return buildAiServiceError(extractSafeErrorText(trimmed, fallback), {
      status,
      quotaExceeded,
    });
  }
}

export async function streamGeminiChat(
  params: {
    message: string;
    history: ChatHistoryTurn[];
    persona: ChatPersona;
    mode: ChatMode;
    language: string;
    isGoogleUser?: boolean;
  },
  onChunk: (partialText: string, model: string, switchedToFreeModel?: boolean) => void,
  signal?: AbortSignal
): Promise<{ fullText: string; model: string; switchedToFreeModel: boolean }> {
  const response = await fetch("/api/gemini/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(params.isGoogleUser ? { "X-Iqro-Auth-Type": "google" } : {}),
    },
    body: JSON.stringify({ ...params, stream: true }),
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
  let switchedToFreeModel = false;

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
          switchedToFreeModel?: boolean;
        };
        if (parsed.error) {
          throw buildAiServiceError(extractSafeErrorText(parsed.error, "Failed to reach AI Chatbot"), {
            status: parsed.quotaExceeded ? 429 : 500,
            code: parsed.code,
            quotaExceeded: parsed.quotaExceeded,
            requiresGoogleLogin: parsed.requiresGoogleLogin,
          });
        }
        if (parsed.model) {
          activeModel = parsed.model;
        }
        if (parsed.switchedToFreeModel) {
          switchedToFreeModel = true;
          onChunk(accumulated, activeModel, true);
        }
        if (parsed.text) {
          accumulated += parsed.text;
          onChunk(accumulated, activeModel, switchedToFreeModel);
        }
      }
    }
  }

  return { fullText: accumulated, model: activeModel, switchedToFreeModel };
}

export async function runGeminiDecisions(params: {
  input: string | Array<{ type: string; text?: string }>;
  questions: Record<string, DecisionQuestionInput>;
  isGoogleUser?: boolean;
}): Promise<{ model: string; answers: Record<string, DecisionAnswerResult> }> {
  const response = await fetch("/api/gemini/decisions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(params.isGoogleUser ? { "X-Iqro-Auth-Type": "google" } : {}),
    },
    body: JSON.stringify(params),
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
  isGoogleUser?: boolean;
}): Promise<{
  model: string;
  mode: "corpus" | "custom";
  language?: string;
  corpusSize?: number;
  results: EmbedSearchResult[];
}> {
  const response = await fetch("/api/gemini/embed-search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(params.isGoogleUser ? { "X-Iqro-Auth-Type": "google" } : {}),
    },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    throw await parseApiError(response, "Semantic search failed");
  }
  return response.json();
}
