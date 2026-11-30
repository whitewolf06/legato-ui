<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { WlPt } from "../pt-types";
import type { WlStepItem } from "../types";
import type { WlStepperActionsSlotProps, WlStepperPanelSlotProps } from "../workflow-types";
import { useWlLocale, useWlPt } from "../config";
import WlButton from "./WlButton.vue";
import WlSteps from "./WlSteps.vue";

const props = withDefaults(defineProps<{
  /** Ordered step descriptors. */
  items: readonly WlStepItem[];
  /** Allow activating a step directly through the step list. */
  clickable?: boolean;
  /** Direction of the step list and its arrow-key navigation. */
  orientation?: "horizontal" | "vertical";
  /** Allow the default Back action. */
  canGoBack?: boolean;
  /** Allow the default Next action. Applications own validation. */
  canGoNext?: boolean;
  /** Attributes for the wrapper, steps, panel and actions. */
  pt?: WlPt<"stepper">;
}>(), { orientation: "horizontal", canGoBack: true, canGoNext: true });

const current = defineModel<number>("current", { default: 0 });
defineSlots<{
  /** Current panel content. */
  default?(props: WlStepperPanelSlotProps): unknown;
  /** Replace the built-in transitions with application actions. */
  actions?(props: WlStepperActionsSlotProps): unknown;
}>();

const panel = ref<HTMLElement>();
const locale = useWlLocale();
const section = useWlPt("stepper", computed(() => props.pt));
const item = computed(() => props.items[current.value]);

function adjacent(direction: -1 | 1): number {
  for (let index = current.value + direction; index >= 0 && index < props.items.length; index += direction) {
    if (!props.items[index]?.disabled) return index;
  }
  return -1;
}
const previous = computed(() => props.canGoBack ? adjacent(-1) : -1);
const following = computed(() => props.canGoNext ? adjacent(1) : -1);

function goTo(index: number): void {
  if (props.items[index] && !props.items[index]?.disabled) current.value = index;
}
function back(): void {
  goTo(previous.value);
}
function next(): void {
  goTo(following.value);
}

watch(current, () => panel.value?.focus({ preventScroll: true }), { flush: "post" });
</script>

<template>
  <div
    v-bind="section('root')"
    class="wl-step-flow"
    data-wl="stepper"
    :data-orientation="orientation"
  >
    <WlSteps
      v-bind="section('steps')"
      :items="items"
      :current="current"
      :orientation="orientation"
      :clickable="clickable"
      @update:current="goTo"
    />
    <div
      v-if="item"
      :key="item.key ?? current"
      ref="panel"
      v-bind="section('panel')"
      class="wl-step-flow__panel"
      role="region"
      tabindex="-1"
      :aria-label="item.label"
    >
      <slot :item="item" :index="current"></slot>
    </div>
    <div v-if="item" v-bind="section('actions')" class="wl-step-flow__actions">
      <slot
        name="actions"
        :can-go-back="previous >= 0"
        :can-go-next="following >= 0"
        :back="back"
        :next="next"
      >
        <WlButton :disabled="previous < 0" @click="back">{{ locale.previousStep }}</WlButton>
        <WlButton variant="primary" :disabled="following < 0" @click="next">{{ locale.nextStep }}</WlButton>
      </slot>
    </div>
  </div>
</template>
