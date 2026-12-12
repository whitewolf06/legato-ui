<script setup lang="ts">
/** WlSlider public component contract.
 * @since 0.1.0
 */
import { computed, useAttrs } from "vue";
import type { WlNoModelModifiers } from "../model-types";
import type { WlPt } from "../pt-types";
import type { WlDensity, WlSizeSm, WlSliderZone } from "../types";
import { mergeWlAttrs, useWlLocale, useWlPt } from "../config";
import { getWlControlProps, splitInputAttrs } from "../utils/inputAttrs";
import { clamp, finiteOr, toPercent } from "../utils/number";
import { useWlHydrationId } from "../utils/useWlId";

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<{
  /** Modifier flags accepted by the component's typed model contract. */
  modelModifiers?: WlNoModelModifiers;
  /**
   * Minimum.
   * @default 0
   */
  min?: number;
  /**
   * Maximum.
   * @default 100
   */
  max?: number;
  /**
   * Step.
   * @default 1
   */
  step?: number;
  /**
   * Disables the slider.
   * @default false
   */
  disabled?: boolean;
  /**
   * Expose a validation error state on the control.
   * @default false
   */
  invalid?: boolean;
  /**
   * Use two slider handles with a start/end value pair.
   * @default false
   */
  range?: boolean;
  /**
   * Size within the component family's documented scale.
   * @default "md"
   */
  size?: WlSizeSm;
  /**
   * Spacing density for this component family.
   * @default "default"
   */
  density?: WlDensity;
  /** aria-label. */
  ariaLabel?: string;
  /** Human-readable value text for assistive technology. */
  ariaValueText?: string | ((value: number, index: 0 | 1) => string);
  /** Accessible label for the range start control. */
  startLabel?: string;
  /** Accessible label for the range end control. */
  endLabel?: string;
  /**
   * Labeled positions displayed along the slider track.
   * @default []
   */
  marks?: readonly (number | { value: number; label?: string })[];
  /** Named scale intervals with a visible legend. The final interval includes the maximum. */
  zones?: readonly WlSliderZone[];
  /** Attributes and callbacks for the component's documented pass-through sections. */
  pt?: WlPt<"slider">;
}>(), { min: 0, max: 100, step: 1, disabled: false, invalid: false, range: false, size: "md", density: "default", marks: () => [] });

/** Numeric value, or a pair of start/end values in range mode.
 * Paired with update:modelValue.
 * @default 0
 */
const model = defineModel<number | [number, number], never>({ default: 0 });
const attrs = useAttrs();
const attrGroups = computed(() => splitInputAttrs(attrs));
const section = useWlPt("slider", computed(() => props.pt));
const locale = useWlLocale();
const hydrationId = useWlHydrationId();
const uid = `wl-slider-${hydrationId}`;
const minimum = computed(() => Number.isFinite(props.min) ? props.min : 0);
const maximum = computed(() => Math.max(minimum.value, Number.isFinite(props.max) ? props.max : 100));
const increment = computed(() => Number.isFinite(props.step) && props.step > 0 ? props.step : 1);
const currentValue = computed(() => clamp(finiteOr(model.value, minimum.value), minimum.value, maximum.value));
const currentRange = computed<[number, number]>(() => {
  const values = Array.isArray(model.value) ? model.value : [minimum.value, maximum.value];
  const start = clamp(finiteOr(values[0], minimum.value), minimum.value, maximum.value);
  const end = clamp(finiteOr(values[1], maximum.value), minimum.value, maximum.value);
  return [Math.min(start, end), Math.max(start, end)];
});
const pct = computed(() => toPercent(currentValue.value, minimum.value, maximum.value));
const rangeStyle = computed(() => ({
  "--wl-slider-start": `${toPercent(currentRange.value[0], minimum.value, maximum.value)}%`,
  "--wl-slider-end": `${toPercent(currentRange.value[1], minimum.value, maximum.value)}%`
}));
const marks = computed(() => props.marks.map((mark) => typeof mark === "number" ? { value: mark, label: String(mark) } : mark)
  .filter((mark) => Number.isFinite(mark.value) && mark.value >= minimum.value && mark.value <= maximum.value));
