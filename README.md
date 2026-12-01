# HeoAI Frog Theme

给 PostChat Magic 加一只 3D 青蛙。它会在半透明的圆形入口里眨眼，打开聊天后移到窗口顶部，随思考、回答、完成和限流状态切换表情。聊天记录在青蛙下方滚动，链接和取消生成按钮使用绿色。

## 本地预览

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端给出的地址。演示在浏览器中模拟消息状态，直接运行即可。使用 `pnpm check` 检查类型，使用 `pnpm build` 构建演示。

## 接入现有 PostChat

把 `src/` 复制到支持 TypeScript 和 JSX 的项目中，安装 `react`、`react-dom` 和 `three`。继续用站点自己的配置启动 PostChat Magic，通过 `openChat` 回调打开它，并关闭 PostChat 的默认入口按钮。

```ts
import { installFrogTheme } from "./heoai-frog-theme";

const uninstall = installFrogTheme({
  name: "HeoAI",
  openChat: () => postChatMagic.show(),
});
```

在客户端且 `document.body` 可用时调用一次。单页应用可以在布局卸载时调用 `uninstall()`，清理入口、观察器和 3D 资源。若 PostChat 采用其他流式状态字段，可传入 `isStreaming` 回调，以替代默认的 `.postChatMagic-submit.stopping` 检测。

主题针对 PostChat Magic 的 `#postChatMagic` 对话框以及其中的欢迎区、输入区和消息列表。样式随 `src/index.ts` 引入。项目用 `html.dark` 切换深色模式，可在 `src/theme.css` 调整主题色。支持系统「减少动态效果」设置，WebGL 不可用时显示静态青蛙。

接入文档见 [PostChat 官方站点](https://ai.zhheo.com/)。
