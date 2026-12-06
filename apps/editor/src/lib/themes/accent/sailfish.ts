// Sailfish Studio accent: light, lively blue used as the default theme.
// @why 主色压到 #2e90f0 而不是更亮的 #3b9eff：菜单栏与主按钮都是白字压在色块上，
// #3b9eff 的白字对比度只有 2.77:1，低于 WCAG AA 的 4.5:1，也低于上游红色主题的 3.29:1。
// #2e90f0 把对比度拉回 3.30:1（不劣于上游），色相仍是 207° 的明快蓝，观感不变。
// @constraint 这里是 hex / rgba 而非 hsla：GUI 在基础主题之后合并 accent 颜色，
// 任何带透明度的变体必须写成 rgba()，否则暗色模式下的叠色会算错。
const guiColors = {
    'motion-primary': '#2e90f0',
    'motion-primary-transparent': '#2e90f0e6',
    'motion-tertiary': '#1e7fe0',

    'looks-secondary': '#2e90f0',
    'looks-transparent': 'rgba(46, 144, 240, 0.35)',
    'looks-light-transparent': 'rgba(46, 144, 240, 0.15)',
    'looks-secondary-dark': '#1a6fc4',

    // 扩展类目刻意留亮一档：它们是色块而非文字载体，需要和主色拉出层次。
    'extensions-primary': '#5cb3ff',
    'extensions-tertiary': '#2e90f0',
    'extensions-transparent': 'rgba(92, 179, 255, 0.35)',
    'extensions-light': '#e3f2ff',

    'drop-highlight': '#7cc4ff'
};

const blockColors = {
    checkboxActiveBackground: '#2e90f0',
    checkboxActiveBorder: '#1e7fe0'
};

export {
    guiColors,
    blockColors
};
