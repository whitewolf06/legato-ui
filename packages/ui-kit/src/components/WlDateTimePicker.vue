<script setup lang="ts">
/** @since 1.5.0 */
import { computed, ref, watch } from "vue";
import type { WlNoModelModifiers } from "../model-types";
import type { WlDatePickerPanelOptions, WlDisabledDates, WlTimePickerHourFormat } from "../picker-types";
import type { WlPt } from "../pt-types";
import type { WlDensity, WlSizeSm } from "../types";
import { useWlLocale, useWlPt } from "../config";
import { parseWlIsoDate } from "../utils/date";
import { timeSeconds, timeStepSettings, timeValue } from "../utils/timeInputFormat";
import WlDatePicker from "./WlDatePicker.vue";
import WlTimePicker from "./WlTimePicker.vue";

const props = withDefaults(defineProps<{
  /** Earliest local date and time, inclusive. */
  min?: string;
  /** Latest local date and time, inclusive. */
  max?: string;
  /** ISO dates to exclude or a predicate returning true for excluded dates. */
  disabledDates?: WlDisabledDates;
  /** Calendar width limits in pixels and alignment relative to the date field. */
  panelOptions?: WlDatePickerPanelOptions;
  /** Increment in seconds or "any" for second precision. */
  step?: number | string;
  /** Time input presentation. */
  hourFormat?: WlTimePickerHourFormat;
  /** Field name for the combined ISO value. */
  name?: string;
  /** Optional associated form ID. */
  form?: string;
  /** Accessible name for the date input. */
  dateLabel?: string;
  /** Accessible name for the time input. */
  timeLabel?: string;
  /** Control size. */
  size?: WlSizeSm;
  /** Control density. */
  density?: WlDensity;
  /** Disable both controls and omit the value from FormData. */
  disabled?: boolean;
  /** Mark both controls invalid. */
  invalid?: boolean;
  /** Attributes of the group and wrappers. */
  pt?: WlPt<"dateTimePicker">;
  /** Model modifiers are unsupported. */
  modelModifiers?: WlNoModelModifiers;
}>(), { step: 60, hourFormat: "auto", size: "md", density: "default" });
/** Local YYYY-MM-DDTHH:mm, with seconds when required by step. No timezone conversion. */
const model = defineModel<string | null, never>({ default: null });
const locale = useWlLocale();
const section = useWlPt("dateTimePicker", computed(() => props.pt));
const date = ref<string | null>(null);
const time = ref<string | null>(null);
const minimum = computed(() => props.min?.slice(0, 10));
const maximum = computed(() => props.max?.slice(0, 10));
const minTime = computed(() => date.value === minimum.value ? props.min?.slice(11) || undefined : undefined);
const maxTime = computed(() => date.value === maximum.value ? props.max?.slice(11) || undefined : undefined);
const settings = computed(() => timeStepSettings(props.step));

watch(model, (value) => {
  date.value = value?.slice(0, 10) || null;
  time.value = value?.slice(11) || null;
}, { immediate: true });

const result = computed(() => {
  const day = date.value;
  if (!day || !time.value || !parseWlIsoDate(day)) return null;
  if ((minimum.value && day < minimum.value) || (maximum.value && day > maximum.value)) return null;
  const disabled = props.disabledDates;
  if (typeof disabled === "function" ? disabled(day) : disabled?.includes(day)) return null;
  const seconds = timeSeconds(time.value);
  const lower = timeSeconds(minTime.value ?? "") ?? 0;
  const upper = timeSeconds(maxTime.value ?? "") ?? 86399;
  if (seconds === null || seconds < lower || seconds > upper) return null;
  const { any, step, precision } = settings.value;
  if (!any && (seconds - lower) % step !== 0) return null;
  return day + "T" + timeValue(seconds, precision);
});
const conflict = computed(() => Boolean(date.value && time.value && !result.value));
function update(part: "date" | "time", value: string | null) {
  if (props.disabled) return;
  if (!value) {
    date.value = null;
    time.value = null;
    model.value = null;
    return;
  }
  if (part === "date") date.value = value;
  else time.value = value;
  if (result.value) model.value = result.value;
}
</script>

<template>
  <div
    v-bind="section('root')"
    class="wl-date-time-picker"
    data-wl="date-time-picker"
    role="group"
    :data-size="size"
    :data-density="density"
    :aria-invalid="invalid || conflict || undefined"
  >
    <div v-bind="section('date')" class="wl-date-time-picker__date">
      <WlDatePicker
        :model-value="date"
        :aria-label="dateLabel ?? locale.chooseDate"
        :min-date="minimum"
        :max-date="maximum"
        :disabled-dates="disabledDates"
        :panel-options="panelOptions"
        :disabled="disabled"
        :invalid="invalid"
        :size="size"
        :density="density"
        show-icon
        @update:model-value="update('date', $event)"
      />
    </div>
    <div v-bind="section('time')" class="wl-date-time-picker__time" :data-seconds="settings.precision || undefined">
      <WlTimePicker
        :model-value="time"
        :aria-label="timeLabel ?? locale.chooseTime"
        :min-time="minTime"
        :max-time="maxTime"
        :step="step"
        :hour-format="hourFormat"
        :disabled="disabled"
        :invalid="invalid || conflict"
        :size="size"
        :density="density"
        @update:model-value="update('time', $event)"
      />
    </div>
    <input
      v-if="name && result"
      type="hidden"
      :name="name"
      :form="form"
      :value="result"
      :disabled="disabled"
    />
  </div>
</template>
