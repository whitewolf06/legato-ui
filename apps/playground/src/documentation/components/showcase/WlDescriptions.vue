<script setup lang="ts">
import { WlCopyButton, WlDescriptions, WlPill } from "legato-ui";
import { computed } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const details = computed(() => [
  { key: "reference", label: t("examples.release14.reference"), value: "ORD-2026-000184" },
  { key: "delivery", label: t("examples.release14.delivery"), value: t("examples.release14.deliveryAddress") },
  { key: "state", label: t("examples.release14.state"), value: t("examples.release14.confirmed") }
]);
</script>

<template>
  <WlDescriptions :items="details" :columns="2">
    <template #value="{ item }">
      <div v-if="item.key === 'reference'" class="wl-inline" data-space="xs">
        <code>{{ item.value }}</code>
        <WlCopyButton
          :text="String(item.value)"
          :aria-label="t('examples.release14.copyReference')"
          size="xs"
          variant="ghost"
          icon-only
        />
      </div>
      <WlPill v-else-if="item.key === 'state'" tone="success" :label="String(item.value)" />
      <template v-else>{{ item.value }}</template>
    </template>
  </WlDescriptions>
</template>
