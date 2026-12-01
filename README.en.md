# PostChat Frog

[简体中文](README.md) · [English](README.en.md)

[![PostChat Magic](https://img.shields.io/badge/PostChat-Magic-456716?style=flat-square)](https://ai.zhheo.com/)
[![React](https://img.shields.io/badge/React-19-527a2a?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r187-619139?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MIT](https://img.shields.io/badge/License-MIT-456716?style=flat-square)](LICENSE)

**A blinking 3D frog for HeoAI’s PostChat Magic.** The frog lives in a translucent launcher and moves to the top of the chat when opened. Its expressions follow thinking, streaming, completion, and rate limits. Messages scroll below the mascot, and both light and dark modes use a green palette.

## Demo

[![The 3D frog follows the pointer](docs/demo.gif)](docs/demo.mp4)

[Watch the MP4](docs/demo.mp4)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The local demo simulates message states so you can try the animations immediately. Run `pnpm check` for type checking and `pnpm build` to build the demo.

## Integrate with PostChat Magic

1. Copy `src/` into a project that supports TypeScript and JSX. Install `react`, `react-dom`, and `three`.
2. Initialize your own PostChat Magic instance and disable its default launcher.
3. Call `installFrogTheme` once `document.body` is available on the client.

```ts
import { installFrogTheme } from "./postchat-frog";

const uninstall = installFrogTheme({
  name: "HeoAI",
  openChat: () => postChatMagic.show(),
});
```

The `openChat` callback opens your existing PostChat instance. Streaming is detected from the send button’s `.stopping` class by default. Pass an `isStreaming` callback to use your own signal. Call `uninstall()` when unmounting a layout to release the launcher, observers, and 3D resources.

Edit `src/theme.css` to customize the greens, surfaces, and launcher translucency. Add `dark` to `html` for dark mode. The mascot stays still with reduced motion and falls back to a static icon when WebGL is unavailable.

## Credits

Thanks to **@carolinaraulino** for sharing the original frog model, animated expressions, and glass nameplate on 21st.dev. PostChat Frog connects that component to PostChat Magic’s conversation states and layout. If you enjoy the mascot, you can support the creator on the original component page. [AI Agent Mascot States](https://21st.dev/@carolinaraulino/components/ai-agent-mascot)

Thanks to HeoAI for PostChat Magic. [PostChat website](https://ai.zhheo.com/)
