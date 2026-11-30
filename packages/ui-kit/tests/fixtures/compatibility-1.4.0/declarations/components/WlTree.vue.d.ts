import { WlPt } from "../pt-types.js";
import { WlTreeKey, WlTreeNode, WlTreeNodeSlotProps } from "../tree-types.js";
type __VLS_Props = {
    /** Nested nodes with unique keys. */
    nodes: readonly WlTreeNode[];
    /** Accessible label for the tree. */
    label?: string;
    /** Prevent focus and selection of all nodes. */
    disabled?: boolean;
    /** Attributes of the tree and its rendered rows. */
    pt?: WlPt<"tree">;
};
type __VLS_Slots = {
    /** Row label or other non-interactive content. */
    node?(props: WlTreeNodeSlotProps): unknown;
    /** Content when the tree has no nodes. */
    empty?(): unknown;
};
declare function focus(preferSelected?: boolean): void;
type __VLS_ModelProps = {
    modelValue?: WlTreeKey | null;
    "expandedKeys"?: readonly WlTreeKey[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_TypePropsToOption<__VLS_PublicProps>, {
    focus: typeof focus;
}, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    select: (node: WlTreeNode) => void;
    "update:modelValue": (value: WlTreeKey | null) => void;
    "update:expandedKeys": (value: readonly WlTreeKey[]) => void;
}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_TypePropsToOption<__VLS_PublicProps>>> & {
    onSelect?: ((node: WlTreeNode) => any) | undefined;
    "onUpdate:modelValue"?: ((value: WlTreeKey | null) => any) | undefined;
    "onUpdate:expandedKeys"?: ((value: readonly WlTreeKey[]) => any) | undefined;
}, {}, {}>;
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
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
