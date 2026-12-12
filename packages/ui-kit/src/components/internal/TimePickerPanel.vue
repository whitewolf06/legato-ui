<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import type { WlPt } from "../../pt-types";
import type { TimeAvailability } from "../../utils/timeAvailability";
import { useWlLocale, useWlPt } from "../../config";
import { createTimeInputFormat, timeSeconds, timeValue } from "../../utils/timeInputFormat";
import WlButton from "../WlButton.vue";

const props = defineProps<{
  id: string;
  value: string | null;
  availability: TimeAvailability;
  seconds: boolean;
  twelveHour: boolean;
  pt?: WlPt<"timepicker">;
}>();
const emit = defineEmits<{ apply: [value: string | null] }>();
const locale = useWlLocale();
const section = useWlPt("timepicker", computed(() => props.pt));
const format = computed(() => createTimeInputFormat(locale.value.localeCode, props.twelveHour ? 12 : 24, props.seconds));
const digits = computed(() => new Intl.NumberFormat(locale.value.localeCode, { minimumIntegerDigits: 2, useGrouping: false }));
const body = ref<HTMLElement | null>(null);
const hour = 3600;
const halfDay = 12 * hour;

// This child is only mounted when opened. Cancelling never writes a tentative time to the form.
const now = new Date();
const currentMinute = now.getHours() * hour + now.getMinutes() * 60;
const pending = ref(props.availability.nearest(timeSeconds(props.value ?? "") ?? currentMinute));
const afternoon = computed(() => (pending.value ?? 0) >= halfDay);
const preview = computed(() => pending.value === null ? "" : timeValue(pending.value, props.seconds));
watch(() => props.availability, (availability) => {
  pending.value = availability.nearest(pending.value ?? currentMinute);
});

function periodTime(index: number) {
  const start = index * halfDay;
  return props.availability.nearest(start + (pending.value ?? 0) % halfDay, start, start + halfDay - 1);
}

function setPeriod(index: number) {
  const target = periodTime(index);
  if (target !== null) pending.value = target;
}

interface Choice { label: string; value: number }
function column(label: string, selected: number, start: number, unit: number, count: number) {
  const options: Choice[] = [];
  for (let index = 0; index < count; index++) {
    const from = start + index * unit;
    // Preserve the smaller units when possible, e.g. 09:45 → 10:45, or snap to the last permitted minute.
    const value = props.availability.nearest(from + selected % unit, from, from + unit - 1);
    if (value === null) continue;
    const number = props.twelveHour && unit === hour && index === 0 ? 12 : index;
    options.push({ label: digits.value.format(number), value });
  }
  return { label, options, active: options.findIndex((option) => option.value === selected) };
}
const columns = computed(() => {
  const time = pending.value;
  if (time === null) return [];
  const start = props.twelveHour && afternoon.value ? halfDay : 0;
  const items = [
    column(locale.value.timeHours, time, start, hour, props.twelveHour ? 12 : 24),
    column(locale.value.timeMinutes, time, time - time % hour, 60, 60)
  ];
  if (props.seconds) items.push(column(locale.value.timeSeconds, time, time - time % 60, 1, 60));
  return items;
});

function lists() {
  return body.value?.querySelectorAll<HTMLElement>('[role="listbox"]');
}
function focusColumn(index = 0) {
  const list = lists()?.[index];
  const target = list ?? body.value?.querySelector<HTMLElement>("button:not(:disabled)");
  target?.focus({ preventScroll: true });
}
function revealSelection() {
  lists()?.forEach((list) => {
    const item = list.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!item) return;
    list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  });
}
onMounted(revealSelection);
watch(columns, revealSelection, { flush: "post" });
defineExpose({ focusColumn });

function choose(index: number, value: number) {
  pending.value = value;
  focusColumn(index);
}
function apply() {
  if (preview.value) emit("apply", preview.value);
}
function onKeydown(event: KeyboardEvent, index: number) {
  const item = columns.value[index]!;
  const last = item.options.length - 1;
  const { key } = event;
  if (key === "ArrowLeft" || key === "ArrowRight") {
    event.preventDefault();
    focusColumn(Math.max(0, Math.min(columns.value.length - 1, index + (key === "ArrowLeft" ? -1 : 1))));
    return;
  }
  if (key === "Enter") {
    event.preventDefault();
    apply();
    return;
  }
  const targets: Record<string, number> = {
    Home: 0, End: last, ArrowUp: item.active - 1, ArrowDown: item.active + 1,
    PageUp: item.active - 5, PageDown: item.active + 5
  };
  const target = targets[key];
  if (target === undefined) return;
  event.preventDefault();
  pending.value = item.options[Math.min(last, Math.max(0, target))]!.value;
}
</script>

<template>
  <div ref="body" class="wl-time-picker__body">
    <div v-if="preview" class="wl-time-picker__header">
      <span v-bind="section('preview')" class="wl-time-picker__preview">{{ format.format(preview) }}</span>
      <div v-if="twelveHour" class="wl-time-picker__periods">
        <button
          v-for="(period, index) in format.periods"
          :key="index"
          v-bind="section('period')"
          class="wl-time-picker__period"
          type="button"
          :aria-pressed="afternoon === (index === 1)"
          :disabled="periodTime(index) === null"
          @click="setPeriod(index)"
        >{{ period }}</button>
      </div>
    </div>
    <div v-if="columns.length" class="wl-time-picker__columns">
      <div v-for="(item, index) in columns" :key="index" class="wl-time-picker__unit">
        <div class="wl-time-picker__label" aria-hidden="true">{{ item.label }}</div>
        <div
          v-bind="section('column')"
          role="listbox"
          class="wl-time-picker__column"
          tabindex="0"
          :aria-label="item.label"
          :aria-activedescendant="id + '-' + index + '-' + item.active"
          @keydown="onKeydown($event, index)"
        >
          <button
            v-for="(option, position) in item.options"
            :id="id + '-' + index + '-' + position"
            :key="option.label"
            v-bind="section('option')"
            type="button"
            class="wl-time-picker__option"
            role="option"
            tabindex="-1"
            :aria-selected="option.value === pending"
            @mousedown.prevent
            @click="choose(index, option.value)"
          >{{ option.label }}</button>
        </div>
      </div>
    </div>
    <p v-else class="wl-time-picker__empty" role="status">{{ locale.noOptions }}</p>
    <div class="wl-time-picker__footer">
      <WlButton
        v-bind="section('clearButton')"
        type="button"
        variant="ghost"
        size="sm"
        :disabled="!value"
        @click="emit('apply', null)"
      >{{ locale.clear }}</WlButton>
      <WlButton
        v-bind="section('applyButton')"
        type="button"
        variant="primary"
        size="sm"
        :disabled="!preview"
        @click="apply"
      >{{ locale.timeDone }}</WlButton>
    </div>
  </div>
</template>
