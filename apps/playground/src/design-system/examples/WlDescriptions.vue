<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlDescriptions, WlEmpty, WlPill } from "legato-ui";
import { computed } from "vue";
const items = computed(() => [
  { key: "customer", label: t("examples.release14.customer"), value: "Studio North" },
  { key: "reference", label: t("examples.release14.reference"), value: "ORD-2026-000184" },
  { key: "state", label: t("examples.release14.state"), value: t("examples.release14.confirmed") }
]);
</script>

<template>
  <WlDescriptions :items="items" v-bind="preview">
    <template #value="{ item }">
      <WlPill v-if="item.key === 'state'" tone="success" :label="String(item.value)" />
      <template v-else>{{ item.value }}</template>
    </template>
    <template #empty>
      <WlEmpty :title="t('examples.release14.noOrderDetails')" />
    </template>
  </WlDescriptions>
</template>
