import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {webpackInlineLoaderCompat} from './vite-plugins/webpack-loader-compat.mjs';
import {jsonImport} from './vite-plugins/json-import.mjs';
import {umdDefaultExport} from './vite-plugins/umd-default-export.mjs';
import {cssModulesCompat} from './vite-plugins/css-modules-compat.mjs';
import {cjsNamedExports} from './vite-plugins/cjs-named-exports.mjs';
import {syncRequire} from './vite-plugins/sync-require.mjs';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.ROOT || '/';

// @why 这 7 个包是纯 CommonJS（vm 里 514 处 require、render 54、audio 23、storage 34、
// svg 27、parser 89、fonts 7），源码里没有任何 import/export。Vite 的 dev server 直接
// 把源码发给浏览器执行，遇到 require 会抛 "require is not defined"。
// @constraint 必须显式列进 optimizeDeps.include。它们是 pnpm 的 workspace 软链接，
// Vite 默认把 linked 包当源码（不预打包），只有写进 include 才会交给 esbuild 转成 ESM。
// @constraint 新增 CJS 包时要同步加进来，否则症状是运行时报 require 未定义，不是构建失败。
// @constraint 不要把 @sailfish/parser 列进来：editor 没有任何地方直接引用它，它只被
// vm 内部 require，会随 vm 的预打包一起被内联。从 editor 根解析不到它，写进 include
// 只会得到 "Failed to resolve dependency" 警告。
// @constraint @sailfish/fonts 必须列进来：它被 alias 指向 src/lib/tw-scratch-render-fonts.js，
// 那是个 CJS 文件（require('./xxx.woff2')），不预打包就会在浏览器里报 require 未定义。
const CJS_PACKAGES = [
    // 7 个 workspace 内的 CJS 包
    '@sailfish/vm',
    '@sailfish/render',
    '@sailfish/audio',
    '@sailfish/storage',
    '@sailfish/svg',
    '@sailfish/fonts',
    // @why 这些外部包的 CJS 依赖藏在 vm 的预打包产物里，Vite 的静态扫描看不到。
    // 不在启动时一次列全，浏览器加载时会逐批发现新依赖并触发二次预打包，
    // 已发出的请求全部 504 (Outdated Optimize Dep) + 自动 reload，
    // 表现为页面反复白屏闪烁，且每次刷新的报错都不一样。
    '@microbit/microbit-universal-hex',
    '@turbowarp/jszip',
    '@turbowarp/nanolog',
    '@turbowarp/startaudiocontext',
    'balance-text',
    'bowser',
    'classnames',
    'computed-style-to-inline-style',
    'dapjs',
    'get-float-time-domain-data',
    'get-user-media-promise',
    'js-base64',
    'keymirror',
    'lodash.bindall',
    'lodash.debounce',
    'lodash.defaultsdeep',
    'lodash.omit',
    'lodash.throttle',
    'omggif',
    'papaparse',
    'prop-types',
    'query-string',
    'react-contextmenu',
    'react-draggable',
    'react-intl',
    'react-modal',
    'react-popover',
    'react-redux',
    'react-responsive',
    'react-string-replace',
    'react-style-proptype',
    'react-tabs',
    'react-tooltip',
    'react-virtualized',
    'redux',
    'regenerator-runtime/runtime',
    'to-style',
    'wav-encoder',
    'xhr',
];

