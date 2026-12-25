<script setup lang="ts">
import { computed, ref } from "vue";
import type { WlPt } from "../../pt-types";
import { useWlLocale, useWlPt } from "../../config";
import { pickerHex, type PickerHsva } from "../../utils/colorPicker";

const props = defineProps<{
  value: PickerHsva;
  custom: boolean;
  alpha: boolean;
  pt?: WlPt<"colorpicker">;
}>();
const emit = defineEmits<{ change: [color: PickerHsva] }>();
const section = useWlPt("colorpicker", computed(() => props.pt));
const locale = useWlLocale();
const plane = ref<HTMLElement | null>(null);
const channels = computed(() => [
  ...(props.custom
    ? [
        { key: "s" as const, label: locale.value.colorSaturation, value: props.value.s * 100 },
        { key: "v" as const, label: locale.value.colorValue, value: props.value.v * 100 },
        { key: "h" as const, label: locale.value.colorHue, value: props.value.h }
      ]
    : []),
  ...(props.alpha ? [{ key: "a" as const, label: locale.value.colorAlpha, value: props.value.a * 100 }] : [])
]);
const colors = computed(() => ({
  "--wl-picker-hue": `hsl(${props.value.h} 100% 50%)`,
  "--wl-picker-color": pickerHex(props.value, false),
  "--wl-picker-x": props.value.s * 100 + "%",
  "--wl-picker-y": (1 - props.value.v) * 100 + "%",
  "--wl-picker-tone": props.value.h / 3.6 + "%",
  "--wl-picker-alpha": props.value.a * 100 + "%"
}));

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function pick(event: PointerEvent): void {
  const target = plane.value;
  if (!target) return;
  if (event.type === "pointerdown") {
    if (event.button !== 0 || event.isPrimary === false) return;
    event.preventDefault();
    target.setPointerCapture(event.pointerId);
    target.parentElement?.querySelector("input")?.focus({ preventScroll: true });
  } else if (!target.hasPointerCapture(event.pointerId)) return;

  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  emit("change", { ...props.value,
    s: clamp((event.clientX - rect.left) / rect.width),
    v: clamp(1 - (event.clientY - rect.top) / rect.height)
  });
}

function move(key: keyof PickerHsva, event: KeyboardEvent): void {
  if (key !== "s" && key !== "v") return;
  const axis = event.key === "ArrowRight" || event.key === "ArrowLeft"
    ? "s"
    : event.key === "ArrowUp" || event.key === "ArrowDown" ? "v" : undefined;
  if (!axis) return;
  event.preventDefault();
  const step = event.shiftKey ? 0.1 : 0.01;
  const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
  emit("change", { ...props.value, [axis]: clamp(props.value[axis] + (forward ? step : -step)) });
}

function changeChannel(key: keyof PickerHsva, event: Event): void {
  const input = event.target as HTMLInputElement;
  if (!input.disabled) emit("change", { ...props.value, [key]: input.valueAsNumber / (key === "h" ? 1 : 100) });
}
</script>

<template>
  <div
    v-bind="section('controls')"
    class="wl-color-picker__controls"
    :style="colors"
  >
    <div
      v-if="custom"
      ref="plane"
      v-bind="section('plane')"
      class="wl-color-picker__plane"
      role="group"
      :aria-label="locale.colorSaturation + ', ' + locale.colorValue"
      @pointerdown="pick"
      @pointermove="pick"
    >
      <span class="wl-color-picker__point" aria-hidden="true"></span>
    </div>
    <label
      v-for="channel in channels"
      :key="channel.key"
      v-bind="section('channel')"
      class="wl-color-picker__channel"
      :data-axis="channel.key"
    >
      <span v-bind="section('channelLabel')" class="wl-color-picker__label">{{ channel.label }}</span>
      <input
        v-bind="section('channelInput')"
        class="wl-color-picker__channel-input"
        type="range"
        :min="0"
        :max="channel.key === 'h' ? 360 : 100"
        :step="1"
        :value="channel.value"
        :aria-orientation="channel.key === 'h' ? 'vertical' : 'horizontal'"
        :aria-valuetext="Math.round(channel.value) + (channel.key === 'h' ? '°' : '%')"
        :data-channel="channel.key"
        @input="changeChannel(channel.key, $event)"
        @keydown="move(channel.key, $event)"
      />
    </label>
    <span v-if="alpha" class="wl-color-picker__percent" aria-hidden="true">{{ Math.round(value.a * 100) }}%</span>
  </div>
</template>
