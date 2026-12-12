<script setup lang="ts">
/** @since 1.5.0 */
import { computed } from "vue";
import type { WlPt } from "../pt-types";
import { useWlPt } from "../config";

const props = withDefaults(defineProps<{
  /** A single key or a chord in reading order. */
  keys?: string | readonly string[];
  /** Visual delimiter between keys. */
  separator?: string;
  /** Attributes of internal elements. */
  pt?: WlPt<"kbd">;
}>(), { separator: "+" });
defineSlots<{
  /** Custom notation for a single key. */
  default?(): unknown;
}>();
const section = useWlPt("kbd", computed(() => props.pt));
const labels = computed(() => typeof props.keys === "string" ? [props.keys] : props.keys);
</script>

<template>
  <kbd v-bind="section('root')" class="wl-kbd" data-wl="kbd">
    <slot>
      <template v-for="(label, index) in labels" :key="index">
        <span
          v-if="index"
          v-bind="section('separator')"
          class="wl-kbd__separator"
          aria-hidden="true"
        >{{ separator }}</span>
        <kbd v-bind="section('key')" class="wl-kbd__key">{{ label }}</kbd>
      </template>
    </slot>
  </kbd>
</template>
