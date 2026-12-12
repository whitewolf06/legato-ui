<script setup lang="ts">
/** WlTimePicker public component contract.
 * @since 0.8.0
 */
import { computed, nextTick, ref, useAttrs, watch } from "vue";
import type { WlNoModelModifiers } from "../model-types";
import type { WlTimeInterval, WlTimePickerHourFormat } from "../picker-types";
import type { WlPt } from "../pt-types";
import type { WlDensity, WlSizeSm } from "../types";
import { mergeWlAttrs, useWlLocale, useWlMotion, useWlPt } from "../config";
import { useAnchoredOverlay } from "../utils/anchoredOverlay";
import { splitInputAttrs } from "../utils/inputAttrs";
import { markOverlayLeaving, restoreOverlayEntering } from "../utils/overlayTransition";
import { createTimeAvailability } from "../utils/timeAvailability";
import { createTimeInputFormat, timeSeconds, timeStepSettings, timeValue } from "../utils/timeInputFormat";
import { useWlHydrationId } from "../utils/useWlId";
import TimePickerPanel from "./internal/TimePickerPanel.vue";
import WlIcon from "./WlIcon.vue";

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<{
  /** Modifier flags accepted by the component's typed model contract. */
  modelModifiers?: WlNoModelModifiers;
  /** Lower HH:mm boundary; minTime > maxTime defines an overnight range. */
  minTime?: string;
  /** Upper HH:mm boundary. */
  maxTime?: string;
  /**
   * Increment in seconds, or any for unrestricted step precision.
   * @default 60
   */
  step?: number | string;
  /**
   * System, twelve-hour or twenty-four-hour presentation. All three use the same time panel.
   * @default "auto"
   */
  hourFormat?: WlTimePickerHourFormat;
  /** Allowed time intervals; values outside them cannot be selected. */
  allowedIntervals?: readonly WlTimeInterval[];
  /**
   * Field size.
   * @default "md"
   */
  size?: WlSizeSm;
  /**
   * Density.
   * @default "default"
   */
  density?: WlDensity;
  /**
   * Disables selection.
   * @default false
   */
  disabled?: boolean;
  /**
   * External error state.
   * @default false
   */
  invalid?: boolean;
  /** Animate the time panel according to WlConfig.motion unless overridden. */
  motion?: boolean;
  /** Attributes for the field, trigger and time panel. */
  pt?: WlPt<"timepicker">;
}>(), { size: "md", density: "default", disabled: false, invalid: false, motion: undefined, step: 60, hourFormat: "auto" });
/** A local wall-clock time, with optional seconds; no date or timezone is added. */
const model = defineModel<string | null, never>({ default: null });
const attrs = useAttrs();
const attrGroups = computed(() => splitInputAttrs(attrs));
const section = useWlPt("timepicker", computed(() => props.pt));
const locale = useWlLocale();
const settings = computed(() => timeStepSettings(props.step));
const stepSeconds = computed(() => settings.value.step);
const anyStep = computed(() => settings.value.any);
const precision = computed(() => settings.value.precision);
const nativeInput = computed(() => props.hourFormat === "auto");
const formatted = computed(() => createTimeInputFormat(locale.value.localeCode, props.hourFormat === 12 ? 12 : 24, precision.value));
const min = computed(() => {
  const value = props.minTime ?? attrGroups.value.inputAttrs.min;
  return typeof value === "string" && isTime(value) ? value : undefined;
});
const max = computed(() => {
  const value = props.maxTime ?? attrGroups.value.inputAttrs.max;
  return typeof value === "string" && isTime(value) ? value : undefined;
});
const control = ref<HTMLInputElement | null>(null);
const draft = ref("");
function isTime(value: string): boolean {
  return timeSeconds(value) !== null;
}
const availability = computed(() => createTimeAvailability(min.value, max.value, props.allowedIntervals, props.step));
function display(value: string | null): string {
  return value && isTime(value) ? nativeInput.value ? timeValue(timeSeconds(value)!, precision.value) : formatted.value.format(value) : "";
}
watch([model, nativeInput, formatted], () => {
  draft.value = display(model.value);
}, { immediate: true });
function onInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  if (props.disabled || target.readOnly)
    return;
  hide();
  draft.value = target.value;
  if (draft.value === "")
    model.value = null;
  else {
    const value = nativeInput.value ? draft.value : formatted.value.parse(draft.value);
    if (value && availability.value.accepts(value)) model.value = timeValue(timeSeconds(value)!, precision.value);
  }
}
function commit(): void {
  const value = nativeInput.value ? draft.value : formatted.value.parse(draft.value);
  if (draft.value && (!value || !availability.value.accepts(value))) {
    draft.value = display(model.value);
    if (control.value)
      control.value.value = draft.value;
  }
}

