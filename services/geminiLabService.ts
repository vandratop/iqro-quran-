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

async function parseApiError(response: Response, fallback: string): Promise<string> {
  const raw = await response.text().catch(() => "");
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("<")) {
    return `${fallback} (HTTP ${response.status})`;
  }
  try {
    const parsed = JSON.parse(trimmed);
    const msg = parsed?.error?.message || parsed?.error || parsed?.message;
    if (typeof msg === "string" && msg.trim()) return msg.trim();
  } catch {
    return trimmed.slice(0, 180);
  }
  return `${fallback} (HTTP ${response.status})`;
}

export async function streamGeminiChat(
  params: {
    message: string;
    history: ChatHistoryTurn[];
    persona: ChatPersona;
    mode: ChatMode;
    language: string;
  },
  onChunk: (partialText: string, model: string) => void,
  signal?: AbortSignal
): Promise<{ fullText: string; model: string }> {
  const response = await fetch("/api/gemini/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...params, stream: true }),
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to reach AI Chatbot"));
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
          model?: string;
        };
        if (parsed.error) {
          throw new Error(parsed.error);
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
}): Promise<{ model: string; answers: Record<string, DecisionAnswerResult> }> {
  const response = await fetch("/api/gemini/decisions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    throw new Error(await parseApiError(response, "Decisions API request failed"));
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
}): Promise<{
  model: string;
  mode: "corpus" | "custom";
  language?: string;
  corpusSize?: number;
  results: EmbedSearchResult[];
}> {
  const response = await fetch("/api/gemini/embed-search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    throw new Error(await parseApiError(response, "Semantic search failed"));
  }
  return response.json();
}
