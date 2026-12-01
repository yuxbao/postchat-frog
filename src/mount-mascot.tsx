import { createRoot } from "react-dom/client";
import { FrogMascot, type FrogMascotState } from "./frog-mascot";

export function mountHeoAIMascot(
  launcher: HTMLElement,
  name: string,
  isStreaming: () => boolean,
  chinese: boolean,
) {
  const host = document.createElement("div");
  host.className = "heo-ai-mascot";
  const root = createRoot(host);
  const statusLabels = !chinese
    ? {
        thinking: "Thinking…",
        working: "Answering…",
        done: "Done",
        limit: "Rate limit reached",
      }
    : {
        thinking: "思考中…",
        working: "回答中…",
        done: "回答完成",
        limit: "请求过于频繁",
      };
  let currentState: FrogMascotState | undefined;
  let reset: number | undefined;
  let welcome: Element | null = null;
  let composer: Element | null = null;
  let messages: Element | null = null;

  const render = (state: FrogMascotState, parent: Element) => {
    if (state === currentState && host.parentElement === parent) return;
    const showTag = parent === welcome;
    currentState = state;
    if (host.parentElement !== parent) parent.prepend(host);
    root.render(
      <FrogMascot
        name={name}
        state={state}
        statusLabels={statusLabels}
        showTag={showTag}
        size={showTag ? 184 : 44}
        followPointer={showTag}
      />,
    );
  };

  const sync = () => {
    if (!welcome || !composer || !messages) {
      render("idle", launcher);
      return;
    }

    // PostChat exposes reply states through the send button and message classes.
    const inConversation = Boolean(messages.querySelector(".message"));
    if (!inConversation) {
      window.clearTimeout(reset);
      render("idle", welcome);
    } else if (isStreaming() || messages.querySelector(".ai-message.loading")) {
      window.clearTimeout(reset);
      render(isStreaming() ? "working" : "thinking", welcome);
    } else if (currentState === "thinking" || currentState === "working") {
      const lastReply = messages.querySelectorAll(".ai-message");
      const reply = lastReply[lastReply.length - 1]?.textContent?.trim() ?? "";
      const rateLimited =
        /^(?:发生错误：|错误：|error:).*?(?:\b429\b|rate limit|请求过于频繁)/i.test(
          reply,
        );
      const failed = /^(?:发生错误：|错误：|error:)/i.test(reply);
      const activeWelcome = welcome;
      render(
        rateLimited ? "limit" : reply && !failed ? "done" : "idle",
        activeWelcome,
      );
      reset = window.setTimeout(() => render("idle", activeWelcome), 3200);
    } else {
      render(currentState ?? "idle", welcome);
    }
  };

  const observer = new MutationObserver(sync);
  return {
    setDialog(dialog: HTMLElement | null) {
      observer.disconnect();
      window.clearTimeout(reset);
      welcome = dialog?.querySelector(".postChatMagic-Info") ?? null;
      composer = dialog?.querySelector(".postChatMagic-container") ?? null;
      messages = dialog?.querySelector(".postChatMagic-messages") ?? null;
      for (const section of [messages, composer]) {
        if (!section) continue;
        observer.observe(section, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class"],
        });
      }
      sync();
    },
    dispose() {
      observer.disconnect();
      window.clearTimeout(reset);
      root.unmount();
      host.remove();
    },
  };
}
