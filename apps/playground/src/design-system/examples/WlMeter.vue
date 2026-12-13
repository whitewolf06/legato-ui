<script setup lang="ts">
import { WlCheckbox, WlMeter, type WlMeterThreshold, WlSlider } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const amount = ref(68);
const missing = ref(false);
const stale = ref(false);
const bands = computed<WlMeterThreshold[]>(() => [
  { from: 75, label: t("examples.meterWarning"), tone: "warning" },
  { from: 90, label: t("examples.meterDanger"), tone: "danger" }
]);
</script>

<template>
  <div class="wl-stack" data-space="lg">
    <WlMeter
      :value="missing ? null : amount"
      :label="t('examples.meterStorage')"
      unit="%"
      :thresholds="bands"
      :empty-text="t('examples.meterUnavailable')"
      :status="stale && !missing ? t('examples.meterStale') : undefined"
      v-bind="preview"
    />
    <WlSlider v-model="amount" :disabled="missing" :aria-label="t('examples.meterStorage')" />
    <WlCheckbox v-model="missing">{{ t("examples.meterMissing") }}</WlCheckbox>
    <WlCheckbox v-model="stale" :disabled="missing">{{ t("examples.meterOld") }}</WlCheckbox>
  </div>
</template>
