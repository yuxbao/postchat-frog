# PostChat Frogurt

[简体中文](README.md) · [English](README.en.md)

[![PostChat Magic](https://img.shields.io/badge/PostChat-Magic-456716?style=flat-square)](https://ai.zhheo.com/)
[![OpenAI compatible](https://img.shields.io/badge/Chat_Completions-Compatible-537531?style=flat-square)](#standalone-chat-with-an-openai-compatible-endpoint)
[![Three.js](https://img.shields.io/badge/Three.js-r187-619139?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MIT](https://img.shields.io/badge/License-MIT-456716?style=flat-square)](LICENSE)

PostChat Frogurt gives your web chat a blinking 3D frog. It moves from a floating launcher to the top of the chat and changes expressions as it thinks, streams, finishes, or hits a rate limit. Use it as a theme for HeoAI PostChat Magic or as a standalone chat connected to your own model endpoint.

## Interactive demo

[![A 3D frog animated above a chat window](docs/demo.gif)](docs/demo.mp4)

[Watch the MP4 demo](docs/demo.mp4)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite and send a message to try the simulated stream. Use the header controls to switch languages or themes. Send `429` to preview the rate-limit state. Run `pnpm check` to check types and `pnpm build` to build the demo.

## Use it in a project

Copy `src/` into your project as `postchat-frogurt/` and install `react`, `react-dom`, and `three`. Your bundler needs TypeScript, JSX, CSS, and SVG support. Once `document.body` is available in the browser, choose an integration.

### HeoAI PostChat Magic

Disable the default launcher in your PostChat Magic configuration and install the frog theme.

```ts
import { installFrogTheme } from "./postchat-frogurt";

const uninstall = installFrogTheme({
  name: "HeoAI",
  openChat: () => postChatMagic.show(),
});
```

`openChat` opens your existing PostChat Magic instance. Streaming is detected through the send button’s `.stopping` class by default. Pass `isStreaming` to supply your own callback. Call `uninstall()` when the layout unmounts.

### Standalone chat with an OpenAI-compatible endpoint

```ts
import { createOpenAITransport, mountFrogChat } from "./postchat-frogurt";

const chat = mountFrogChat({
  name: "PostChat Frogurt",
  welcome: "What would you like to talk about?",
  transport: createOpenAITransport({
    endpoint: "/api/chat",
    model: "your-model-id",
  }),
});
```

`endpoint` is the full request URL or a same-origin path. The adapter sends a `POST` with `model`, `messages`, and `stream` in the JSON body. Responses can be `text/event-stream` with `choices[0].delta.content`, or JSON with `choices[0].message.content`. Set `stream: false` for endpoints that require a non-streaming request.

Supply your own `/api/chat` route. It can read provider credentials on the server, forward the request to your configured model endpoint, and pass the response body, status, and `Content-Type` back to the browser. Cross-origin endpoints need CORS configured. The adapter accepts an optional custom `fetch` implementation.

### Other APIs

Pass a `ChatTransport` to `mountFrogChat` to use a different request or response format. It receives the conversation `messages` and an `AbortSignal`. Return a text reply or an `AsyncIterable<string>` that yields chunks.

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

Use `chat.open()` and `chat.close()` to control visibility. Call `chat.dispose()` when unmounting. Pass `systemPrompt` to add a system message. Both integration modes read the document language by default and accept `locale: "en"` or `locale: "zh"` as an override.

## Styling and credits

Edit `src/theme.css` to customize the green palette and surface transparency. Add the `dark` class to `html` for dark mode. The frog respects reduced-motion preferences and uses a static icon when WebGL is unavailable.

Thanks to **@carolinaraulino** for the original frog, its animated expressions, and the glass nameplate. You can support the author on the original component page. [AI Agent Mascot States](https://21st.dev/@carolinaraulino/components/ai-agent-mascot)

Thanks to HeoAI for PostChat Magic. [PostChat website](https://ai.zhheo.com/)
