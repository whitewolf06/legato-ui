import { WlAvatarGroupItem } from "../display-types.js";
import { WlPt } from "../pt-types.js";
import { WlAvatarSize } from "../types.js";
type __VLS_Props = {
    /** People in display order. */
    items: readonly WlAvatarGroupItem[];
    /** Number of avatars shown before the remaining count. */
    max?: number;
    /** Avatar size in pixels. */
    size?: WlAvatarSize;
    /** Accessible name of the group. */
    label?: string;
    /** Attributes for the list, individual items and overflow item. */
    pt?: WlPt<"avatarGroup">;
};
type __VLS_Slots = {
    /** Replace the overflow counter's visible content. */
    overflow?(props: {
        count: number;
        items: readonly WlAvatarGroupItem[];
    }): unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    size: number;
}>, unknown, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    size: number;
}>>>, {
    size: WlAvatarSize;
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
