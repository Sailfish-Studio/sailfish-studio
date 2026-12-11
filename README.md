# Sailfish Studio

块编程编辑器。基于 [TurboWarp](https://github.com/TurboWarp) 派生,品牌与主题改为旗鱼工作室,工具链升级为 Vite + Bun + TypeScript。

本组织采用**一项目一仓**,各仓库独立、直接通过 git 引用互相依赖(照搬上游 TurboWarp 的做法),不经过 npm registry,也无 submodule 或聚合层。

## 仓库

### 应用

| 仓库 | 说明 |
|---|---|
| [sailfish-editor](https://github.com/Sailfish-Studio/sailfish-editor) | 编辑器(web),Vite + Bun 构建 |
| [sailfish-desktop](https://github.com/Sailfish-Studio/sailfish-desktop) | Electron 桌面端 |
| [sailfish-packager](https://github.com/Sailfish-Studio/sailfish-packager) | 项目导出器 |
| [sailfish-docs](https://github.com/Sailfish-Studio/sailfish-docs) | 文档站 |

### 核心库

| 仓库 | 说明 |
|---|---|
| [sailfish-vm](https://github.com/Sailfish-Studio/sailfish-vm) | 虚拟机:线程调度、积木执行、编译目标 |
| [sailfish-blocks](https://github.com/Sailfish-Studio/sailfish-blocks) | 积木定义与 Blockly 分支 |
| [sailfish-render](https://github.com/Sailfish-Studio/sailfish-render) | WebGL 舞台渲染器 |
| [sailfish-audio](https://github.com/Sailfish-Studio/sailfish-audio) | 音频引擎 |
| [sailfish-svg](https://github.com/Sailfish-Studio/sailfish-svg) | SVG 解析与造型规范化 |
| [sailfish-parser](https://github.com/Sailfish-Studio/sailfish-parser) | sb2 / sb3 项目格式解析 |
| [sailfish-storage](https://github.com/Sailfish-Studio/sailfish-storage) | 资源加载与项目存储 |
| [sailfish-paint](https://github.com/Sailfish-Studio/sailfish-paint) | 造型编辑器 |
| [sailfish-fonts](https://github.com/Sailfish-Studio/sailfish-fonts) | 渲染所需字体 |
| [sailfish-i18n](https://github.com/Sailfish-Studio/sailfish-i18n) | 翻译资源 |
| [sailfish-extensions](https://github.com/Sailfish-Studio/sailfish-extensions) | 扩展实现 |
| [sailfish-sandbox](https://github.com/Sailfish-Studio/sailfish-sandbox) | 隔离 iframe 加载器 |
| [sailfish-types](https://github.com/Sailfish-Studio/sailfish-types) | 跨项目共享类型声明 |

## 依赖方式

包与包之间用包名 `@sailfish/*` 引用,版本写 git 地址:

```json
"@sailfish/vm": "github:Sailfish-Studio/sailfish-vm#master"
```

各包的 `browser`/`main` 指向 `src/`,源码即入口,安装时无需构建。

## 品牌

- 主色 `#2E90F0`,亮色 `#3B9EFF`,图标底色 `#1E7FE0`。
- 扩展、云变量、更新检查等域名暂沿用上游,待自有域名就绪后切换。
