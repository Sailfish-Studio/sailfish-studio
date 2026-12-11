const defaultsDeep = require('lodash.defaultsdeep');
const fs = require('fs');
const path = require('path');
const webpack = require('webpack');

// Plugins
const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// PostCss
const autoprefixer = require('autoprefixer');
const postcssVars = require('postcss-simple-vars');
const postcssImport = require('postcss-import');

const STATIC_PATH = process.env.STATIC_PATH || '/static';
const {APP_NAME} = require('./src/lib/brand');

// @why pnpm 把同仓的包链接到 node_modules，webpack 解析符号链接后拿到的真实路径
// 落在 ../../packages/* 下，不在 node_modules 里，所以旧的「node_modules/scratch-*」
// 正则白名单会漏掉它们 —— 症状是 JSX 语法错误，不是「找不到模块」。
// @constraint 新增带源码的 workspace 包时必须同步加进这里，否则该包不经过 babel。
const WORKSPACE_PACKAGE_DIRS = [
    'vm',
    'render',
    'paint',
    'blocks',
    'audio',
    'svg',
    'storage',
    'fonts'
];
const workspaceSources = WORKSPACE_PACKAGE_DIRS
    .map(dir => path.resolve(__dirname, '../../packages', dir, 'src'))
    .filter(dir => fs.existsSync(dir));

const root = process.env.ROOT || '';
if (root.length > 0 && !root.endsWith('/')) {
    throw new Error('If ROOT is defined, it must have a trailing slash.');
}

const htmlWebpackPluginCommon = {
    root: root,
    meta: JSON.parse(process.env.EXTRA_META || '{}'),
    APP_NAME
};

// When this changes, the path for all JS files will change, bypassing any HTTP caches
const CACHE_EPOCH = 'pentapod';

