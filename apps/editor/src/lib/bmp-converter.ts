// 把 BMP 位图转成 PNG data URI，用于让用户拖进来的 .bmp 造型能被 <img> 加载。
// @why 入参既可能是 ArrayBuffer 也可能是 data URI 字符串：file-uploader 读文件拿到的是
// ArrayBuffer，项目加载路径则可能直接给字符串，两条路都要通。
// @constraint 判字符串必须写 `typeof === 'string' || instanceof String`。只写 instanceof
// 会漏掉字符串字面量（typeof 是 'string' 而非 'object'），data URI 会被当成二进制塞进 Blob。
export default (bmpImage: ArrayBuffer | string, type = 'image/bmp'): Promise<string> => new Promise(resolve => {
    const isString = typeof bmpImage === 'string' || bmpImage instanceof String;
    const imageUrl = isString ?
        String(bmpImage) :
        window.URL.createObjectURL(new Blob([bmpImage as ArrayBuffer], {type}));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    // @why 拿不到 2d context 说明浏览器已禁用 canvas，没有降级路径；提前抛错比让
    // 后面的 drawImage 抛出更晦涩的异常要好定位。
    if (!ctx) throw new Error('2d canvas context unavailable');

    const image = document.createElement('img');

    image.addEventListener('load', () => {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        ctx.drawImage(image, 0, 0);

        const dataUrl = canvas.toDataURL('image/png');

        // Revoke URL. If a blob URL was generated earlier, this allows the blob to be GC'd and prevents a memory leak.
        window.URL.revokeObjectURL(imageUrl);

        resolve(dataUrl);
    });

    image.setAttribute('src', imageUrl);
});
