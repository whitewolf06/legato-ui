<script setup lang="ts">
/** @since 1.5.0 */
import { computed, ref } from "vue";
import type { WlNoModelModifiers } from "../model-types";
import type { WlPt } from "../pt-types";
import { useWlLocale, useWlPt } from "../config";
import { clamp, finiteOr } from "../utils/number";
import { useWlHydrationId } from "../utils/useWlId";

const props = withDefaults(defineProps<{
  /** Direction in which the panels are laid out. */
  orientation?: "horizontal" | "vertical";
  /** Minimum percentage of the available space for the first panel. */
  min?: number;
  /** Maximum percentage for the first panel. */
  max?: number;
  /** Percentage moved per arrow key press. */
  step?: number;
  /** Name of the adjustable divider. */
  label?: string;
  /** Keep the current ratio and disable resizing. */
  disabled?: boolean;
  /** Attributes of the panels and divider. */
  pt?: WlPt<"splitter">;
  /** Model modifiers are unsupported. */
  modelModifiers?: WlNoModelModifiers;
}>(), { orientation: "horizontal", min: 10, max: 90, step: 1 });
/** Size of the first panel as a percentage of the available space. */
const model = defineModel<number, never>({ default: 50 });
defineSlots<{
  /** First panel, before the separator. */
  first?(props: { size: number }): unknown;
  /** Second panel, after the separator. */
  second?(props: { size: number }): unknown;
  /** Decorative grip inside the interactive divider. */
  separator?(props: { size: number }): unknown;
}>();
const section = useWlPt("splitter", computed(() => props.pt));
const locale = useWlLocale();
const uid = useWlHydrationId();
const firstId = `wl-splitter-first-${uid}`;
const root = ref<HTMLElement>();
const vertical = computed(() => props.orientation === "vertical");
const lower = computed(() => clamp(finiteOr(props.min, 10), 0, 100));
const upper = computed(() => clamp(finiteOr(props.max, 90), lower.value, 100));
const size = computed(() => clamp(finiteOr(model.value, 50), lower.value, upper.value));
const layout = computed(() => ({
  [vertical.value ? "gridTemplateRows" : "gridTemplateColumns"]:
    `minmax(0, ${size.value}fr) auto minmax(0, ${100 - size.value}fr)`
}));
function direction() {
  return !vertical.value && root.value && getComputedStyle(root.value).direction === "rtl" ? -1 : 1;
}
function resize(value: number) {
  const next = clamp(Math.round(value * 100) / 100, lower.value, upper.value);
  if (!props.disabled && next !== size.value) model.value = next;
}
function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return;
  const back = vertical.value ? "ArrowUp" : "ArrowLeft";
  const forward = vertical.value ? "ArrowDown" : "ArrowRight";
  if (event.key === "Home") resize(lower.value);
  else if (event.key === "End") resize(upper.value);
  else if (event.key === back || event.key === forward) {
    const step = Math.max(0.01, finiteOr(props.step, 1));
    resize(size.value + step * direction() * (event.key === back ? -1 : 1));
  } else return;
  event.preventDefault();
}

let drag: { id: number; origin: number; size: number; scale: number } | undefined;
function coordinate(event: PointerEvent) {
  return vertical.value ? event.clientY : event.clientX;
}
function start(event: PointerEvent) {
  if (props.disabled || drag || event.button !== 0 || !root.value) return;
  const divider = event.currentTarget as HTMLElement;
  const axis = vertical.value ? "clientHeight" : "clientWidth";
  const length = root.value[axis] - divider[axis];
  if (length <= 0) return;
  divider.setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, origin: coordinate(event), size: size.value, scale: direction() * 100 / length };
}
function move(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId) return;
  resize(drag.size + (coordinate(event) - drag.origin) * drag.scale);
}
function stop(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId) return;
  if (event.type === "pointercancel") resize(drag.size);
  drag = undefined;
}
</script>

<template>
  <div
    ref="root"
    v-bind="section('root')"
    class="wl-splitter"
    data-wl="splitter"
    :data-wl-uid="uid"
    :data-orientation="orientation"
    :style="layout"
  >
    <div :id="firstId" v-bind="section('first')" class="wl-splitter__first">
      <slot name="first" :size="size"></slot>
    </div>
    <!-- A focusable ARIA window separator implements arrow keys, Home and End. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div
      v-bind="section('separator')"
      class="wl-splitter__separator"
      role="separator"
      :tabindex="disabled ? -1 : 0"
      :aria-controls="firstId"
      :aria-orientation="vertical ? 'horizontal' : 'vertical'"
      :aria-valuemin="lower"
      :aria-valuemax="upper"
      :aria-valuenow="size"
      :aria-valuetext="size + '%'"
      :aria-disabled="disabled || undefined"
      :aria-label="label ?? locale.resizePanels"
      @keydown="onKeydown"
      @pointerdown="start"
      @pointermove="move"
      @pointerup="stop"
      @pointercancel="stop"
      @lostpointercapture="stop"
    >
      <slot name="separator" :size="size"><span class="wl-splitter__grip"></span></slot>
    </div>
    <div v-bind="section('second')" class="wl-splitter__second">
      <slot name="second" :size="100 - size"></slot>
    </div>
  </div>
</template>
