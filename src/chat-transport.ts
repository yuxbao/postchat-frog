/** Messages sent to the configured endpoint in conversation order. */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type ChatTransport = (request: {
  messages: readonly ChatMessage[];
  signal: AbortSignal;
}) => Promise<string | AsyncIterable<string>> | AsyncIterable<string>;

export interface OpenAIEndpointOptions {
  /** Full Chat Completions URL. A same-origin proxy can add provider credentials. */
  endpoint: string | URL;
  model: string;
  /** Request SSE by default. Set false for a JSON-only endpoint. */
  stream?: boolean;
  /** Optional browser fetch wrapper for endpoint-specific request options. */
  fetch?: typeof fetch;
}

interface Completion {
  error?: unknown;
  choices?: Array<{
    message?: { content?: unknown };
    delta?: { content?: unknown };
  }>;
}

export class ChatResponseError extends Error {
  constructor(public readonly status: number) {
    super("Chat endpoint returned HTTP " + status);
    this.name = "ChatResponseError";
  }
}

function parseCompletion(data: string): Completion {
  const completion: Completion = JSON.parse(data);
  if (completion.error) throw new Error("Chat endpoint returned an error");
  return completion;
}

/** Consume SSE frames independently of network chunk boundaries. */
async function* readCompletionStream(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += value ?? "";
      // A CRLF pair may be split across reads. Match separators only once complete.
      let boundary = buffer.match(/\r?\n\r?\n/);
      while (boundary?.index !== undefined || (done && buffer.length)) {
        const frame = boundary ? buffer.slice(0, boundary.index) : buffer;
        buffer = boundary
          ? buffer.slice(boundary.index! + boundary[0].length)
          : "";
        const data = frame
          .split(/\r?\n/)
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).replace(/^ /, ""))
          .join("\n");
        if (data === "[DONE]") return;
        if (data) {
          const content = parseCompletion(data).choices?.[0]?.delta?.content;
          if (typeof content === "string" && content) yield content;
        }
        boundary = buffer.match(/\r?\n\r?\n/);
      }
      if (done) return;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

/** Build a transport for an OpenAI-compatible Chat Completions endpoint. */
export function createOpenAITransport({
  endpoint,
  model,
  stream = true,
  fetch: request = globalThis.fetch,
}: OpenAIEndpointOptions): ChatTransport {
  return async ({ messages, signal }) => {
    const response = await request(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: stream ? "text/event-stream, application/json" : "application/json",
      },
      body: JSON.stringify({ model, messages, stream }),
      signal,
    });
    if (!response.ok) throw new ChatResponseError(response.status);
    if (response.headers.get("Content-Type")?.includes("text/event-stream")) {
      if (!response.body) throw new Error("The response stream is empty");
      return readCompletionStream(response.body);
    }
    const completion = parseCompletion(await response.text());
    const content = completion.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("No text in completion");
    return content;
  };
}
