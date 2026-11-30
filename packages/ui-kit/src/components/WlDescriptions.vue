<script setup lang="ts">
import { computed } from "vue";
import type { WlDescriptionItem } from "../display-types";
import type { WlPt } from "../pt-types";
import { useWlLocale, useWlPt } from "../config";

const props = withDefaults(defineProps<{
  /** Ordered label and value pairs. */
  items: readonly WlDescriptionItem[];
  /** Maximum number of columns when the container has enough room. */
  columns?: 1 | 2 | 3 | 4;
  /** Attributes for the description list, items, terms and values. */
  pt?: WlPt<"descriptions">;
}>(), { columns: 2 });

defineSlots<{
  /** Customize the value for a specific item. */
  value?(props: { item: WlDescriptionItem }): unknown;
  /** Content to show when there are no items. */
  empty?(): unknown;
}>();

const locale = useWlLocale();
const section = useWlPt("descriptions", computed(() => props.pt));
const gridStyle = computed(() => ({ "--wl-descriptions-columns": props.columns }));
</script>

<template>
  <dl
    v-if="items.length"
    v-bind="section('root')"
    class="wl-descriptions"
    data-wl="descriptions"
    :style="gridStyle"
  >
    <div
      v-for="item in items"
      :key="item.key"
      v-bind="section('item')"
      class="wl-descriptions__item"
    >
      <dt v-bind="section('term')" class="wl-descriptions__term">{{ item.label }}</dt>
      <dd v-bind="section('value')" class="wl-descriptions__value"><slot name="value" :item="item">{{ item.value }}</slot></dd>
    </div>
  </dl>
  <div
    v-else
    v-bind="section('root')"
    class="wl-descriptions"
    data-wl="descriptions"
  >
    <slot name="empty">{{ locale.noData }}</slot>
  </div>
</template>
