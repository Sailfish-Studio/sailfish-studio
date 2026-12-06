# Sailfish Studio

块编程编辑器。本仓库是完整实现，`packages/` 下是运行时与渲染管线，`apps/` 下是可交付应用。

## 结构

```
packages/
  vm/        虚拟机：线程调度、积木执行、编译目标
  render/    WebGL 舞台渲染器
  paint/     造型编辑器
  blocks/    积木定义与 Blockly 分支
  audio/     音频引擎
  svg/       SVG 解析与造型规范化
  fonts/     渲染所需字体资源
  storage/   资源加载与项目存储后端
  parser/    sb2 / sb3 项目格式解析
  i18n/      翻译资源与提取脚本
  sandbox/   隔离 iframe 加载器
  extensions/扩展实现与扩展站
apps/
  editor/    编辑器应用（web）
  desktop/   Electron 桌面端
  packager/  项目导出为独立 HTML / 可执行文件
  docs/      文档站
tools/
  types/     跨包共享类型声明
```

包之间只通过 `@sailfish/*` 的公开入口互相引用，不使用相对路径跨包。依赖关系由
`pnpm-workspace.yaml` 声明，构建顺序由 pnpm 按依赖图拓扑排序，不依赖手写脚本。

## 开发

```bash
pnpm install
pnpm dev            # 启动编辑器开发服务器
pnpm build          # 构建全部包与四个应用
pnpm typecheck      # 对 .ts/.tsx 做类型检查
```

`pnpm build` 串联编辑器、桌面端、导出器与文档站。桌面端的 `electron:package:dir`
需要 Electron 二进制，不在默认构建链里。

## 与上游的关系

本项目派生自 [TurboWarp](https://github.com/TurboWarp)，保留各包原有的许可证
（编辑器与运行时为 BSD-3-Clause，导出器为 MPL-2.0，详见各目录下的 `LICENSE`）。

派生方式不是长期并行的 fork 分支，而是把上游各仓库的源码**收进同一个 pnpm
workspace 并重命名包**。因此与上游同步时不能直接 `git merge`，需要按目录逐个
对照，冲突点集中在：

| 类别 | 处理方式 |
|---|---|
| 包名与 workspace 引用 | 统一改成 `@sailfish/*`，`package.json` 用 `workspace:*` |
| 品牌文案 | 只改用户可见处，注释与 URL 里的上游署名保持原样 |
| 域名 | 扩展、云变量、沙箱、更新检查**仍指向上游真实地址**，等自有域名就绪后再切换 |
| redux action type | 前缀由 `scratch-*/*` 改为 `@sailfish/*`，纯内部标识 |
| 构建脚本 | 各包 `entry` key 统一为 `index`，产物统一 `dist/index.js` |

## 品牌约定

- 主色 `#2E90F0`：菜单栏、主按钮等白字承载面。对比度 3.30:1，与上游红色主题持平。
- 亮色 `#3B9EFF`：装饰、图标渐变等不承载正文的位置。
- 深色 `#1E7FE0`：应用图标底色与 hover 态，保证 16px 下仍有辨识度。
- 浅底 `#E3F2FF`：扩展类目底色。

默认 accent 在 `apps/editor/src/lib/themes/accent/sailfish.ts`，同时保留上游的
red / blue / purple / rainbow 供用户切换。

## 版本与发布

所有包统一版本号，随仓库一起发布。`workspace:*` 是唯一的内部依赖写法，
不允许出现 `github:` 或 `file:` 形式的内部依赖。
