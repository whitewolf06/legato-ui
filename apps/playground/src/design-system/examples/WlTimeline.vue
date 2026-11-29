<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlEmpty, WlIcon, WlTimeline } from "legato-ui";
import { computed } from "vue";
const items = computed(() => [
  { key: "received", title: t("examples.release14.received"), datetime: "2026-11-28", dateLabel: t("examples.release14.firstDate") },
  { key: "approved", title: t("examples.release14.approved"), datetime: "2026-11-29", dateLabel: t("examples.release14.secondDate"), description: t("examples.release14.approvedDetail") }
]);
</script>

<template>
  <WlTimeline :items="items" v-bind="preview">
    <template #marker="{ item }">
      <WlIcon :name="item.key === 'approved' ? 'check' : 'file'" :size="16" />
    </template>
    <template #empty>
      <WlEmpty :title="t('examples.release14.noEvents')" />
    </template>
  </WlTimeline>
</template>
