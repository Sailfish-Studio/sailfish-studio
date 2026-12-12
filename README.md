# Sailfish Studio

块编程编辑器。基于 TurboWarp / Scratch，工具链是 **Vite + Bun + 原生 ESM**。

这个目录是**本地开发工作区**（bun workspace）：把 26 个独立仓库铺在一层里联调。
每个子目录都是独立的 git 仓库，远端仍在 `github.com/Sailfish-Studio` 下。

## 目录

```
sailfish-editor/        编辑器（React + Blockly，Vite 多页应用）
packages/               自己维护的 16 个包
  sailfish-vm/          虚拟机
  sailfish-render/      WebGL 渲染
  sailfish-storage/     资源与项目存储
  sailfish-svg/         SVG 解析与规范化
  sailfish-audio/       音频引擎
  sailfish-fonts/       渲染字体
  sailfish-parser/      sb2/sb3 解析与校验
  sailfish-paint/       造型编辑器
  sailfish-blocks/      Blockly 分支
  sailfish-i18n/        翻译
  sailfish-extensions/  扩展实现
  sailfish-packager/    项目导出器
  sailfish-desktop/     Electron 桌面端
  sailfish-docs/        文档站
  sailfish-sandbox/     隔离 iframe 加载器
  sailfish-types/       跨包类型
vendor/                 9 个上游小库的 fork（原来以 @turbowarp/* 引用）
  nanolog / startaudiocontext / json / sb3fix / ancient-hull / jszip / paper / scratchblocks / sbdl
```

## 常用命令

```bash
bun install                      # 一次装完整个工作区
cd sailfish-editor
PORT=8601 bun run dev            # http://127.0.0.1:8601
bun run build                    # 多页产物 → dist/
bun test test/                   # 单测
```

## 依赖约定

- 本地开发：包之间用 `workspace:*`，改一个包立刻对编辑器生效。
- 发布/单独使用时：把 `workspace:*` 换成 `github:Sailfish-Studio/<repo>#master`（fork 用 `#main`）。

## 阅读顺序

1. 本文件：知道东西在哪。
2. [ARCHITECTURE.md](ARCHITECTURE.md)：每个包对应哪个上游、这次迁移改了什么、还有哪些遗留。

## 注意

- 子目录是独立仓库，**在根目录不要提交**它们（已在 `.gitignore` 排除）。
- 需要逐仓提交/推送时，进入对应子目录操作。
- iframe 扩展沙箱目前不可用（见 ARCHITECTURE.md「遗留」）。
