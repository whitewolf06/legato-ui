<script setup lang="ts">
import { computed } from "vue";
import type { WlTimelineItem } from "../display-types";
import type { WlPt } from "../pt-types";
import { useWlLocale, useWlPt } from "../config";

const props = defineProps<{
  /** Events in the display order chosen by the application. */
  items: readonly WlTimelineItem[];
  /** Attributes for the list, item, marker, date and content. */
  pt?: WlPt<"timeline">;
}>();

defineSlots<{
  /** Customize the decorative event marker. */
  marker?(props: { item: WlTimelineItem }): unknown;
  /** Replace the title and description. */
  content?(props: { item: WlTimelineItem }): unknown;
  /** Content for an empty timeline. */
  empty?(): unknown;
}>();

const locale = useWlLocale();
const section = useWlPt("timeline", computed(() => props.pt));
</script>

<template>
  <!-- Preserve list semantics in Safari when markers are hidden. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-redundant-roles -->
  <ol
    v-if="items.length"
    v-bind="section('root')"
    class="wl-timeline"
    role="list"
    data-wl="timeline"
  >
    <li
      v-for="item in items"
      :key="item.key"
      v-bind="section('item')"
      class="wl-timeline__item"
    >
      <span v-bind="section('marker')" class="wl-timeline__marker" aria-hidden="true">
        <slot name="marker" :item="item"><span></span></slot>
      </span>
      <div v-bind="section('content')" class="wl-timeline__content">
        <time
          v-if="item.datetime"
          v-bind="section('date')"
          class="wl-timeline__date"
          :datetime="item.datetime"
        >
          {{ item.dateLabel ?? item.datetime }}
        </time>
        <span v-else-if="item.dateLabel" v-bind="section('date')" class="wl-timeline__date">{{ item.dateLabel }}</span>
        <slot name="content" :item="item">
          <strong class="wl-timeline__title">{{ item.title }}</strong>
          <p v-if="item.description" class="wl-timeline__description">{{ item.description }}</p>
        </slot>
      </div>
    </li>
  </ol>
  <div
    v-else
    v-bind="section('root')"
    class="wl-timeline"
    data-wl="timeline"
  >
    <slot name="empty">{{ locale.noData }}</slot>
  </div>
</template>
