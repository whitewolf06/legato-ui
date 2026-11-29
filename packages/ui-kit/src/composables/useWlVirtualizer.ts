import type { ComputedRef, MaybeRefOrGetter } from "vue";
import { computed, onBeforeUnmount, onMounted, ref, toValue, watch } from "vue";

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
  range: ComputedRef<{ start: number; end: number }>;
  scrollToIndex(index: number, options?: WlVirtualScrollOptions): void;
  scrollToOffset(offset: number): void;
}

function finite(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

/** Render fixed-height items in a bounded window. The initial range is identical on server and client. */
export function useWlVirtualizer(options: WlVirtualizerOptions): WlVirtualizerResult {
  const offset = ref(0);
  const measuredHeight = ref(0);
  const count = computed(() => Math.max(0, Math.floor(finite(toValue(options.count), 0))));
  const size = computed(() => Math.max(1, finite(toValue(options.itemHeight), 1)));
  const overscan = computed(() => Math.max(0, Math.floor(finite(toValue(options.overscan), 4))));
  const viewport = computed(() => measuredHeight.value > 0
    ? Math.max(1, measuredHeight.value - Math.max(0, finite(toValue(options.viewportInset), 0)))
    : size.value * Math.max(1, Math.floor(finite(toValue(options.initialVisibleCount), 8))));
  const totalSize = computed(() => count.value * size.value);
  const maxOffset = computed(() => Math.max(0, totalSize.value - viewport.value));
  const range = computed(() => {
    const startOffset = Math.min(offset.value, maxOffset.value);
    return {
      start: Math.max(0, Math.floor(startOffset / size.value) - overscan.value),
      end: Math.min(count.value, Math.ceil((startOffset + viewport.value) / size.value) + overscan.value)
    };
  });
  const virtualItems = computed(() => Array.from({ length: range.value.end - range.value.start }, (_, position) => {
    const index = range.value.start + position;
    return { index, start: index * size.value, size: size.value };
  }));

  function scrollToOffset(next: number): void {
    if (!Number.isFinite(next)) return;
    const container = toValue(options.container);
    offset.value = Math.max(0, Math.min(next, maxOffset.value));
    if (container) container.scrollTop = offset.value;
  }

  function scrollToIndex(index: number, { align = "auto" }: WlVirtualScrollOptions = {}): void {
    if (!count.value || !Number.isFinite(index)) return;
    const start = Math.max(0, Math.min(Math.floor(index), count.value - 1)) * size.value;
    const end = start + size.value;
    if (align === "start") scrollToOffset(start);
    else if (align === "center") scrollToOffset(start - (viewport.value - size.value) / 2);
    else if (align === "end") scrollToOffset(end - viewport.value);
    else if (start < offset.value) scrollToOffset(start);
    else if (end > offset.value + viewport.value) scrollToOffset(end - viewport.value);
  }

  let stop: (() => void) | undefined;
  onMounted(() => {
    stop = watch(() => toValue(options.container), (container, previous, cleanup) => {
      if (!container) {
        measuredHeight.value = 0;
        offset.value = 0;
        return;
      }
      const measure = () => {
        measuredHeight.value = container.clientHeight;
      };
      const onScroll = () => {
        offset.value = Math.max(0, container.scrollTop);
      };
      measure();
      if (previous === undefined && offset.value > 0) scrollToOffset(offset.value);
      else onScroll();
      container.addEventListener("scroll", onScroll, { passive: true });
      const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
      observer?.observe(container);
      cleanup(() => {
        observer?.disconnect();
        container.removeEventListener("scroll", onScroll);
      });
    }, { immediate: true, flush: "post" });
  });
  watch(maxOffset, () => {
    if (offset.value > maxOffset.value) scrollToOffset(maxOffset.value);
  }, { flush: "post" });
  onBeforeUnmount(() => stop?.());

  return { virtualItems, totalSize, range, scrollToIndex, scrollToOffset };
}
