import { WlPt } from "../pt-types.js";
import { WlNavigationMenuItem, WlNavigationMenuLink } from "../workflow-types.js";
type __VLS_Props = {
    /** Links and one level of disclosure groups. */
    items: readonly WlNavigationMenuItem[];
    /** Accessible name of the navigation landmark. */
    label?: string;
    /** Layout of the top-level links and groups. */
    orientation?: "horizontal" | "vertical";
    /** Attributes of the landmark, lists, items, links and disclosures. */
    pt?: WlPt<"navigationMenu">;
};
type __VLS_Slots = {
    /** Customize the content of a navigation link. */
    link?(props: {
        item: WlNavigationMenuLink;
    }): unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    orientation: string;
}>, unknown, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    orientation: string;
}>>>, {
    orientation: "horizontal" | "vertical";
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
