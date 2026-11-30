import { WlTimelineItem } from "../display-types.js";
import { WlPt } from "../pt-types.js";
type __VLS_Props = {
    /** Events in the display order chosen by the application. */
    items: readonly WlTimelineItem[];
    /** Attributes for the list, item, marker, date and content. */
    pt?: WlPt<"timeline">;
};
type __VLS_Slots = {
    /** Customize the decorative event marker. */
    marker?(props: {
        item: WlTimelineItem;
    }): unknown;
    /** Replace the title and description. */
    content?(props: {
        item: WlTimelineItem;
    }): unknown;
    /** Content for an empty timeline. */
    empty?(): unknown;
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
