# PostChat Frogurt

[简体中文](README.md) · [English](README.en.md)

[![PostChat Magic](https://img.shields.io/badge/PostChat-Magic-456716?style=flat-square)](https://ai.zhheo.com/)
[![OpenAI compatible](https://img.shields.io/badge/Chat_Completions-Compatible-537531?style=flat-square)](#openai-compatible)
[![Three.js](https://img.shields.io/badge/Three.js-r187-619139?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MIT](https://img.shields.io/badge/License-MIT-456716?style=flat-square)](LICENSE)

PostChat Frogurt 为网页聊天配上一只会眨眼的 3D 青蛙。圆形入口打开后，青蛙会留在聊天框上方，并随思考、流式回复、完成和限流切换表情。可作为 HeoAI PostChat Magic 的增强主题，也可独立连接自己的模型接口。

## 互动演示

[![PostChat Frogurt 的 3D 青蛙与对话界面](docs/demo.gif)](docs/demo.mp4)

[查看 MP4 演示](docs/demo.mp4)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端给出的本地地址，发送消息即可体验模拟流式对话。右上角可切换中英文和浅深色模式。输入 `429` 可触发限流提示。运行 `pnpm check` 检查类型，运行 `pnpm build` 构建演示页。

## 在项目中使用

将 `src/` 复制为项目中的 `postchat-frogurt/` 目录，安装 `react`、`react-dom` 和 `three`。项目构建工具需能处理 TypeScript、JSX、CSS 与 SVG。等客户端的 `document.body` 可用后，选择一种接入方式。

### 接入 HeoAI PostChat Magic

在现有 PostChat Magic 配置里关闭默认入口按钮，再挂载青蛙主题。

```ts
import { installFrogTheme } from "./postchat-frogurt";

const uninstall = installFrogTheme({
  name: "HeoAI",
  openChat: () => postChatMagic.show(),
});
```

`openChat` 调用你已初始化的 PostChat Magic 实例。主题默认通过发送按钮的 `.stopping` 类识别流式回复。可提供 `isStreaming` 回调，使用自己的状态判断。布局卸载时调用 `uninstall()`。

<a id="openai-compatible"></a>

### 独立聊天与 OpenAI 兼容接口

```ts
import { createOpenAITransport, mountFrogChat } from "./postchat-frogurt";

const chat = mountFrogChat({
  name: "PostChat Frogurt",
  welcome: "有什么想聊的？",
  transport: createOpenAITransport({
    endpoint: "/api/chat",
    model: "your-model-id",
  }),
});
```

`endpoint` 是实际接收请求的完整 URL 或同源路径。适配器发送 `POST` 请求，JSON 请求体包含 `model`、`messages` 和 `stream`。接口可返回 `text/event-stream` 中的 `choices[0].delta.content`，或返回含 `choices[0].message.content` 的 JSON。若接口只接受非流式请求，可设置 `stream: false`。

示例中的 `/api/chat` 由接入方提供。可在该服务端路由读取模型服务的密钥，将请求转发到你配置的模型端点，并透传响应正文、状态码和 `Content-Type`。跨域调用需要接口配置 CORS。适配器也接受自定义 `fetch` 实现。

### 接入其他协议

将 `ChatTransport` 传给 `mountFrogChat`，即可使用自定义请求和响应格式。接入函数会收到多轮 `messages` 及取消用的 `AbortSignal`，可返回一段文本，或返回逐段生成文本的 `AsyncIterable<string>`。

```ts
import { ChatResponseError, mountFrogChat, type ChatTransport } from "./postchat-frogurt";

const transport: ChatTransport = async ({ messages, signal }) => {
  const response = await fetch("/api/assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversation: messages }),
    signal,
  });

  if (!response.ok) throw new ChatResponseError(response.status);
  const { reply } = await response.json();
  return reply;
};

const chat = mountFrogChat({ transport });
```

可用 `chat.open()` 和 `chat.close()` 控制打开与关闭，卸载时调用 `chat.dispose()`。如需传入系统提示，可使用 `systemPrompt`。两个入口默认读取页面的 `lang`，也可传入 `locale: "en"` 或 `locale: "zh"`。

## 主题和致谢

在 `src/theme.css` 调整绿调和表面透明度。为 `html` 添加 `dark` 类可启用深色模式。青蛙支持减少动态效果设置，WebGL 不可用时使用静态图标。

感谢 **@carolinaraulino** 分享原版青蛙、表情动画与玻璃名牌。也欢迎在原组件页面支持作者。 [AI Agent Mascot States](https://21st.dev/@carolinaraulino/components/ai-agent-mascot)

感谢 HeoAI 提供 PostChat Magic。 [PostChat 官方站点](https://ai.zhheo.com/)
