<script setup lang="ts">
/** @since 1.5.0 */
import { computed } from "vue";
import type { WlPt } from "../pt-types";
import { useWlPt } from "../config";

const props = defineProps<{
  /** Destination element ID, with or without a leading hash. */
  target: string;
  /** Accessible link text when no slot is supplied. */
  label?: string;
  /** Attributes of the native link. */
  pt?: WlPt<"skipLink">;
}>();
defineSlots<{
  /** Text describing the destination. */
  default?(): unknown;
}>();
const section = useWlPt("skipLink", computed(() => props.pt));
const id = computed(() => props.target.replace(/^#/, ""));
function moveFocus(event: MouseEvent) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = (event.currentTarget as HTMLAnchorElement).ownerDocument.getElementById(id.value);
  if (!target) return;
  if (!target.hasAttribute("tabindex") && target.tabIndex < 0) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => {
      if (target.getAttribute("tabindex") === "-1") target.removeAttribute("tabindex");
    }, { once: true });
  }
  target.focus({ preventScroll: true });
}
</script>

<template>
  <a
    v-bind="section('root')"
    :href="'#' + id"
    class="wl-skip-link"
    data-wl="skip-link"
    @click="moveFocus"
  >
    <slot>{{ label || id }}</slot>
  </a>
</template>
