# Sailfish Studio

块编程编辑器，基于 TurboWarp / Scratch 的 fork。工具链：**Vite + Bun + 原生 ESM**。

组织下**一项目一仓**，包之间通过 git 引用互相依赖（`github:Sailfish-Studio/<repo>#master`）。
每个仓库都能单独 clone、单独安装、单独构建。

## 应用（4）

| 仓库 | 说明 |
|---|---|
| [sailfish-editor](https://github.com/Sailfish-Studio/sailfish-editor) | GUI：编辑器 + player + embed + fullscreen + addons 设置 + credits，6 个入口 |
| [sailfish-desktop](https://github.com/Sailfish-Studio/sailfish-desktop) | Electron 桌面端 |
| [sailfish-packager](https://github.com/Sailfish-Studio/sailfish-packager) | 项目导出器：HTML / zip / 独立播放器 |
| [sailfish-docs](https://github.com/Sailfish-Studio/sailfish-docs) | 文档站 |

## 核心库（13）

| 仓库 | 说明 |
|---|---|
| [sailfish-vm](https://github.com/Sailfish-Studio/sailfish-vm) | 虚拟机：积木执行、线程调度、JS 编译器 |
| [sailfish-render](https://github.com/Sailfish-Studio/sailfish-render) | WebGL 舞台渲染器 |
| [sailfish-storage](https://github.com/Sailfish-Studio/sailfish-storage) | 资源与项目存储 |
| [sailfish-svg](https://github.com/Sailfish-Studio/sailfish-svg) | SVG 解析与造型规范化 |
| [sailfish-audio](https://github.com/Sailfish-Studio/sailfish-audio) | 音频引擎 |
| [sailfish-fonts](https://github.com/Sailfish-Studio/sailfish-fonts) | 渲染字体（woff2） |
| [sailfish-parser](https://github.com/Sailfish-Studio/sailfish-parser) | sb2 / sb3 项目解析与校验 |
| [sailfish-paint](https://github.com/Sailfish-Studio/sailfish-paint) | 造型编辑器 |
| [sailfish-blocks](https://github.com/Sailfish-Studio/sailfish-blocks) | Blockly 分支：积木渲染、工具箱 |
| [sailfish-i18n](https://github.com/Sailfish-Studio/sailfish-i18n) | 界面翻译与语言包 |
| [sailfish-extensions](https://github.com/Sailfish-Studio/sailfish-extensions) | 内置扩展集合 |
| [sailfish-sandbox](https://github.com/Sailfish-Studio/sailfish-sandbox) | 隔离 iframe 加载器 |
| [sailfish-types](https://github.com/Sailfish-Studio/sailfish-types) | 跨包共享类型声明 |

## 第三方库 fork（9）

上游 `@turbowarp/*` 依赖，现归 org 维护：

[sailfish-jszip](https://github.com/Sailfish-Studio/sailfish-jszip) ·
[sailfish-scratchblocks](https://github.com/Sailfish-Studio/sailfish-scratchblocks) ·
[sailfish-sbdl](https://github.com/Sailfish-Studio/sailfish-sbdl) ·
[sailfish-sb3fix](https://github.com/Sailfish-Studio/sailfish-sb3fix) ·
[sailfish-json](https://github.com/Sailfish-Studio/sailfish-json) ·
[sailfish-paper](https://github.com/Sailfish-Studio/sailfish-paper) ·
[sailfish-ancient-hull](https://github.com/Sailfish-Studio/sailfish-ancient-hull) ·
[sailfish-nanolog](https://github.com/Sailfish-Studio/sailfish-nanolog) ·
[sailfish-startaudiocontext](https://github.com/Sailfish-Studio/sailfish-startaudiocontext)

## 编辑器依赖哪些

```
editor → vm, render, storage, svg, audio, fonts, paint, blocks, i18n
       → jszip, nanolog, startaudiocontext, sb3fix, ancient-hull, paper
vm     → parser, svg, json, jszip, nanolog
render → storage, svg, ancient-hull, nanolog
paint  → fonts, paper, nanolog
parser → json, sb3fix, jszip
```

其余仓库（desktop / packager / docs / extensions / sandbox / types / scratchblocks / sbdl）不被编辑器直接依赖，各自独立。

## 开发

```bash
git clone https://github.com/Sailfish-Studio/sailfish-editor.git
cd sailfish-editor
bun install
PORT=8601 bun run dev
```

## 状态

- 所有仓库已完成 webpack → Vite、CJS → ESM 迁移，可独立安装 / 构建。
- 未完成：云变量服务端、扩展 iframe/worker 沙箱（unsandboxed 可用）。
