import { ComputedRef, MaybeRefOrGetter } from 'vue';
export interface WlVirtualItem {
    index: number;
    start: number;
    size: number;
}
export interface WlVirtualizerOptions {
    count: MaybeRefOrGetter<number>;
    container: MaybeRefOrGetter<HTMLElement | null | undefined>;
    itemHeight: MaybeRefOrGetter<number>;
    overscan?: MaybeRefOrGetter<number | undefined>;
    initialVisibleCount?: MaybeRefOrGetter<number | undefined>;
    /** Pixels occupied by a sticky header within the scrolling container. */
    viewportInset?: MaybeRefOrGetter<number | undefined>;
}
export interface WlVirtualScrollOptions {
    align?: "auto" | "start" | "center" | "end";
}
export interface WlVirtualizerResult {
    virtualItems: ComputedRef<WlVirtualItem[]>;
    totalSize: ComputedRef<number>;
    /** Half-open interval of rendered indices, including overscan. */
    range: ComputedRef<{
        start: number;
        end: number;
    }>;
    scrollToIndex(index: number, options?: WlVirtualScrollOptions): void;
    scrollToOffset(offset: number): void;
}
/** Render fixed-height items in a bounded window. The initial range is identical on server and client. */
export declare function useWlVirtualizer(options: WlVirtualizerOptions): WlVirtualizerResult;
