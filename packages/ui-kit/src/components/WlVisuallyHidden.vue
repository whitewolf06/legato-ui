<script setup lang="ts">
/** @since 1.5.0 */
import { computed } from "vue";
import type { WlPt } from "../pt-types";
import { useWlPt } from "../config";

const props = defineProps<{
  /** Reveal the content while a descendant has keyboard focus. */
  focusable?: boolean;
  /** Attributes of the wrapper. */
  pt?: WlPt<"visuallyHidden">;
}>();
defineSlots<{
  /** Text or a focusable control for assistive navigation. */
  default?(): unknown;
}>();
const section = useWlPt("visuallyHidden", computed(() => props.pt));
</script>

<template>
  <span
    v-bind="section('root')"
    class="wl-visually-hidden"
    data-wl="visually-hidden"
    :data-focusable="focusable || undefined"
  >
    <slot></slot>
  </span>
</template>