const inputAttrs = computed(() => mergeWlAttrs(attrGroups.value.inputAttrs, section("input")));
const readOnly = computed(() => {
  const value = inputAttrs.value.readonly ?? inputAttrs.value.readOnly;
  return value !== undefined && value !== null && value !== false;
});
const uid = useWlHydrationId();
const panelId = "wl-time-panel-" + uid;
const chooser = ref<InstanceType<typeof TimePickerPanel> | null>(null);
const motion = useWlMotion(computed(() => props.motion));
const twelveHour = computed(() => nativeInput.value
  ? Boolean(new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12)
  : props.hourFormat === 12);
const { anchor, panel, visible, style, show, hide } = useAnchoredOverlay({
  align: "center", offset: 8, width: () => precision.value ? { min: 272, max: 320 } : { min: 240, max: 288 }
});

watch([model, readOnly, () => props.disabled, () => props.hourFormat, () => props.step], () => hide());

function open(focusPanel: boolean) {
  if (props.disabled || control.value?.readOnly) return;
  commit();
  if (!visible.value) {
    control.value?.focus({ preventScroll: true });
    show();
  }
  if (focusPanel) void nextTick(() => chooser.value?.focusColumn());
}
function close() {
  hide();
  control.value?.focus({ preventScroll: true });
}
function apply(value: string | null) {
  if (props.disabled || control.value?.readOnly || (value !== null && !availability.value.accepts(value))) return;
  draft.value = display(value);
  model.value = value;
  close();
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === "F4" || (event.key === "ArrowDown" && (event.altKey || visible.value || !nativeInput.value))) {
    event.preventDefault();
    open(true);
  } else if (event.key === "Tab") {
    hide();
  } else if (event.key === "Enter") {
    commit();
    hide();
  }
}
function leavePanel(event: FocusEvent) {
  const target = event.relatedTarget;
  if (target instanceof Node && !panel.value?.contains(target) && !anchor.value?.contains(target)) hide();
}
</script>

<template>
  <div
    ref="anchor"
    v-bind="mergeWlAttrs(attrGroups.rootAttrs, section('root'))"
    class="wl-time-picker wl-input-wrap"
    data-wl="time-picker"
    :data-size="size"
    :data-density="density"
  >
    <input
      ref="control"
      v-bind="inputAttrs"
      :type="nativeInput ? 'time' : 'text'"
      :inputmode="nativeInput ? undefined : 'text'"
      :value="draft"
      :min="min"
      :max="max"
      :step="nativeInput ? anyStep ? 'any' : stepSeconds : undefined"
      :disabled="disabled"
      class="wl-input wl-time-picker__input"
      :class="[`wl-input--${size}`, { 'is-invalid': invalid, 'is-compact': density === 'compact' }]"
      :aria-invalid="invalid || undefined"
      aria-haspopup="dialog"
      aria-keyshortcuts="Alt+ArrowDown F4"
      :aria-controls="visible ? panelId : undefined"
      @click.prevent="open(false)"
      @input="onInput"
      @blur="commit"
      @keydown="onKeydown"
    />
    <button
      v-bind="section('dropdown')"
      class="wl-time-picker__trigger"
      type="button"
      tabindex="-1"
      :disabled="disabled || readOnly"
      :aria-label="locale.chooseTime"
      aria-haspopup="dialog"
      :aria-expanded="visible"
      :aria-controls="visible ? panelId : undefined"
      @mousedown.prevent
      @click="visible ? close() : open(true)"
    >
      <WlIcon name="clock" :size="16" />
    </button>
    <Teleport to="body">
      <Transition
        name="wl-pop-motion"
        :css="motion"
        @before-leave="markOverlayLeaving"
        @before-enter="restoreOverlayEntering"
        @leave-cancelled="restoreOverlayEntering"
      >
        <div
          v-if="visible"
          :id="panelId"
          ref="panel"
          v-bind="section('panel')"
          class="wl-overlay wl-time-picker__panel"
          :style="style"
          role="dialog"
          :aria-label="locale.chooseTime"
          @focusout="leavePanel"
        >
          <TimePickerPanel
            :id="panelId"
            ref="chooser"
            :value="model"
            :availability="availability"
            :seconds="precision"
            :twelve-hour="twelveHour"
            :pt="pt"
            @apply="apply"
          />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