const base = {
    mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    // @why 这里刻意没有 cache 字段：本项目跑的是 webpack 4.47，`type: 'filesystem'` 是
    // webpack 5 的 API，写在这里会被静默忽略 —— 实测冷构建与热构建耗时完全一致（38s vs 38s），
    // 缓存目录里只出现 terser 自己的条目。webpack 4 唯一能跨进程复用的是 babel-loader 的
    // cacheDirectory，已经在 module.rules 里开启。
    // @constraint 想拿到模块图级别的持久缓存只能升 webpack 5，那是独立工程：
    // loader 链（css-loader 1→3+、style-loader 0.23→3+、postcss-loader 3→8+）与全部
    // plugin 都要迁移，收益是二次构建接近秒级。
    devtool: process.env.SOURCEMAP || (process.env.NODE_ENV === 'production' ? false : 'cheap-module-source-map'),
    devServer: {
        contentBase: path.resolve(__dirname, 'build'),
        host: '0.0.0.0',
        disableHostCheck: true,
        compress: true,
        port: process.env.PORT || 8601,
        headers: {
            // Enable SharedArrayBuffer
            'Document-Isolation-Policy': 'isolate-and-credentialless'
        },
        // allows ROUTING_STYLE=wildcard to work properly
        historyApiFallback: {
            rewrites: [
                {from: /^\/\d+\/?$/, to: '/index.html'},
                {from: /^\/\d+\/fullscreen\/?$/, to: '/fullscreen.html'},
                {from: /^\/\d+\/editor\/?$/, to: '/editor.html'},
                {from: /^\/\d+\/embed\/?$/, to: '/embed.html'},
                {from: /^\/addons\/?$/, to: '/addons.html'}
            ]
        }
    },
    output: {
        library: 'GUI',
        // @why 库构建（BUILD_MODE=dist）产出的是给其它包 import 的入口，文件名必须稳定，
        // 否则 main 字段无法指向它。带 contenthash 只适用于页面产物的缓存击穿。
        // @constraint base 的 output 会被 defaultsDeep 优先采用，所以这里必须同时判断
        // BUILD_MODE，否则库配置里写的 filename 会被静默忽略。
        filename: (
            process.env.NODE_ENV === 'production' ? `js/${CACHE_EPOCH}/[name].[contenthash].js` : 'js/[name].js'
        ),
        chunkFilename: (
            process.env.NODE_ENV === 'production' ? `js/${CACHE_EPOCH}/[name].[contenthash].js` : 'js/[name].js'
        ),
        publicPath: root
    },
    resolve: {
        // @why 必须让 webpack 解析符号链接。pnpm 的 node_modules 是链接结构，
        // 关掉解析会让每个包从 GUI 的 node_modules 找依赖，vm 独有的依赖全部丢失。
        symlinks: true,
        // @why .ts 必须排在 .js 前面。迁移采用「同名替换」策略（foo.js -> foo.ts），
        // 两个文件同时存在时必须让 TS 版本胜出，否则迁移静默无效。
        extensions: ['.ts', '.tsx', '.wasm', '.mjs', '.js', '.jsx', '.json'],
        alias: {
            'text-encoding$': path.resolve(__dirname, 'src/lib/tw-text-encoder'),
            '@sailfish/fonts$': path.resolve(__dirname, 'src/lib/tw-scratch-render-fonts')
        }
    },
    module: {
        rules: [{
            test: /\.(js|jsx|ts|tsx)$/,
            loader: 'babel-loader',
            include: [
                path.resolve(__dirname, 'src'),
                ...workspaceSources,
                /node_modules[\\/]scratch-[^\\/]+[\\/]src/,
                /node_modules[\\/]pify/,
                /node_modules[\\/]@vernier[\\/]godirect/
            ],
            options: {
                // Explicitly disable babelrc so we don't catch various config
                // in much lower dependencies.
                babelrc: false,
                // @why webpack 4 没有 filesystem cache，babel 的磁盘缓存是这条链上唯一
                // 能跨进程复用的东西。2567 个模块每次全量重译是 38s 里的大头。
                // @constraint cacheIdentifier 必须把 babel 配置纳入指纹：babel-loader 8
                // 的默认 identifier 只有 loader / @babel/core 版本号，改 plugins 或
                // presets 不会让缓存失效，会静默沿用改之前的产物。这里用配置文件自身的
                // mtime 兜底 —— babel options 就写在本文件里，任何改动都让缓存整体失效。
                // @side-effect 命中缓存时 react-intl 插件不执行，translations/messages/
                // 不会刷新。那是给翻译平台用的中间产物，不参与运行时。
                cacheDirectory: true,
                cacheIdentifier: [
                    process.env.NODE_ENV,
                    process.env.BUILD_MODE || 'playground',
                    fs.statSync(__filename).mtimeMs
                ].join(':'),
                plugins: [
                    ['react-intl', {
                        messagesDir: './translations/messages/'
                    }]],
                // @why preset-typescript 必须排在最后：babel 的 presets 从后往前执行，
                // 放最后意味着最先跑，先把类型语法擦掉，再交给 react/env 处理 JSX 和降级。
                // 顺序反了会在 .tsx 里报「JSX 出现在 .ts 文件」之类的解析错误。
                presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript']
            }
        },
        {
            test: /\.css$/,
            use: [{
                loader: 'style-loader'
            }, {
                loader: 'css-loader',
                options: {
                    modules: true,
                    importLoaders: 1,
                    localIdentName: '[name]_[local]_[hash:base64:5]',
                    camelCase: true
                }
            }, {
                // @why postcss-loader 4 把 plugins 移进 postcssOptions（顶层 plugins 已废弃并
                // 触发 schema 校验失败）；升到 4 是为了让 webpack 链复用 Vite 侧那套
                // PostCSS 8 插件，否则 postcss-import@16 会在 loader3 的 PostCSS 7 下拒绝启动。
                loader: 'postcss-loader',
                options: {
                    postcssOptions: {
                        plugins: [postcssImport, postcssVars, autoprefixer]
                    }
                }
            }]
        }]
    },
    plugins: [
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: 'node_modules/@sailfish/blocks/media',
                    to: 'static/blocks-media/default'
                },
                {
                    from: 'node_modules/@sailfish/blocks/media',
                    to: 'static/blocks-media/high-contrast'
                },
                {
                    from: 'src/lib/themes/blocks/high-contrast-media/blocks-media',
                    to: 'static/blocks-media/high-contrast',
                    force: true
                }
            ]
        })
    ]
};

if (!process.env.CI) {
    base.plugins.push(new webpack.ProgressPlugin());
}

