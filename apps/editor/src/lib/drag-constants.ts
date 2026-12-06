/**
 * @fileoverview 拖拽类型常量。
 * @why 用 `as const` 而不是 enum：enum 会生成运行时对象，在 isolatedModules 下
 * 无法安全转译，而 as const 既给出字面量类型又零运行时开销。
 * @constraint 导出类型必须用 `export type`，否则 babel 单文件转译时会残留空导入。
 */
const DragConstants = {
    SOUND: 'SOUND',
    COSTUME: 'COSTUME',
    SPRITE: 'SPRITE',
    CODE: 'CODE',

    BACKPACK_SOUND: 'BACKPACK_SOUND',
    BACKPACK_COSTUME: 'BACKPACK_COSTUME',
    BACKPACK_SPRITE: 'BACKPACK_SPRITE',
    BACKPACK_CODE: 'BACKPACK_CODE'
} as const;

export type DragConstant = typeof DragConstants[keyof typeof DragConstants];

export default DragConstants;
