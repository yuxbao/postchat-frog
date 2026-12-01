import { ChatResponseError, type ChatMessage, type ChatTransport } from "./chat-transport";
import { installFrogTheme } from "./install-theme";

export interface FrogChatOptions {
  /** Sends the conversation and returns plain text or a stream of text chunks. */
  transport: ChatTransport;
  name?: string;
  /** Defaults to the document language. */
  locale?: "zh" | "en";
  welcome?: string;
  systemPrompt?: string;
}

export interface FrogChat {
  open(): void;
  close(): void;
  dispose(): void;
}

/** Mount a client-side chat with a caller-supplied model transport. */
export function mountFrogChat({
  transport,
  name = "PostChat Frogurt",
  locale,
  welcome,
  systemPrompt,
}: FrogChatOptions): FrogChat {
  if (document.getElementById("postChatMagic")) {
    throw new Error("A chat dialog already exists on this page");
  }
  const zh = locale ? locale === "zh" : document.documentElement.lang.toLowerCase().startsWith("zh");
  const dialog = document.createElement("section");
  dialog.id = "postChatMagic";
  dialog.className = "frog-chat-standalone";
  dialog.innerHTML = `
    <div class="postChatMagic-overlay" aria-hidden="true"></div>
    <header class="postChatMagic-Info"><p class="info-desc"></p></header>
    <div class="postChatMagic-messages" role="log" aria-live="off" aria-label="Chat messages"></div>
    <form class="postChatMagic-container">
      <textarea class="postChatMagic-input" rows="1"></textarea>
      <button type="submit" class="postChatMagic-submit"></button>
    </form>
    <div class="postChatMagic-Tools"><button type="button" class="close-btn">×</button></div>
  `;
  const form = dialog.querySelector("form")!;
  const input = dialog.querySelector("textarea")!;
  const send = dialog.querySelector<HTMLButtonElement>(".postChatMagic-submit")!;
  const closeButton = dialog.querySelector<HTMLButtonElement>(".close-btn")!;
  const transcript = dialog.querySelector<HTMLElement>(".postChatMagic-messages")!;
  transcript.setAttribute("aria-label", zh ? "聊天记录" : "Chat messages");
  const description = dialog.querySelector(".info-desc")!;
  description.textContent = welcome ?? (zh ? "有什么想聊的？" : "What would you like to talk about?");
  input.placeholder = zh ? "输入消息…" : "Write a message…";
  input.setAttribute("aria-label", zh ? "消息" : "Message");
  closeButton.setAttribute("aria-label", zh ? "关闭聊天" : "Close chat");
  document.body.append(dialog);

  const history: ChatMessage[] = systemPrompt ? [{ role: "system", content: systemPrompt }] : [];
  let pending: AbortController | undefined;
  const lifetime = new AbortController();
  const events = { signal: lifetime.signal };
  const open = () => dialog.classList.add("active");
  const close = () => dialog.classList.remove("active");
  const uninstallTheme = installFrogTheme({ openChat: open, name, locale });

  const setSendState = (busy: boolean) => {
    send.classList.toggle("stopping", busy);
    send.textContent = busy ? "■" : "↑";
    send.setAttribute("aria-label", busy ? (zh ? "停止生成" : "Stop generating") : (zh ? "发送" : "Send"));
  };
  setSendState(false);

  const addMessage = (kind: "user" | "ai", text: string) => {
    const row = document.createElement("div");
    row.className = "message " + kind + "-message";
    const content = document.createElement("p");
    content.className = "message-content";
    content.textContent = text;
    row.append(content);
    transcript.append(row);
    transcript.scrollTop = transcript.scrollHeight;
    return { row, content };
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pending) {
      pending.abort();
      return;
    }
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    const userMessage: ChatMessage = { role: "user", content: text };
    addMessage("user", text);
    const { row, content } = addMessage("ai", zh ? "思考中…" : "Thinking…");
    row.classList.add("loading");

    const request = new AbortController();
    pending = request;
    send.textContent = "■";
    send.setAttribute("aria-label", zh ? "停止生成" : "Stop generating");
    let answer = "";
    let failed = false;
    const append = (part: string) => {
      if (!part || request.signal.aborted) return;
      const wasAtBottom = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight < 36;
      setSendState(true);
      row.classList.remove("loading");
      answer += part;
      content.textContent = answer;
      if (wasAtBottom) transcript.scrollTop = transcript.scrollHeight;
    };
    try {
      const response = await transport({ messages: [...history, userMessage], signal: request.signal });
      request.signal.throwIfAborted();
      if (typeof response === "string") {
        append(response);
      } else {
        for await (const part of response) {
          request.signal.throwIfAborted();
          append(part);
        }
      }
      if (!answer.trim() && !request.signal.aborted) throw new Error("The response was empty");
    } catch (error) {
      if (!request.signal.aborted) {
        failed = true;
        const rateLimited = error instanceof ChatResponseError && error.status === 429;
        content.textContent = rateLimited
          ? (zh ? "错误：请求过于频繁，请稍后再试。" : "Error: rate limit reached. Please try again later.")
          : (zh ? "错误：暂时无法获取回复，请再试一次。" : "Error: could not get a reply. Please try again.");
      }
    } finally {
      if (!failed && answer.trim()) {
        history.push(userMessage, { role: "assistant", content: answer });
      }
      if (request.signal.aborted && !answer.trim()) row.remove();
      row.classList.remove("loading");
      setSendState(false);
      pending = undefined;
    }
  }, events);

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!pending) form.requestSubmit();
  }, events);
  closeButton.addEventListener("click", close, events);
  dialog.querySelector(".postChatMagic-overlay")!.addEventListener("click", close, events);

  return {
    open,
    close,
    dispose() {
      lifetime.abort();
      pending?.abort();
      uninstallTheme();
      dialog.remove();
    },
  };
}