export default defineConfig({
    root: dirname,
    base: ROOT,
    // webpack 的 CopyWebpackPlugin 把 static/ 平铺到产物根目录，Vite 用 publicDir 等价实现
    publicDir: path.resolve(dirname, 'static'),
    plugins: [
        // @why 挂两处是必须的：这个插件在 Vite 侧处理 ESM 源码（editor 自己的
        // `!raw-loader!` 导入），在 rolldownOptions 侧处理 CJS 包的预打包
        // （vm/render/storage 里的 require('worker-loader!...')）。漏掉任一处都会
        // 出现 "No such file or directory" 而不是语法错误，很难从报错反推。
        webpackInlineLoaderCompat(),
        jsonImport(),
        umdDefaultExport(),
        cssModulesCompat(),
        cjsNamedExports(),
        syncRequire(),
        react({
            // @why 上游代码把 JSX 写在 .js 里（scratch-gui 的历史惯例），插件默认只处理
            // .jsx/.tsx，不放宽 include 的话 .js 里的 JSX 会原样进浏览器然后语法报错。
            include: ['**/*.js', '**/*.jsx'],
            // @constraint 项目跑 React 16.14，没有完整的 jsx-runtime 支持，
            // 必须走 classic 运行时（React.createElement），不能自动注入 jsx()。
            jsxRuntime: 'classic'
        })
    ],
    define: {
        // @constraint global / Buffer 是 webpack 自动注入的 Node 全局，vm 与若干
        // 依赖（buffer、events polyfill）在模块初始化时直接读它们。Vite 只跑浏览器
        // ESM，不注入，症状是 "global is not defined" 且发生在预打包产物里
        // —— 源码里搜不到，很容易误判成依赖问题。
        global: 'globalThis',
        Buffer: 'globalThis.Buffer',
        // @why 上游有 src/playground/public-path.js 做 `__webpack_public_path__ = ROOT`，
        // 那是 webpack 运行时全局变量，Vite 里不存在。不定义会在入口第一行抛
        // ReferenceError，页面直接白屏且没有任何网络错误 —— 极难定位。
        // @constraint Vite 的 base 配置已经静态处理了 publicPath，这里给个全局
        // 空壳只为让赋值语句不炸，它不参与资源 URL 解析。
        __webpack_public_path__: 'globalThis.__webpack_public_path__',
        // 运行时引用未定义变量，而不是构建报错 —— 症状是页面白屏 + ReferenceError。
        'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
        'process.env.DEBUG': JSON.stringify(process.env.DEBUG === 'true'),
        'process.env.ROOT': JSON.stringify(ROOT),
        'process.env.ROUTING_STYLE': JSON.stringify(process.env.ROUTING_STYLE || 'filehash'),
        'process.env.ENABLE_SERVICE_WORKER': JSON.stringify(process.env.ENABLE_SERVICE_WORKER || ''),
        'process.env.ENABLE_WINDCHIMES': JSON.stringify(process.env.ENABLE_WINDCHIMES || '')
    },
    resolve: {
        alias: {
            // 与 webpack.config.js 的 alias 保持一致，两个包都在 gui 内部替换实现
            'text-encoding': path.resolve(dirname, 'src/lib/tw-text-encoder'),
            '@sailfish/fonts': path.resolve(dirname, 'src/lib/tw-scratch-render-fonts'),
            // @why vm/runtime.js、target.js、tw-font-manager.js 都 `require('events')`
            // 并直接 `class X extends EventEmitter`。Rolldown 把 Node 内置模块
            // 替换成浏览器 external 后返回的是命名空间对象，Class extends 会报
            // "Class extends value [object Object] is not a constructor"。
            // @constraint 必须显式 alias 到 npm 的 events polyfill，Vite 默认不处理
            // 裸 `events` 到浏览器的映射。用绝对路径避免 Node 内置模块优先。
            // @why render 用 `require('!ify-loader!linebreak')`，webpack 侧 alias
            // 掉了整个 inline 表达式。Vite 没有 ify-loader，直接把带前缀的
            // specifier aliases 到裸包名（必须在 KNOWN_LOADER 之前拦住）。
            '!ify-loader!linebreak': 'linebreak',
            '!ify-loader!grapheme-breaker': 'grapheme-breaker',
            events: path.resolve(dirname, 'node_modules/events/events.js'),
            // @why react-virtualized@9 的 dist/es 里带着 flow 的类型导入
            // （`import { bpfrpt_proptype_WindowScroller } from '../WindowScroller.js'`），
            // 那个符号运行时根本不存在，webpack 静默容忍，Rolldown 直接判 MISSING_EXPORT。
            // 指向 dist/commonjs 就绕开了 —— dev 阶段不 care tree-shaking 损失。
            'react-virtualized': path.resolve(
                dirname,
                'node_modules/react-virtualized/dist/commonjs/index.js'
            )
        }
    },
    optimizeDeps: {
        include: CJS_PACKAGES,
        // @constraint Vite 8 换成了 Rolldown 内核，esbuildOptions 已标记 deprecated
        // 且不会作用于预打包。插件必须挂在这里，否则 CJS 包里的 inline loader 语法
        // 会在预打包阶段报 "No such file or directory"。
        rolldownOptions: {
            plugins: [webpackInlineLoaderCompat()]
        }
    },
    server: {
        port: Number(process.env.PORT) || 8601,
        host: '0.0.0.0',
        // @why 共享内存需要跨源隔离，否则 vm 的 workaround 路径会退化。
        // 与 webpack.config.js 的 devServer.headers 保持一致。
        headers: {
            'Document-Isolation-Policy': 'isolate-and-credentialless'
        }
    }
});
