import "./demo.css";
import { installFrogTheme } from "../src/index";

const dialog = document.createElement("section");
dialog.id = "postChatMagic";
dialog.innerHTML = `
  <div class="postChatMagic-overlay"></div>
  <header class="postChatMagic-Info"><p class="info-desc">发送消息来预览青蛙的表情变化。</p></header>
  <div class="postChatMagic-messages" aria-live="polite"></div>
  <form class="postChatMagic-container">
    <textarea class="postChatMagic-input" rows="1" aria-label="输入消息"></textarea>
    <button type="submit" class="postChatMagic-submit">↑</button>
  </form>
  <div class="postChatMagic-Tools"><button type="button" class="close-btn" aria-label="关闭">×</button></div>
`;
document.body.append(dialog);

const form = dialog.querySelector("form")!;
const field = dialog.querySelector("textarea")!;
const submit = dialog.querySelector<HTMLButtonElement>(
  ".postChatMagic-submit",
)!;
const messages = dialog.querySelector(".postChatMagic-messages")!;
let timer: number | undefined;

function addMessage(kind: "user" | "ai", text: string) {
  const message = document.createElement("div");
  message.className = "message " + kind + "-message";
  const content = document.createElement("p");
  content.className = "message-content";
  content.textContent = text;
  message.append(content);
  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
  return message;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (timer !== undefined) {
    window.clearTimeout(timer);
    timer = undefined;
    submit.classList.remove("stopping");
    submit.textContent = "↑";
    messages.querySelector(".loading")?.remove();
    return;
  }
  const prompt = field.value.trim();
  if (!prompt) return;
  addMessage("user", prompt);
  const reply = addMessage("ai", "正在思考…");
  reply.classList.add("loading");
  field.value = "";
  submit.textContent = "■";
  timer = window.setTimeout(() => {
    submit.classList.add("stopping");
    reply.classList.remove("loading");
    reply.firstElementChild!.textContent = "这是本地模拟回复。";
    timer = window.setTimeout(() => {
      timer = undefined;
      submit.textContent = "↑";
      submit.classList.remove("stopping");
    }, 2000);
  }, 900);
});

dialog
  .querySelector(".close-btn")!
  .addEventListener("click", () => dialog.classList.remove("active"));
document
  .querySelector("[data-toggle-theme]")!
  .addEventListener("click", () =>
    document.documentElement.classList.toggle("dark"),
  );

installFrogTheme({
  openChat: () => {
    dialog.classList.add("active");
  },
});
