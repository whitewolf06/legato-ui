# Named slider intervals

Use `zones` when a position has a meaning as well as a numeric value. For example,
a load of 75% can be the start of the high range. The consumer chooses the
thresholds, labels and optional tones.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { WlSlider, type WlSliderZone } from "legato-ui";

const load = ref(50);
const zones = [
  { start: 0, end: 25, label: "Low", tone: "info" },
  { start: 25, end: 75, label: "Normal", tone: "success" },
  { start: 75, end: 100, label: "High", tone: "warning" }
] as const satisfies readonly WlSliderZone[];
</script>

<template>
  <WlSlider v-model="load" :zones="zones" :marks="[0, 25, 75, 100]" aria-label="Load" />
</template>
```

The legend includes numeric limits and underlines the current interval. Each
handle announces its own value and label. For example, 75 announces “75, High”.
An explicit `ariaValueText` string, callback or native `aria-valuetext` takes
precedence. Include any units and zone names your users need in that text.

- Intervals include their start and exclude their end. The final interval
  includes its end when it reaches the slider maximum.
- The slider sorts a copy by start and clips it to `min` and `max`. It ignores
  non-finite or empty intervals, blank labels and intervals overlapping an
  earlier accepted one.
- Gaps remain selectable. Zones preserve the native step, form values and the
  two-handle `range` model. The two active labels can differ.
- The `zones` and `zone` pass-through sections style the decorative strip.
  Use `legend` and `zoneLabel` for the text.

## Converting percentages

`fromPercent(percent, min, max)` maps a position on a 0–100 scale back to the
domain used by `toPercent`. It bounds the percentage and leaves snapping to the
caller. Invalid ranges and non-finite percentages return the minimum, or zero
when the minimum itself is non-finite.

```ts
import { clamp, fromPercent, roundToStep, toPercent } from "legato-ui/utils";

const percent = toPercent(0, -40, 120); // 25
const value = fromPercent(percent, -40, 120); // 0
const snapped = clamp(roundToStep(value, 5, -40), -40, 120);
```

## Nonlinear presets with exact input

Each slider step doubles the cache size. The number input keeps the exact
integer in MiB. Typing 100 and pressing Enter moves the slider to 128, the
nearest tick on the logarithmic scale. Moving the slider one step left then
sets both controls to 64.

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import { WlNumberInput, WlSlider } from "legato-ui";

const cacheMiB = ref(64);
const presets = [16, 32, 64, 128, 256];
const marks = presets.map((size, value) => ({ value, label: String(size) }));
const tick = computed({
  get: () => Math.round(Math.log2(cacheMiB.value / 16)),
  set: (value: number) => { cacheMiB.value = presets[value]!; }
});
const describePreset = (value: number) => presets[value] + " mebibytes";
</script>

<template>
  <WlNumberInput v-model="cacheMiB" :min="16" :max="256" :precision="0"
    aria-label="Cache size in mebibytes" suffix="MiB" />
  <WlSlider v-model="tick" :min="0" :max="4" :step="1" :marks="marks"
    aria-label="Cache size preset" :aria-value-text="describePreset" />
</template>
```

The slider stores an index from 0 to 4. Its visible marks and `ariaValueText`
callback expose the corresponding cache sizes. Save `cacheMiB` to persist the
actual setting.
