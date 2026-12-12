<script setup lang="ts" generic="Item = unknown">
/** @since 1.5.0 */
import { computed } from "vue";
import type { WlPt } from "../pt-types";
import { useWlLocale, useWlPt } from "../config";

const props = defineProps<{
  /** Source records in display order. */
  items: readonly Item[];
  /** Stable key field or resolver for reordered records. */
  itemKey?: keyof NoInfer<Item> | ((item: NoInfer<Item>, index: number) => PropertyKey);
  /** Render an ordered list with native numbering. */
  ordered?: boolean;
  /** Separate adjacent rows with a border. */
  divided?: boolean;
  /** Attributes of internal elements. */
  pt?: WlPt<"list">;
}>();
defineSlots<{
  /** Render one record. */
  default?(props: { item: Item; index: number }): unknown;
  /** Content for an empty list. */
  empty?(): unknown;
}>();
const section = useWlPt("list", computed(() => props.pt));
const locale = useWlLocale();
function keyOf(item: Item, index: number) {
  const key = props.itemKey;
  if (typeof key === "function") return key(item, index);
  const value = key === undefined ? undefined : item[key];
  return typeof value === "string" || typeof value === "number" || typeof value === "symbol" ? value : index;
}
</script>

<template>
  <component
    :is="ordered ? 'ol' : 'ul'"
    v-bind="section('root')"
    class="wl-list"
    data-wl="list"
    :data-divided="divided || undefined"
  >
    <li
      v-for="(item, index) in items"
      :key="keyOf(item, index)"
      v-bind="section('item')"
      class="wl-list__item"
      :data-divider="divided && index > 0 || undefined"
    >
      <slot :item="item" :index="index">{{ item }}</slot>
    </li>
    <li v-if="!items.length" v-bind="section('emptyMessage')" class="wl-list__empty-message">
      <slot name="empty">{{ locale.noResults }}</slot>
    </li>
  </component>
</template>