// Sort a copy. Clipping and discarding overlaps keeps one unambiguous label per value.
const scaleZones = computed(() => {
  const result: WlSliderZone[] = [];
  const ordered = (props.zones ?? []).filter((zone) =>
    Number.isFinite(zone.start) && Number.isFinite(zone.end) && zone.label.trim()
  ).sort((a, b) => a.start - b.start);
  let previousEnd = minimum.value;
  for (const zone of ordered) {
    const start = Math.max(zone.start, minimum.value);
    const end = Math.min(zone.end, maximum.value);
    if (start < previousEnd || start >= end) continue;
    result.push({ ...zone, start, end, label: zone.label.trim() });
    previousEnd = end;
  }
  return result;
});
const activeZones = computed(() => {
  const values = props.range ? currentRange.value : [currentValue.value];
  return values.map((value) => scaleZones.value.find((zone) =>
    value >= zone.start && (value < zone.end || (zone.end === maximum.value && value === zone.end))
  ));
});
function zoneStyle(zone: WlSliderZone) {
  const start = toPercent(zone.start, minimum.value, maximum.value);
  const end = toPercent(zone.end, minimum.value, maximum.value);
  return { left: `${start}%`, width: `${end - start}%` };
}
const baseLabel = computed(() => props.ariaLabel ?? getWlControlProps(attrGroups.value.inputAttrs).ariaLabel);
const startText = computed(() => props.startLabel ?? `${baseLabel.value ?? locale.value.slider} ${locale.value.rangeStart}`);
const endText = computed(() => props.endLabel ?? `${baseLabel.value ?? locale.value.slider} ${locale.value.rangeEnd}`);
function valueText(value: number, index: 0 | 1 = 0): string | undefined {
  if (typeof props.ariaValueText === "function") return props.ariaValueText(value, index);
  const explicit = props.ariaValueText ?? attrGroups.value.inputAttrs["aria-valuetext"];
  if (typeof explicit === "string") return explicit;
  const zone = activeZones.value[index];
  return zone ? `${value}, ${zone.label}` : undefined;
}
function rangeAttrs(index: 0 | 1): Record<string, unknown> {
  const base = attrGroups.value.inputAttrs;
  return mergeWlAttrs(base, section("input"), section(index === 0 ? "startInput" : "endInput"), {
    id: index === 0 && typeof base.id === "string" ? base.id : `${uid}-${index}`,
    "aria-labelledby": typeof base["aria-labelledby"] === "string" ? `${base["aria-labelledby"]} ${uid}-label-${index}` : undefined
  });
}
function onInput(event: Event, index?: 0 | 1): void {
  if (props.disabled) return;
  const value = Number((event.target as HTMLInputElement).value);
  if (!Number.isFinite(value)) return;
  if (index === undefined) model.value = clamp(value, minimum.value, maximum.value);
  else {
    const values: [number, number] = [...currentRange.value];
    values[index] = index === 0 ? clamp(value, minimum.value, values[1]) : clamp(value, values[0], maximum.value);
    if (values[0] === currentRange.value[0] && values[1] === currentRange.value[1]) return;
    model.value = values;
  }
}
</script>

