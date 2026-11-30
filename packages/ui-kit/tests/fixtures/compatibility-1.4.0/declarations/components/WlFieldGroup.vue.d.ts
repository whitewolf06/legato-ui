import { WlPt } from "../pt-types.js";
type __VLS_Props = {
    /** Attributes of the group, prefix and suffix. */
    pt?: WlPt<"fieldGroup">;
};
type __VLS_Slots = {
    /** Native and Legato controls adjacent to one another. */
    default?(): unknown;
    /** Text or icon supplemental to the field, such as a URL scheme. */
    prefix?(): unknown;
    /** Text or icon supplemental to the field, such as a unit of measure. */
    suffix?(): unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_TypePropsToOption<__VLS_Props>, unknown, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_TypePropsToOption<__VLS_Props>>>, {}, {}>;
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
