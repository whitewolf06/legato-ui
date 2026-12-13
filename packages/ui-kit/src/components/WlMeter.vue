<script setup lang="ts">
/** @since 1.6.0 */
import { computed } from "vue";
import type { WlMeterThreshold } from "../meter-types";
import type { WlPt } from "../pt-types";
import type { WlTone } from "../types";
import { useWlLocale, useWlPt } from "../config";
import { clamp, toPercent } from "../utils/number";
import { useWlHydrationId } from "../utils/useWlId";

const props = withDefaults(defineProps<{
  /** Accessible name of the measured quantity. */
  label: string;
  /** Measured value. Pass null for a missing reading. */
  value: number | null;
  /** Lower bound of the scale. */
  min?: number;
  /** Upper bound of the scale. */
  max?: number;
  /** Unit displayed after the number. */
  unit?: string;
  /** Message shown when no measurement is available. */
  emptyText?: string;
  /** Additional context such as the age of a reading. */
  status?: string;
  /** Color used below the first threshold. */
  tone?: WlTone;
  /** Named thresholds with inclusive starting values. */
  thresholds?: readonly WlMeterThreshold[];
  /** Number of intervals on the scale. Zero hides the ticks. */
  ticks?: number;
  /** Optional start and end colors for the arc. */
  gradient?: readonly [string, string];
  /** Attributes of the gauge, scale and labels. */
  pt?: WlPt<"meter">;
}>(), { min: 0, max: 100, ticks: 10, tone: "accent" });
defineSlots<{
  /** Custom reading with the bounded value and its formatted text. */
  value?(props: { value: number | null; text: string }): unknown;
}>();

const section = useWlPt("meter", computed(() => props.pt));
const locale = useWlLocale();
const uid = useWlHydrationId();
const gradientId = `wl-meter-gradient-${uid}`;
const formatter = computed(() => new Intl.NumberFormat(locale.value.localeCode));
const reading = computed(() => {
  const { value, min, max } = props;
  if (value == null || !Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) return null;
  return clamp(value, min, max);
});
const percent = computed(() => reading.value === null ? 0 : toPercent(reading.value, props.min, props.max));
const band = computed(() => {
  let active: WlMeterThreshold | undefined;
  if (reading.value === null) return;
  for (const item of props.thresholds ?? []) {
    if (Number.isFinite(item.from) && item.from <= reading.value && (!active || item.from > active.from)) active = item;
  }
  return active;
});
const intervals = computed(() => Number.isFinite(props.ticks) ? clamp(Math.floor(props.ticks), 0, 100) : 0);
const text = computed(() => reading.value === null
  ? props.emptyText || locale.value.noData
  : [formatter.value.format(reading.value), props.unit].filter(Boolean).join(" "));
const statusText = computed(() => [band.value?.label, props.status].filter(Boolean).join(" · "));
const description = computed(() => [text.value, statusText.value].filter(Boolean).join(", "));
</script>

<template>
  <div
    v-bind="section('root')"
    class="wl-meter"
    data-wl="meter"
    :data-wl-uid="uid"
    :data-tone="band?.tone ?? tone"
    :role="reading === null ? 'group' : 'meter'"
    :aria-label="label"
    :aria-valuemin="reading === null ? undefined : min"
    :aria-valuemax="reading === null ? undefined : max"
    :aria-valuenow="reading ?? undefined"
    :aria-valuetext="reading === null ? undefined : description"
  >
    <svg
      v-bind="section('dial')"
      class="wl-meter__dial"
      viewBox="0 0 120 96"
      aria-hidden="true"
      focusable="false"
    >
      <defs v-if="gradient">
        <linearGradient :id="gradientId">
          <stop :stop-color="gradient[0]" />
          <stop offset="1" :stop-color="gradient[1]" />
        </linearGradient>
      </defs>
      <g v-if="intervals" v-bind="section('ticks')" class="wl-meter__ticks">
        <path
          v-for="n in intervals + 1"
          :key="n"
          d="M60 2v4"
          :transform="`rotate(${(n - 1) * 240 / intervals - 120} 60 60)`"
        />
      </g>
      <path
        v-bind="section('track')"
        class="wl-meter__track"
        d="M18.431 84a48 48 0 1 1 83.138 0"
      />
      <path
        v-if="percent > 0"
        v-bind="section('arc')"
        class="wl-meter__arc"
        d="M18.431 84a48 48 0 1 1 83.138 0"
        pathLength="100"
        :stroke-dasharray="`${percent} 100`"
        :stroke="gradient ? `url(#${gradientId})` : 'currentColor'"
      />
    </svg>
    <span v-bind="section('value')" class="wl-meter__value">
      <slot name="value" :value="reading" :text="text">{{ text }}</slot>
    </span>
    <span v-bind="section('label')" class="wl-meter__label">{{ label }}</span>
    <span v-if="statusText" v-bind="section('status')" class="wl-meter__status">{{ statusText }}</span>
  </div>
</template>
