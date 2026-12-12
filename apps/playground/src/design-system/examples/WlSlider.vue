<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
const props = defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlSlider, type WlSliderZone } from "legato-ui";
import { computed, ref } from "vue";
const volume = ref(40);
const marked = ref(50);
const range = ref<[number, number]>([20, 80]);
const marks = [0, 25, 50, 75, 100];
const zones = computed<readonly WlSliderZone[]>(() => [
  { start: 0, end: 25, label: t("examples.sliderLow"), tone: "info" },
  { start: 25, end: 75, label: t("examples.sliderNormal"), tone: "success" },
  { start: 75, end: 100, label: t("examples.sliderHigh"), tone: "warning" }
]);
const rangeMode = computed(() => props.preview?.range === true);
</script>

<template>
  <div class="wl-stack" data-space="md">
    <template v-if="rangeMode">
      <WlSlider
        v-model="range"
        :min="0"
        :max="100"
        :step="10"
        v-bind="preview"
        range
        :zones="zones"
        :aria-label="t('examples.sliderRange')"
      />
      <p class="wl-text-small">{{ t("examples.sliderRangeValue") }} {{ range.join(' – ') }}</p>
    </template>
    <template v-else>
      <WlSlider
        v-model="volume"
        :min="0"
        :max="100"
        :step="10"
        v-bind="preview"
        :range="false"
        :aria-label="t('examples.volume_0121')"
      />
      <p class="wl-text-small">{{ t("examples.volume_0122") }} {{ volume }}%</p>
    </template>
    <span class="wl-text-small">{{ t("examples.sliderZones") }}</span>
    <WlSlider
      v-bind="preview"
      v-model="marked"
      :zones="zones"
      :range="false"
      :marks="marks"
      :aria-label="t('examples.sliderMarked')"
    />
    <p class="wl-text-small">{{ t("examples.sliderMarkedValue") }} {{ marked }}</p>
    <template v-if="!rangeMode">
      <WlSlider
        v-bind="preview"
        v-model="range"
        range
        :marks="marks"
        :aria-label="t('examples.sliderRange')"
      />
      <p class="wl-text-small">{{ t("examples.sliderRangeValue") }} {{ range.join(' – ') }}</p>
    </template>
  </div>
</template>
