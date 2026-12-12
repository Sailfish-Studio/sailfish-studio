# 这个工作区到底是什么

给「结构看不懂」一个解释：这里现在是 **1 个编辑器 + 25 个库包**，每个包仍是独立 git 仓库
（`packages/` 下每个目录都有自己的 `.git`），只是本地用 bun workspace 把它们铺在一层里方便联调。

## 一、包的来源

绝大部分是 TurboWarp（以及它自己的上游 Scratch）的 fork，不是新写的：

| 本地包 | 上游 |
|---|---|
| sailfish-editor | TurboWarp/scratch-gui |
| sailfish-vm | TurboWarp/scratch-vm |
| sailfish-render | TurboWarp/scratch-render |
| sailfish-storage | TurboWarp/scratch-storage |
| sailfish-svg | TurboWarp/scratch-svg-renderer |
| sailfish-audio | TurboWarp/scratch-audio |
| sailfish-fonts | TurboWarp/scratch-render-fonts |
| sailfish-parser | TurboWarp/scratch-parser |
| sailfish-paint | TurboWarp/scratch-paint |
| sailfish-blocks | TurboWarp/scratch-blocks |
| sailfish-i18n | TurboWarp/scratch-l10n |
| sailfish-packager / desktop / docs / extensions / sandbox | TurboWarp 对应仓库 |
| sailfish-types | Sailfish 自己写的类型包 |

另外 9 个是这次新 fork 的第三方小库（原来以 npm 依赖 `@turbowarp/*` 引用，现在归 org）：

`nanolog` `startaudiocontext` `json` `sb3fix` `ancient-hull` `jszip` `paper` `scratchblocks` `sbdl`

## 二、本次迁移改了什么（只改工程层）

按仓库统计的净改动（浅克隆的初始提交 → 迁移后）：

| 仓库 | 文件数 | 增/删 |
|---|---|---|
| editor | 63 | +602 / −1280 |
| vm | 148 | +876 / −903 |
| paint | 64 | +86 / −221 |
| render | 26 | +97 / −203 |
| storage | 20 | +81 / −159 |
| svg | 17 | +76 / −150 |
| audio | 18 | +45 / −77 |
| parser | 16 | +79 / −61 |
| fonts | 3 | +88 / −113 |
| packager | 11 | +64 / −266 |
| blocks / i18n / docs / extensions / desktop / sbdl / paper | 1–3 | 少量 |

净删除多于新增：删掉的是 webpack/babel/loader 样板，不是功能。

改动只有三类：

1. **工具链**：webpack → Vite，npm/pnpm → bun，多页入口，`workspace:*` 依赖。
2. **模块格式**：CommonJS `require/module.exports` → `import/export`；`!loader!` 语法 → `?raw/?url/?inline/?recolor`；worker/brfs 等写法换成 Vite 原生写法。
3. **品牌与服务地址**：域名集中到 `service-endpoints.js`；`@turbowarp/*` 换成本地 fork。

**功能层几乎没有动**，只有少数几处是有意改变行为：

- Blockly 图标/音效资源在 Vite 下 404 → 新增 `blocks-media` 插件（恢复图标，属于修复）。
- 精灵水印在 `costumeURL` 为空时不渲染 `<img>`（去掉裂图）。
- vm 的 platform URL、packager 的隐私页链接指向自有值。
- **退化项**：iframe 扩展沙箱原来是 webpack childCompiler 产出的独立 bundle，Vite 没有等价能力，目前显式抛错；worker 沙箱可用。这是唯一的功能性退步。

## 三、为什么读起来「看不懂」

- 文件级 diff 很大，但 90% 是同一类机械替换（`const x = require(...)` → `import x from ...`），按类别扫而不是逐行读。
- 目录从「每个仓一份 node_modules + 一份 webpack 配置」变成「根 workspace + 每包源码」，少了重复配置，但层级多了。
- 新增了 9 个 fork 包，`packages/` 从 16 个变 25 个。

## 四、想恢复成「原版那种结构」的两条路

1. **保持现状（推荐）**：仓库仍是一项目一仓，workspace 只是本地的开发容器；发布时把 `workspace:*` 换成 `github:Sailfish-Studio/<repo>#master` 即可回到 org 原有依赖模型。
2. **完全回退**：每个仓的 git 历史里迁移是一个独立 commit，`git revert <sha>` 即可回到迁移前；但 webpack 配置与 CJS 也会一起回来，且 Pages 部署要重做。

## 五、当前不再由迁移负责的遗留

- find-bar 插件在 tab 行里的位置（addon 自身布局，与迁移无关）。
- packager / docs / desktop 内部还有少量上游域名与脚本。
