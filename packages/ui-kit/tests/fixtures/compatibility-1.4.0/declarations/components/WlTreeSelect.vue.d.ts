import { WlPt } from "../pt-types.js";
import { WlTreeKey, WlTreeNode, WlTreeNodeSlotProps } from "../tree-types.js";
type __VLS_Props = {
    /** Nested choices with unique keys. */
    nodes: readonly WlTreeNode[];
    /** Text shown before a choice is made. */
    placeholder?: string;
    /** Offer a separate clear action. */
    clearable?: boolean;
    /** Prevent interaction and exclude the value from form submission. */
    disabled?: boolean;
    /** Expose a validation error on the trigger. */
    invalid?: boolean;
    /** Name of the submitted form value. */
    name?: string;
    /** ID of the associated native form when mounted outside it. */
    form?: string;
    /** Animate the panel. Defaults to WlConfig.motion. */
    motion?: boolean;
    /** Attributes of the trigger, display and overlay. */
    pt?: WlPt<"treeSelect">;
};
type __VLS_Slots = {
    /** Customize the non-interactive content of a tree row. */
    node?(props: WlTreeNodeSlotProps): unknown;
    /** Content when there are no choices. */
    empty?(): unknown;
};
type __VLS_ModelProps = {
    modelValue?: WlTreeKey | null;
    "expandedKeys"?: readonly WlTreeKey[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_PublicProps>, {
    motion: undefined;
}>, {
    focus: () => void;
}, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: WlTreeKey | null) => void;
    "update:expandedKeys": (value: readonly WlTreeKey[]) => void;
}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_PublicProps>, {
    motion: undefined;
}>>> & {
    "onUpdate:modelValue"?: ((value: WlTreeKey | null) => any) | undefined;
    "onUpdate:expandedKeys"?: ((value: readonly WlTreeKey[]) => any) | undefined;
}, {
    motion: boolean;
}, {}>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_TypePropsToOption<T> = {
    [K in keyof T & string]-?: {} extends Pick<T, K> ? {
        type: import('vue').PropType<Required<T>[K]>;
    } : {
        type: import('vue').PropType<T[K]>;
        required: true;
    };
};
type __VLS_WithDefaults<P, D> = {
    [K in keyof P & string]: K extends keyof D ? __VLS_PrettifyLocal<P[K] & {
        default: D[K];
    }> : P[K];
};
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};
