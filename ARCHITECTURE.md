# 架构与迁移说明

## 1. 包从哪里来

大多数包是 TurboWarp（及其上游 Scratch）的 fork，左边是本地目录，右边是上游：

| 本地 | 上游 |
|---|---|
| sailfish-editor | TurboWarp/scratch-gui |
| sailfish-vm / render / storage / svg / audio / fonts / parser / paint / blocks / i18n | 对应的 TurboWarp/Scratch 仓库 |
| sailfish-packager / desktop / docs / extensions / sandbox | TurboWarp 对应仓库 |
| sailfish-types | Sailfish 自有 |
| vendor/{nanolog,startaudiocontext,json,sb3fix,ancient-hull,jszip,paper,scratchblocks,sbdl} | `@turbowarp/*` 小库，这次 fork 进 org |

## 2. 这次迁移改了什么

只改工程层，功能层几乎没动。

### 工具链
- webpack → Vite（多页：index/player/embed/fullscreen/addons/credits）
- npm/pnpm → bun
- 包之间 `github:...` → 本地 `workspace:*`
- 所有 webpack 配置、babel、loader 依赖已删除

### 模块格式
- CommonJS `require/module.exports` → 原生 `import/export`（vm 140 文件、render 54 处等）
- `!loader!` 语法 → `?raw` / `?url` / `?inline` / `?recolor`
- worker、brfs 式 `fs.readFileSync` 等换成 Vite/构建期等价写法
- 资源内联、CJS 预打包等兼容垫片已删除

### 品牌与服务地址
- 编辑器与 vm 各有一个 `service-endpoints.js`，域名集中、可用 `VITE_SAILFISH_*` 覆盖
- packager 品牌指向 org；署名保留 “fork of TurboWarp”

## 3. 有意的行为变化

- Blockly 图标/音效：Vite 下原来 404，新增 `vite-plugins/blocks-media.mjs` 恢复
- 精灵水印：没有造型时不渲染 `<img>`（去掉裂图）
- vm 的 platform URL、packager 隐私链接指向自有值

**唯一的功能性退步**：iframe 扩展沙箱。原实现依赖 webpack childCompiler 生成独立 bundle，
Vite 没有等价能力，目前显式抛错（worker 沙箱可用）。要恢复需要给该入口单独打一份可内联产物。

## 4. 遗留

- iframe 扩展沙箱（上面说的）
- packager / docs / desktop 内部还有少量上游域名与 webpack 时代脚本
- addons 的 find-bar 在 tab 行里的位置（addon 自身布局，与迁移无关）

## 5. 两条依赖路线

- 本地开发：`workspace:*`（当前）
- 发布/单仓安装：`github:Sailfish-Studio/<repo>#master`（fork 用 `#main`）
