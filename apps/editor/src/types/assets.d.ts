// 静态资源在 webpack 里被 url-loader / file-loader 处理成字符串 URL，
// 但 TS 不知道这件事，会把 import 'x.svg' 当作找不到的模块。

declare module '*.svg' {
    const url: string;
    export default url;
}

declare module '*.png' {
    const url: string;
    export default url;
}

declare module '*.jpg' {
    const url: string;
    export default url;
}

declare module '*.gif' {
    const url: string;
    export default url;
}

declare module '*.mp3' {
    const url: string;
    export default url;
}

declare module '*.wav' {
    const url: string;
    export default url;
}

declare module '*.hex' {
    const url: string;
    export default url;
}
