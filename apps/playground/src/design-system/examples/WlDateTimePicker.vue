<script setup lang="ts">
import { WlButton, WlDateTimePicker } from "legato-ui";
import { ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const meeting = ref<string | null>("2026-08-12T10:30:00");
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlDateTimePicker
      v-model="meeting"
      name="meeting"
      :step="15"
      :panel-options="{ minWidth: 280, maxWidth: 360, align: 'center' }"
      :aria-label="t('documentation.strings.newDate')"
      min="2026-08-11T09:00"
      max="2026-08-14T17:00"
      :disabled-dates="['2026-08-13']"
      v-bind="preview"
    />
    <output :aria-label="t('documentation.strings.newDate')">{{ meeting }}</output>
    <WlButton size="sm" @click="meeting = null">{{ t("documentation.strings.clearDate") }}</WlButton>
  </div>
</template>
