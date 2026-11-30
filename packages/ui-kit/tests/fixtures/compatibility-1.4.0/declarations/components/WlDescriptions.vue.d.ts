import { WlDescriptionItem } from "../display-types.js";
import { WlPt } from "../pt-types.js";
type __VLS_Props = {
    /** Ordered label and value pairs. */
    items: readonly WlDescriptionItem[];
    /** Maximum number of columns when the container has enough room. */
    columns?: 1 | 2 | 3 | 4;
    /** Attributes for the description list, items, terms and values. */
    pt?: WlPt<"descriptions">;
};
type __VLS_Slots = {
    /** Customize the value for a specific item. */
    value?(props: {
        item: WlDescriptionItem;
    }): unknown;
    /** Content to show when there are no items. */
    empty?(): unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    columns: number;
}>, unknown, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    columns: number;
}>>>, {
    columns: 1 | 2 | 3 | 4;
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
