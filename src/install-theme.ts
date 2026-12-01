import type { mountHeoAIMascot } from "./mount-mascot";

export interface FrogThemeOptions {
  /** Opens the site's existing PostChat Magic dialog. */
  openChat: () => void | Promise<void>;
  name?: string;
  /** Defaults to the document language. */
  locale?: "zh" | "en";
  /** Override detection by the sending button's stopping class. */
  isStreaming?: () => boolean;
}

export function installFrogTheme({
  openChat,
  name = "HeoAI",
  locale,
  isStreaming = () =>
    Boolean(
      document.querySelector("#postChatMagic .postChatMagic-submit.stopping"),
    ),
}: FrogThemeOptions): () => void {
  const chinese = locale ? locale === "zh" : document.documentElement.lang.toLowerCase().startsWith("zh");
  const button = document.createElement("button");
  button.id = "heo-ai-launcher";
  button.type = "button";
  button.setAttribute("aria-label", chinese ? "打开 AI 聊天" : "Open AI chat");
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  button.title = name;

  const icon = document.createElement("img");
  icon.src = new URL("./frog.svg", import.meta.url).href;
  icon.width = 28;
  icon.height = 28;
  icon.alt = "";

  const slot = document.createElement("span");
  slot.className = "heo-ai-launcher-mascot";
  slot.setAttribute("aria-hidden", "true");
  button.append(icon, slot);

  const status = document.createElement("span");
  status.className = "heo-ai-status";
  status.setAttribute("role", "status");
  document.body.append(button, status);

  const connection = new AbortController();
  let mascot: ReturnType<typeof mountHeoAIMascot> | undefined;
  let dialog: HTMLElement | null = null;
  let activeDialog: HTMLElement | null = null;

  const layout = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const property = target.matches(".postChatMagic-Info")
        ? "--ai-welcome-height"
        : "--ai-composer-height";
      dialog?.style.setProperty(
        property,
        target.getBoundingClientRect().height + "px",
      );
    }
  });

  const sync = () => {
    const active = dialog?.classList.contains("active") ? dialog : null;
    if (active === activeDialog) return;
    activeDialog = active;
    button.setAttribute("aria-expanded", String(Boolean(active)));
    mascot?.setDialog(active);
    if (active) {
      active.querySelector<HTMLTextAreaElement>("textarea")?.focus();
    } else if (button.isConnected) {
      button.focus({ preventScroll: true });
    }
  };

  const dialogObserver = new MutationObserver(sync);
  const bindDialog = () => {
    const next = document.getElementById("postChatMagic");
    if (next === dialog) return;
    dialogObserver.disconnect();
    layout.disconnect();
    dialog = next;
    if (dialog) {
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-label", name);
      dialogObserver.observe(dialog, {
        attributes: true,
        attributeFilter: ["class"],
      });
      for (const section of dialog.querySelectorAll(
        ".postChatMagic-Info, .postChatMagic-container",
      )) {
        layout.observe(section, { box: "border-box" });
      }
    }
    sync();
  };

  // The upstream dialog is generated lazily and appended to body.
  const bodyObserver = new MutationObserver(bindDialog);
  bodyObserver.observe(document.body, { childList: true });
  bindDialog();

  button.addEventListener(
    "click",
    async () => {
      status.textContent = "";
      button.disabled = true;
      try {
        await openChat();
        if (!connection.signal.aborted) bindDialog();
      } catch {
        status.textContent = chinese
          ? "AI 助手暂时无法打开。"
          : "The AI assistant could not open.";
      } finally {
        button.disabled = false;
      }
    },
    { signal: connection.signal },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (!activeDialog) return;
      if (event.key === "Escape") {
        activeDialog.querySelector<HTMLButtonElement>(".close-btn")?.click();
      }
      if (event.key === "Tab") {
        const items = [
          ...activeDialog.querySelectorAll<HTMLElement>(
            'button, a[href], textarea, input, [tabindex="0"]',
          ),
        ].filter(
          (item) =>
            item.getClientRects().length &&
            getComputedStyle(item).visibility === "visible" &&
            !item.matches(":disabled"),
        );
        const first = items[0];
        const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    },
    { signal: connection.signal },
  );

  void import("./mount-mascot")
    .then(({ mountHeoAIMascot }) => {
      if (connection.signal.aborted) return;
      mascot = mountHeoAIMascot(slot, name, isStreaming, chinese);
      mascot.setDialog(activeDialog);
    })
    .catch((error: unknown) =>
      console.warn("Could not load the 3D mascot", error),
    );

  return () => {
    connection.abort();
    bodyObserver.disconnect();
    dialogObserver.disconnect();
    layout.disconnect();
    mascot?.dispose();
    button.remove();
    status.remove();
  };
}
