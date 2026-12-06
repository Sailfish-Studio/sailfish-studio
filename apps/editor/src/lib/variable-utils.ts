// 变量读写的小工具。历史上属于 GUI 层，VM 至今没把它们提到公开 API（VM#1145）。
// @why 用结构化最小接口而不是 import VM 的具体类：GUI 只依赖这几个成员，写死类会让
// editor 与 vm 的产物互相牵制，也会把 vm 那张巨型类型图整个拖进 editor 的类型检查。
// @constraint 这些接口只描述本文件用到的成员，不要往外扩成“VM 的第二个定义”。

interface VariableLike {
    name: string;
    value: unknown;
    isCloud?: boolean;
}

interface TargetLike {
    variables: Record<string, VariableLike>;
}

interface RuntimeLike {
    getTargetById (targetId: string): TargetLike | null;
    getTargetForStage (): TargetLike | null;
    ioDevices: {
        cloud: {
            requestUpdateVariable (name: string, value: unknown): void;
        };
    };
}

interface VMLike {
    runtime: RuntimeLike;
}

const getVariable = (vm: VMLike, targetId: string | null, variableId: string): VariableLike => {
    const target = targetId ?
        vm.runtime.getTargetById(targetId) :
        vm.runtime.getTargetForStage();
    // @why 不静默兜底：拿不到 target 说明调用方传了脏 id，返回 undefined 只会把报错
    // 推到更下游（那里已经看不出是谁传错了），就地抛出更好定位。
    if (!target) throw new Error(`target not found: ${targetId}`);
    return target.variables[variableId];
};

const getVariableValue = (vm: VMLike, targetId: string | null, variableId: string): unknown => {
    const variable = getVariable(vm, targetId, variableId);
    // If array, return a new copy for mutating, ensuring that updates stay immutable.
    if (variable.value instanceof Array) return variable.value.slice();
    return variable.value;
};

const setVariableValue = (
    vm: VMLike,
    targetId: string | null,
    variableId: string,
    value: unknown
): void => {
    const variable = getVariable(vm, targetId, variableId);
    variable.value = value;
    if (variable.isCloud) {
        vm.runtime.ioDevices.cloud.requestUpdateVariable(variable.name, variable.value);
    }
};

export {
    getVariable,
    getVariableValue,
    setVariableValue
};

export type {VMLike, RuntimeLike, TargetLike, VariableLike};
