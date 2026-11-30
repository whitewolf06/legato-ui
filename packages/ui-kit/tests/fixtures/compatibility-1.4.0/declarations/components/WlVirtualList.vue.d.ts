import { WlVirtualScrollOptions } from "../composables/useWlVirtualizer.js";
import { WlPt } from "../pt-types.js";
declare const __VLS_export: <Item = unknown>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_exposed?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: import('vue').PublicProps & __VLS_PrettifyLocal<{
        /** Items available in the list. */
        items: readonly Item[];
        /** Field or function resolving the stable key of an item. */
        itemKey?: keyof NoInfer<Item> | ((item: NoInfer<Item>, index: number) => PropertyKey);
        /** Height of every item in pixels. */
        itemHeight: number;
        /** Scrolling viewport height in pixels or as a CSS length. */
        height?: string | number;
        /** Additional items rendered on either side of the viewport. */
        overscan?: number;
        /** ARIA role of the scroll container. Interactive roles require application keyboard handling. */
        role?: string;
        /** Accessible name for the scroll container. */
        ariaLabel?: string;
        /** Empty state text. */
        emptyMessage?: string;
        /** Attributes of internal Legato UI elements. */
        pt?: WlPt<"virtualList">;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: import('vue').ShallowUnwrapRef<{
        scrollToIndex(index: number, options?: WlVirtualScrollOptions): void;
        scrollToOffset(offset: number): void;
    }>) => void;
    attrs: any;
    slots: {
        /** Visible record and its position within the full list. */
        default?(props: {
            item: Item;
            index: number;
            start: number;
            size: number;
        }): unknown;
        /** Custom empty state. */
        empty?(props: Record<never, never>): unknown;
    };
    emit: {};
}>) => import('vue').VNode & {
    __ctx?: NonNullable<Awaited<typeof __VLS_setup>>;
};
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};
