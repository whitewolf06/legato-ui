<script setup lang="ts">
import { WlDataTable, type WlDataTableColumn } from "legato-ui";
import { computed } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
interface Order { id: number; total: number }
const rows = [{ id: 102, total: 40 }, { id: 103, total: 15 }, { id: 104, total: 70 }];
const columns = computed<WlDataTableColumn<Order>[]>(() => [
  { key: "id", label: t("documentation.strings.virtualOrder") },
  { key: "total", label: t("documentation.strings.virtualTotal"), numeric: true }
]);
</script>

<template>
  <WlDataTable
    :columns="columns"
    :value="rows"
    row-key="id"
    :aria-label="t('documentation.strings.tableRecords')"
    v-bind="preview"
  />
</template>
