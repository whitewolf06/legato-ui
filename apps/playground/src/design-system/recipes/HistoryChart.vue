<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
const { t } = usePlaygroundI18n();
import { WlPageHeader, WlSlider, WlTable, type WlTableColumn } from "legato-ui";
import { computed, ref } from "vue";

interface Reading { time: string; cpu: number | null; memory: number | null }
const readings: readonly Reading[] = [
  { time: "08:00", cpu: 18, memory: 41 },
  { time: "09:00", cpu: 33, memory: 45 },
  { time: "10:00", cpu: 72, memory: 53 },
  { time: "11:00", cpu: null, memory: 58 },
  { time: "12:00", cpu: 36, memory: 62 },
  { time: "13:00", cpu: 54, memory: 49 },
  { time: "14:00", cpu: 87, memory: null },
  { time: "15:00", cpu: 64, memory: 57 },
  { time: "16:00", cpu: 28, memory: 51 }
];
const last = readings.length - 1;
const selected = ref(4);
const current = computed(() => readings[selected.value]!);
const marks = [0, 4, last].map((index) => ({ value: index, label: readings[index]!.time }));
const columns = computed<readonly WlTableColumn<Reading>[]>(() => [
  { key: "time", label: t("examples.historyTime") },
  { key: "cpu", label: t("examples.historyCpu"), numeric: true },
  { key: "memory", label: t("examples.historyMemory"), numeric: true }
]);

function format(value: number | null): string {
  return value === null ? t("examples.historyMissing") : `${value}%`;
}
const summary = computed(() => [
  current.value.time,
  t("examples.historyCpu") + " " + format(current.value.cpu),
  t("examples.historyMemory") + " " + format(current.value.memory)
].join(", "));

function pathFor(key: "cpu" | "memory"): string {
  const commands: string[] = [];
  let command = "M";
  for (const [index, reading] of readings.entries()) {
    const value = reading[key];
    if (value === null) {
      // The next sample starts a new subpath, leaving the missing interval open.
      command = "M";
      continue;
    }
    commands.push(`${command}${index / last * 100} ${100 - value}`);
    command = "L";
  }
  return commands.join(" ");
}
const series = (["cpu", "memory"] as const).map((key) => ({ key, path: pathFor(key) }));

function inspect(event: PointerEvent): void {
  const { left, width } = (event.currentTarget as HTMLElement).getBoundingClientRect();
  if (width > 0) selected.value = Math.round(Math.max(0, Math.min(1, (event.clientX - left) / width)) * last);
}
</script>

<template>
  <section class="history wl-stack" data-space="md" :aria-label="t('examples.historyTitle')">
    <WlPageHeader
      :title="t('examples.historyTitle')"
      :description="t('examples.historyHint')"
      :heading-level="2"
      size="md"
    />
    <div class="history-measurements" :style="{ '--wl-history-position': selected / last * 100 + '%' }">
      <div aria-hidden="true" class="history-plot">
        <div class="history-tooltip wl-text-small">
          <strong>{{ current.time }}</strong>
          <span class="history-reading history-cpu">{{ t("examples.historyCpu") }} {{ format(current.cpu) }}</span>
          <span class="history-reading history-memory">{{ t("examples.historyMemory") }} {{ format(current.memory) }}</span>
        </div>
        <div class="history-grid" @pointermove="inspect" @pointerdown="inspect">
          <div
            v-for="tick in [100, 75, 50, 25, 0]"
            :key="tick"
            class="history-tick"
            :style="{ top: 100 - tick + '%' }"
          >
            <span class="wl-text-small">{{ tick }}%</span>
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            <path
              v-for="line in series"
              :key="line.key"
              :class="'history-' + line.key"
              :d="line.path"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <div class="history-cursor">
            <template v-for="line in series" :key="line.key">
              <span
                v-if="current[line.key] !== null"
                class="history-point"
                :class="'history-' + line.key"
                :style="{ bottom: current[line.key] + '%' }"
              ></span>
            </template>
          </div>
        </div>
      </div>
      <WlSlider
        v-model="selected"
        :range="false"
        :max="last"
        :marks="marks"
        :aria-label="t('examples.historyTime')"
        :aria-valuetext="summary"
      />
    </div>
    <details>
      <summary class="history-toggle">{{ t("examples.historyTable") }}</summary>
      <WlTable
        :value="readings"
        :columns="columns"
        :aria-label="t('examples.historyTitle')"
        row-key="time"
        responsive="stack"
        :stack-breakpoint="320"
      >
        <template #cell-cpu="{ value }">{{ format(value) }}</template>
        <template #cell-memory="{ value }">{{ format(value) }}</template>
      </WlTable>
    </details>
  </section>
</template>

<style scoped>
.history { font-variant-numeric: tabular-nums; }
.history-measurements { --wl-slider-max-width: 100%; padding-inline-start: 3.25em; overflow-x: clip; }
.history-plot { margin-inline: calc(var(--wl-slider-thumb) / 2); }
.history-tooltip {
  position: relative;
  left: var(--wl-history-position);
  transform: translateX(calc(-1 * var(--wl-history-position)));
  width: fit-content;
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wl-space-xs) var(--wl-space-md);
  padding: var(--wl-space-sm);
  background: var(--wl-bg-raised);
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-corner-control);
}
.history-cpu { color: var(--wl-text-accent); }
.history-memory { color: var(--wl-warn-text); stroke-dasharray: 6 4; }
.history-reading { display: inline-flex; align-items: center; gap: var(--wl-space-xs); }
.history-reading::before { content: ""; width: 1.5em; border-top: 2px solid currentColor; }
.history-reading.history-memory::before { border-top-style: dashed; }
.history-grid { position: relative; height: 11rem; margin-block: var(--wl-space-md); cursor: crosshair; touch-action: pan-y; }
.history-tick { position: absolute; width: 100%; border-top: 1px solid var(--wl-border); }
.history-tick span {
  position: absolute;
  right: 100%;
  padding-right: var(--wl-space-sm);
  transform: translateY(-50%);
  color: var(--wl-text-muted);
}
.history-grid svg { position: absolute; width: 100%; height: 100%; }
.history-cursor { position: absolute; inset-block: 0; left: var(--wl-history-position); border-left: 1px solid var(--wl-text-muted); }
.history-point {
  position: absolute;
  transform: translate(-50%, 50%);
  width: 0.5rem;
  height: 0.5rem;
  border: 2px solid var(--wl-bg);
  border-radius: 50%;
  background: currentColor;
}
.history-toggle { cursor: pointer; color: var(--wl-text-accent); padding-block: var(--wl-space-sm); }
</style>
