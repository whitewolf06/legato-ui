<script setup lang="ts" generic="Item = unknown">
/** WlVirtualList public component contract.
 * @since 1.4.0
 * @slot default - A visible item and its position.
 * @slot empty - Content displayed when the list has no items.
 */
import { computed, ref } from "vue";
import type { WlVirtualScrollOptions } from "../composables/useWlVirtualizer";
import type { WlPt } from "../pt-types";
import { useWlVirtualizer } from "../composables/useWlVirtualizer";
import { mergeWlAttrs, useWlLocale, useWlPt } from "../config";

const props = withDefaults(defineProps<{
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
}>(), { height: 320, role: "list" });

defineSlots<{
  /** Visible record and its position within the full list. */
  default?(props: { item: Item; index: number; start: number; size: number }): unknown;
  /** Custom empty state. */
  empty?(props: Record<never, never>): unknown;
}>();

const viewport = ref<HTMLElement | null>(null);
const locale = useWlLocale();
const section = useWlPt("virtualList", computed(() => props.pt));
const { virtualItems, totalSize, scrollToIndex, scrollToOffset } = useWlVirtualizer({
  count: () => props.items.length,
  container: viewport,
  itemHeight: () => props.itemHeight,
  overscan: () => props.overscan,
  initialVisibleCount: () => typeof props.height === "number" ? Math.ceil(props.height / Math.max(1, props.itemHeight)) : 8
});
const itemRole = computed(() => props.role === "list" ? "listitem" : props.role === "listbox" ? "option" : undefined);
const entries = computed(() => virtualItems.value.map((position) => ({ ...position, item: props.items[position.index] as Item })));
function keyOf(item: Item, index: number): PropertyKey {
  if (props.itemKey === undefined) return index;
  const key = typeof props.itemKey === "function" ? props.itemKey(item, index) : item?.[props.itemKey];
  return typeof key === "string" || typeof key === "number" || typeof key === "symbol" ? key : index;
}

defineExpose<{
  scrollToIndex(index: number, options?: WlVirtualScrollOptions): void;
  scrollToOffset(offset: number): void;
}>({ scrollToIndex, scrollToOffset });
</script>

<template>
  <div
    ref="viewport"
    v-bind="mergeWlAttrs(section('root'), ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})"
    class="wl-virtual-list"
    data-wl="virtual-list"
    :style="{ height: typeof height === 'number' ? `${height}px` : height }"
    :role="role"
    tabindex="0"
  >
    <div
      v-if="entries.length"
      v-bind="section('content')"
      class="wl-virtual-list__content"
      :style="{ height: `${totalSize}px` }"
    >
      <div
        v-for="{ item, index, start, size } in entries"
        :key="keyOf(item, index)"
        v-bind="section('item')"
        class="wl-virtual-list__item"
        :style="{ insetBlockStart: `${start}px`, height: `${size}px` }"
        :role="itemRole"
        :aria-posinset="itemRole ? index + 1 : undefined"
        :aria-setsize="itemRole ? items.length : undefined"
      >
        <slot
          :item="item"
          :index="index"
          :start="start"
          :size="size"
        >{{ item }}</slot>
      </div>
    </div>
    <div v-else v-bind="section('emptyMessage')" class="wl-virtual-list__empty">
      <slot name="empty">{{ emptyMessage ?? locale.noData }}</slot>
    </div>
  </div>
</template>
