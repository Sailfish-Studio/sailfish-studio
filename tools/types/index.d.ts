/// <reference path="./types/vm.d.ts" />
/// <reference path="./types/render.d.ts" />
/// <reference path="./types/svg.d.ts" />
/// <reference path="./types/fonts.d.ts" />
/// <reference path="./types/audio.d.ts" />
/// <reference path="./types/storage.d.ts" />
/// <reference path="./types/parser.d.ts" />
/// <reference path="./types/blocks.d.ts" />

declare module '@sailfish/vm' {
  export = VM;
}

declare module '@sailfish/render' {
  export = RenderWebGL;
}

declare module '@sailfish/svg' {
  export = ScratchSVGRenderer;
}

declare module '@sailfish/fonts' {
  export = ScratchRenderFonts;
}

declare module '@sailfish/audio' {
  export = AudioEngine;
}

declare module '@sailfish/storage' {
  export = ScratchStorage;
}

declare module '@sailfish/parser' {
  export = ScratchParser;
}

declare module '@sailfish/blocks' {
  export = ScratchBlocks;
}
