# Sailfish Studio 工作区迁移记录

把 org 下 18 个仓库从「webpack + pnpm + CommonJS」时代迁移到「Vite + Bun workspace + 原生 ESM」。
本文件记录已完成项、验证方式，以及仍需人接手的收尾项。

## 当前结构

```
/root/sailfish-studio
├── package.json          # bun workspace 根（private）
├── bun.lock
├── sailfish-editor/      # 编辑器（Vite 多页应用）
└── packages/             # 16 个兄弟包，workspace:* 互相引用
    ├── sailfish-vm/  render/  storage/  svg/  audio/  fonts/  parser/  paint/
    ├── sailfish-blocks/  i18n/  extensions/  types/  sandbox/
    └── sailfish-docs/  packager/  desktop/
```

包与包之间用 `workspace:*`，不再是 `github:Sailfish-Studio/...#master`，本地改动即时生效。

## 运行

```bash
bun install
cd sailfish-editor
PORT=8601 bun run dev     # http://127.0.0.1:8601
bun run build             # 多页产物：index/player/embed/fullscreen/addons/credits
bun test test/            # 33 个单测
```

## 已完成

### 工具链
- bun workspace 统一管理 17 个包；`bun install` 约 15s，`bun run build` 约 2s。
- 编辑器删除 `webpack.config.js`、`.babelrc`、webpack 系脚本与 80+ 个依赖。
- 所有兄弟包的 `webpack.config.js` 与 webpack/babel/loader 依赖均已删除。
- Vite 配置为多页构建，恢复 webpack 时代的六个入口页面。

### 包源码 ESM 化（CJS + webpack loader 语法全部移除）
- `vm`（140 文件 / 514 处 require）、`render`、`storage`、`svg`、`audio`、`fonts`、`parser`、`paint` 已全部是 ESM。
- 包内资源改为 Vite 原生写法：
  - 字体/音乐资源 → 静态 `import`（返回 URL）
  - storage 内置资源 → `?inline` + base64 解码
  - paint 换色图标 → `?recolor` 自定义查询
  - 扩展 worker → `new Worker(new URL(...), {type:'module'})`
  - service worker → `?url`
- 循环依赖处理：`blocks` 缓存模块改为可变对象 + 由 `blocks.js` 覆盖，替代 CJS 部分导出。
- 删除的兼容垫片：`webpack-loader-compat`、`cjs-asset-inline`（资源内联）；保留的 `inline-node-reads` 只是 brfs 的构建期等价实现（linebreak/grapheme-breaker 需要）。

### 品牌与服务地址
- 编辑器：`src/lib/service-endpoints.js` 是唯一出口，可用 `VITE_SAILFISH_*` 环境变量覆盖。
- vm：`src/service-endpoints.js` 同样收敛扩展 CDN 等默认值。
- packager：brand 指向 org，隐私页未就绪时隐藏链接。
- 署名保留 “fork of TurboWarp” 并链接上游仓库（许可证要求）。

## 待办（需要仓库/权限或后续设计）

1. **迁移分支待合并**：16 个仓的改动已提交并推到 `migrate/vite-bun` 分支，各开了一个 PR
   （sailfish-editor / vm / render / storage / svg / audio / fonts / parser / paint /
   blocks / i18n / packager / docs / extensions / desktop / sbdl）。
   合并后本地 workspace 与远端保持一致。
   9 个 fork（nanolog、startaudiocontext、json、sb3fix、ancient-hull、jszip、paper、
   scratchblocks、sbdl）已建仓并推送。各包仍使用 workspace:* 以便本地联调；
   若要让单独 clone 的仓库可独立安装，需要改回 `github:Sailfish-Studio/<repo>#main`。
2. **iframe 扩展沙箱**：入口需要独立构建产物（原 webpack childCompiler 能力），目前显式抛错降级；
   worker 沙箱可用。见 `packages/sailfish-vm/src/extension-support/tw-iframe-extension-worker.js`。
3. **上游服务默认值**：扩展 CDN / 云变量 / 项目元数据 / 文档站仍默认指向上游，已集中到
   `sailfish-editor/src/lib/service-endpoints.js` 与 `sailfish-vm/src/service-endpoints.js`，
   自有域名就绪后用 `VITE_SAILFISH_*` 覆盖即可。
4. **视觉小问题**：find-bar 插件插入 tab list 后位置不对；addon 的 mute 图标 data URI 失效。
5. **packager / desktop / docs** 内部仍有少量上游域名与构建脚本未逐仓清理。

## 验证基线

- `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8601/` → 200
- Playwright：编辑器 0 console error、109 个积木、拖拽 + 绿旗可用；五个子页面均可加载。
- `bun run build` → 成功，`dist/` 约 19MB。