<template>
  <div
    v-if="range || marks.length || zones"
    v-bind="mergeWlAttrs(attrGroups.rootAttrs, section('root'))"
    class="wl-slider-wrap"
    :class="{ 'wl-slider-range': range, 'is-disabled': disabled, 'is-invalid': invalid, 'is-compact': density === 'compact' }"
    data-wl="slider"
    :data-wl-uid="hydrationId"
    :data-size="size"
    :data-density="density"
    :data-range="range"
    :style="range ? rangeStyle : undefined"
  >
    <template v-if="range">
      <span :id="`${uid}-label-0`" class="wl-sr-only">{{ startLabel ?? locale.rangeStart }}</span>
      <span :id="`${uid}-label-1`" class="wl-sr-only">{{ endLabel ?? locale.rangeEnd }}</span>
      <input
        v-for="index in ([0, 1] as const)"
        :key="index"
        v-bind="rangeAttrs(index)"
        type="range"
        class="wl-slider wl-slider__input wl-slider__thumb"
        :class="{ 'is-disabled': disabled, 'is-invalid': invalid }"
        :style="{ '--wl-slider-pct': `${toPercent(currentRange[index], minimum, maximum)}%` }"
        :min="minimum"
        :max="maximum"
        :aria-valuemin="index === 0 ? minimum : currentRange[0]"
        :aria-valuemax="index === 0 ? currentRange[1] : maximum"
        :step="increment"
        :value="currentRange[index]"
        :disabled="disabled"
        :aria-label="index === 0 ? startText : endText"
        :aria-valuetext="valueText(currentRange[index], index)"
        :aria-invalid="invalid || undefined"
        @input="onInput($event, index)"
      />
    </template>
    <input
      v-else
      v-bind="mergeWlAttrs(attrGroups.inputAttrs, section('input'))"
      type="range"
      class="wl-slider wl-slider__input"
      :class="{ 'is-disabled': disabled, 'is-invalid': invalid }"
      :style="{ '--wl-slider-pct': `${pct}%` }"
      :min="minimum"
      :max="maximum"
      :step="increment"
      :value="currentValue"
      :disabled="disabled"
      :aria-label="baseLabel"
      :aria-valuetext="valueText(currentValue)"
      :aria-invalid="invalid || undefined"
      @input="onInput($event)"
    />
    <div
      v-if="scaleZones.length"
      v-bind="section('zones')"
      class="wl-slider__zones"
      aria-hidden="true"
    >
      <span
        v-for="zone in scaleZones"
        :key="zone.start"
        v-bind="section('zone')"
        class="wl-slider__zone"
        :data-tone="zone.tone ?? 'neutral'"
        :style="zoneStyle(zone)"
      ></span>
    </div>
    <div
      v-if="marks.length"
      v-bind="section('marks')"
      class="wl-slider__marks"
      aria-hidden="true"
    >
      <span
        v-for="(mark, index) in marks"
        :key="`${mark.value}-${index}`"
        v-bind="section('mark')"
        class="wl-slider__mark"
        :data-edge="mark.value === minimum ? 'start' : mark.value === maximum ? 'end' : undefined"
        :style="{ left: `${toPercent(mark.value, minimum, maximum)}%` }"
      ><span v-bind="section('label')">{{ mark.label }}</span></span>
    </div>
    <ul v-if="scaleZones.length" v-bind="section('legend')" class="wl-slider__legend">
      <li
        v-for="zone in scaleZones"
        :key="zone.start"
        v-bind="section('zoneLabel')"
        class="wl-slider__zone-label"
        :data-tone="zone.tone ?? 'neutral'"
        :data-active="activeZones.includes(zone) || undefined"
      >
        {{ zone.label }} ({{ zone.start }}–{{ zone.end }})
      </li>
    </ul>
  </div>
  <input
    v-else
    v-bind="mergeWlAttrs(attrGroups.rootAttrs, attrGroups.inputAttrs, section('root'), section('input'))"
    type="range"
    class="wl-slider"
    :class="{ 'is-disabled': disabled, 'is-invalid': invalid, 'is-compact': density === 'compact' }"
    :style="{ '--wl-slider-pct': `${pct}%` }"
    :min="minimum"
    :max="maximum"
    :step="increment"
    :value="currentValue"
    :disabled="disabled"
    :aria-label="baseLabel"
    :aria-valuetext="valueText(currentValue)"
    :aria-invalid="invalid || undefined"
    data-wl="slider"
    :data-wl-uid="hydrationId"
    :data-size="size"
    :data-density="density"
    @input="onInput($event)"
  />
</template>