// @why 页面产物与库产物是两种消费方式：页面向浏览器交付，靠 contenthash 做缓存击穿；
// 库给其它包 import，文件名必须稳定才能写进 package.json 的 main。
// @constraint 二者的 output 规则互相冲突，且 defaultsDeep 会让 base 的规则胜出，
// 因此拆成两个配置按 BUILD_MODE 单跑，而不是塞进同一个 webpack 调用里。
const playgroundConfig = defaultsDeep({}, base, {
        entry: {
            'editor': './src/playground/editor.jsx',
            'player': './src/playground/player.jsx',
            'fullscreen': './src/playground/fullscreen.jsx',
            'embed': './src/playground/embed.jsx',
            'addon-settings': './src/playground/addon-settings.jsx',
            'credits': './src/playground/credits/credits.jsx'
        },
        output: {
            path: path.resolve(__dirname, 'build')
        },
        module: {
            rules: base.module.rules.concat([
                {
                    test: /\.(svg|png|wav|mp3|gif|jpg|woff2|hex)$/,
                    loader: 'url-loader',
                    options: {
                        limit: 2048,
                        outputPath: 'static/assets/',
                        esModule: false
                    }
                }
            ])
        },
        optimization: {
            splitChunks: {
                chunks: 'all',
                minChunks: 2,
                minSize: 50000,
                maxInitialRequests: 5
            }
        },
        plugins: base.plugins.concat([
            new webpack.DefinePlugin({
                'process.env.NODE_ENV': `"${process.env.NODE_ENV}"`,
                'process.env.DEBUG': Boolean(process.env.DEBUG),
                'process.env.ENABLE_SERVICE_WORKER': JSON.stringify(process.env.ENABLE_SERVICE_WORKER || ''),
                'process.env.ROOT': JSON.stringify(root),
                'process.env.ROUTING_STYLE': JSON.stringify(process.env.ROUTING_STYLE || 'filehash'),
                'process.env.ENABLE_WINDCHIMES': JSON.stringify(process.env.ENABLE_WINDCHIMES || '')
            }),
            new HtmlWebpackPlugin({
                chunks: ['editor'],
                template: 'src/playground/index.ejs',
                filename: 'editor.html',
                title: `${APP_NAME} - a block programming editor`,
                isEditor: true,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['player'],
                template: 'src/playground/index.ejs',
                filename: 'index.html',
                title: `${APP_NAME} - a block programming editor`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['fullscreen'],
                template: 'src/playground/index.ejs',
                filename: 'fullscreen.html',
                title: `${APP_NAME} - a block programming editor`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['embed'],
                template: 'src/playground/embed.ejs',
                filename: 'embed.html',
                title: `Embedded Project - ${APP_NAME}`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['addon-settings'],
                template: 'src/playground/simple.ejs',
                filename: 'addons.html',
                title: `Addon Settings - ${APP_NAME}`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['credits'],
                template: 'src/playground/simple.ejs',
                filename: 'credits.html',
                title: `${APP_NAME} Credits`,
                ...htmlWebpackPluginCommon
            }),
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: 'static',
                        to: ''
                    }
                ]
            }),
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: 'extensions/**',
                        to: 'static',
                        context: 'src/examples'
                    }
                ]
            })
        ])
    });

const libraryConfig = defaultsDeep({}, base, {
            target: 'web',
            entry: {
                'index': './src/index.js'
            },
            output: {
                libraryTarget: 'umd',
                filename: 'js/[name].js',
                chunkFilename: 'js/[name].js',
                path: path.resolve('dist'),
                publicPath: `${STATIC_PATH}/`
            },
            externals: {
                'react': 'react',
                'react-dom': 'react-dom'
            },
            module: {
                rules: base.module.rules.concat([
                    {
                        test: /\.(svg|png|wav|mp3|gif|jpg|woff2|hex)$/,
                        loader: 'url-loader',
                        options: {
                            limit: 2048,
                            outputPath: 'static/assets/',
                            publicPath: `${STATIC_PATH}/assets/`,
                            esModule: false
                        }
                    }
                ])
            },
            plugins: base.plugins.concat([
                new CopyWebpackPlugin({
                    patterns: [
                        {
                            from: 'extension-worker.{js,js.map}',
                            context: 'node_modules/@sailfish/vm/dist/web',
                            noErrorOnMissing: true
                        }
                    ]
                }),
                // Include library JSON files for scratch-desktop to use for downloading
                new CopyWebpackPlugin({
                    patterns: [
                        {
                            from: 'src/lib/libraries/*.json',
                            to: 'libraries',
                            flatten: true
                        }
                    ]
                })
            ])
});

// @constraint defaultsDeep 会保留 base.output 里已存在的键，所以 library 配置里
// 写的 filename 会被 base 的 contenthash 规则覆盖。必须在合并之后显式回写。
libraryConfig.output.filename = 'js/[name].js';
libraryConfig.output.chunkFilename = 'js/[name].js';

// @why 两个导出配置产物形状完全不同，缓存必须分开。webpack 4 不吃 cache.name，
// 这里靠 module.rules 里 cacheIdentifier 的 BUILD_MODE 段区分。
module.exports = process.env.BUILD_MODE === 'dist' ? [libraryConfig] : [playgroundConfig];
