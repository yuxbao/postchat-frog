# PostChat Frog

[简体中文](README.md) · [English](README.en.md)

[![PostChat Magic](https://img.shields.io/badge/PostChat-Magic-456716?style=flat-square)](https://ai.zhheo.com/)
[![React](https://img.shields.io/badge/React-19-527a2a?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r187-619139?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![MIT](https://img.shields.io/badge/License-MIT-456716?style=flat-square)](LICENSE)

**给 HeoAI 的 PostChat Magic 加一只会眨眼的 3D 青蛙。** 青蛙平时待在半透明的圆形入口里，打开聊天后移到窗口顶部，随着思考、回答、完成和限流切换表情。消息在它下方独立滚动，浅色和深色主题都采用绿色配色。

## 演示

[![3D 青蛙随鼠标转动的演示](docs/demo.gif)](docs/demo.mp4)

[查看 MP4 演示](docs/demo.mp4)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

本地演示会模拟消息状态，可以直接体验青蛙的表情变化。运行 `pnpm check` 检查类型，运行 `pnpm build` 构建演示。

## 接入 PostChat Magic

1. 将 `src/` 复制到支持 TypeScript 和 JSX 的项目中，安装 `react`、`react-dom` 和 `three`。
2. 初始化自己的 PostChat Magic 实例，关闭其默认入口按钮。
3. 在客户端的 `document.body` 可用后调用 `installFrogTheme`。

```ts
import { installFrogTheme } from "./postchat-frog";

const uninstall = installFrogTheme({
  name: "HeoAI",
  openChat: () => postChatMagic.show(),
});
```

`openChat` 调用现有的 PostChat 实例。主题默认通过发送按钮的 `.stopping` 类识别流式回复，也可传入 `isStreaming` 回调。单页应用在布局卸载时调用 `uninstall()`，即可清理入口、观察器和 3D 资源。

在 `src/theme.css` 调整绿调、表面颜色和按钮透明度。为 `html` 添加 `dark` 类可启用深色模式。开启系统「减少动态效果」时青蛙保持静止，WebGL 不可用时显示静态图标。

## 来源与致谢

感谢 **@carolinaraulino** 在 21st.dev 分享原版青蛙造型、表情动画和玻璃名牌。PostChat Frog 在此基础上接入了 PostChat Magic 的聊天状态和布局。如果你喜欢这只青蛙，也欢迎到原组件页面支持作者。 [AI Agent Mascot States](https://21st.dev/@carolinaraulino/components/ai-agent-mascot)

感谢 HeoAI 提供 PostChat Magic。 [PostChat 官方站点](https://ai.zhheo.com/)
