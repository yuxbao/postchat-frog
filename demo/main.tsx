import { createRoot } from "react-dom/client";
import { FrogMascot } from "../src/frog-mascot";
import { ChatResponseError, mountFrogChat, type ChatTransport } from "../src";
import "./demo.css";

const english = document.documentElement.lang === "en";
const languageLink = document.querySelector<HTMLAnchorElement>("[data-language]")!;
if (english) {
  document.title = "PostChat Frogurt ｜ Interactive demo";
  languageLink.href = "?lang=zh";
  languageLink.hreflang = "zh-CN";
  languageLink.lang = "zh-CN";
  languageLink.textContent = "简体中文";

  const copy = {
    label: "Simulated chat",
    lead: "Chat with a blinking 3D frog that changes expressions as it thinks, answers, and finishes.",
    open: "Start chatting",
    source: "View source",
    compatibility: "Works with PostChat Magic and custom model endpoints",
    credit: "Original by @carolinaraulino",
  };
  for (const [key, value] of Object.entries(copy)) {
    document.querySelector('[data-copy="' + key + '"]')!.textContent = value;
  }
}

// Resolve on a timer and release it immediately when the visitor stops the reply.
function wait(ms: number, signal: AbortSignal): Promise<void> {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, ms);

    function cancel() {
      window.clearTimeout(timer);
      reject(signal.reason);
    }

    signal.addEventListener("abort", cancel, { once: true });
  });
}

const mock: ChatTransport = async function* ({ messages, signal }) {
  await wait(850, signal);
  if (messages.at(-1)?.content.trim() === "429") {
    throw new ChatResponseError(429);
  }

  const isFollowUp = messages.some(({ role }) => role === "assistant");
  const replies = english
    ? {
        first: ["Hi, I'm PostChat Frogurt. ", "This reply arrives in a few chunks. ", "Watch the frog as it thinks, answers, and finishes. ", "Send 429 to preview a rate limit."],
        followUp: ["This is a simulated follow-up. ", "Close and reopen the chat to see your messages and the frog again."],
      }
    : {
        first: ["你好，我是 PostChat Frogurt。", "这段回复会分几次出现，", "青蛙会在思考、回答和完成时切换表情。", "你也可以发送 429，试试限流提示。"],
        followUp: ["这是一条模拟的后续回复。", "关闭再打开对话，", "聊天记录会保留，青蛙也会回来。"],
      };
  const parts = isFollowUp ? replies.followUp : replies.first;
  for (const part of parts) {
    await wait(420, signal);
    yield part;
  }
};

const chat = mountFrogChat({
  transport: mock,
  welcome: english ? "Send a message and see how the frog responds." : "发一条消息，看看青蛙如何回应。",
});

document.querySelector("[data-open]")!.addEventListener("click", chat.open);
const preview = createRoot(document.querySelector("[data-preview]")!);
preview.render(<FrogMascot name="PostChat Frogurt" size={320} showTag={false} followPointer />);

const themeButton = document.querySelector("[data-toggle-theme]")!;
const theme = document.documentElement.classList;
const updateThemeButton = () => {
  themeButton.setAttribute("aria-pressed", String(theme.contains("dark")));
  themeButton.textContent = english ? "Dark mode" : "深色模式";
};
updateThemeButton();
themeButton.addEventListener("click", () => {
  const dark = theme.toggle("dark");
  localStorage.setItem("postchat-frogurt-demo-theme", dark ? "dark" : "light");
  updateThemeButton();
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    preview.unmount();
    chat.dispose();
  });
}
