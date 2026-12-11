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

**Vite + Bun 是唯一默认构建链。** webpack 已降级为显式 legacy 入口，仅供沙箱
childCompiler 场景与对照验证使用，日常开发、生产构建都不经过它。

```bash
bun install
bun run dev            # Vite dev server，http://localhost:8601
bun run build          # 生产构建，约 2-3s，产物在 apps/editor/dist
bun run build:all      # 全部包与四个应用（各包仍用自己的构建器）
pnpm typecheck         # 对 .ts/.tsx 做类型检查
```

`bun run build` 会先构建 `storage` 再构建 editor。其余包（`vm` `blocks` `paint`
`render` `audio` `i18n` `svg` `parser` `fonts`）的 `browser` 字段指向 `src/`，
由 editor 的构建链直接编译源码，无需预构建。`storage` 的 `browser` 指向产物，
是唯一必须先构建的包——它仍是 webpack 构建（短，仅产库文件，不走编辑器那条 92s 的链）。

### legacy webpack（保留，非默认）

```bash
bun run dev:webpack    # webpack-dev-server
bun run build:webpack  # webpack 生产构建（约 92s）
bun run watch:webpack  # webpack --watch
```

三个入口都以 `:webpack` 显式后缀标记，默认脚本里没有任何一个指向 webpack。

### Vite 兼容层

上游代码假设 webpack 4 的运行时与 loader 生态，Vite 侧用 `apps/editor/vite-plugins/`
下的 6 个插件补齐，不改任何业务源码（同一份源码仍能被 webpack 构建）：

| 插件 | 解决的问题 |
|---|---|
| `webpack-loader-compat` | 10 处 inline loader（`raw` / `url` / `base64` / `arraybuffer` / `css` / `ify` / `tw-recolor`） |
| `json-import` | Vite 8 dev 侧没有 JSON 插件，`.json` 被当 JS 解析报 500 |
| `umd-default-export` | 246 个 react-intl UMD locale 文件没有 ESM 导出 |
| `css-modules-compat` | 171 处 `import styles from './x.css'`，上游开的是 CSS Modules + camelCase |
| `cjs-named-exports` | `brand.js`、vm 内部 CJS 深引用、`.cjs` 的 hex URL |
| `sync-require` | `app-state-hoc` 的条件 require、addon 生成文件里的 lazy-require |

另外 `vite.config.mjs` 显式处理了 webpack 自动注入但 Vite 没有的全局（`process` /
`global` / `__webpack_public_path__`）、Node 内置模块 polyfill（`events`），以及
45 个预打包依赖（漏列会在浏览器加载时触发二次预打包，已发出的请求全部 504）。

### 已知限制

- iframe 沙箱（`tw-load-script-as-plain-text`）依赖 webpack childCompiler，Vite 侧
  退化为「读源码原文」，`srcdoc` 注入会失败。unsandboxed 模式与内置扩展不受影响。
- Vite 产物与 webpack 产物的 CSS 类名 hash 不同（各自独立算法），功能等价但字节不一致。
- webpack 构建缓存方面：项目跑在 webpack 4.47，`cache: {type:'filesystem'}` 是 webpack 5
  API，会被静默忽略。实际生效的是 babel-loader 的 `cacheDirectory`，把单包热构建从
  38s 压到 22s。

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
