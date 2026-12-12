<script setup lang="ts">
import { WlDataTable, type WlDataTableColumn, type WlDataTableSort, type WlDataTableSortFn } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
interface Order { id: number; total: number }
const rows = [{ id: 102, total: 40 }, { id: 103, total: 15 }, { id: 104, total: 70 }];
const columns = computed<WlDataTableColumn<Order>[]>(() => [
  { key: "id", sortable: true, label: t("documentation.strings.virtualOrder") },
  { key: "total", sortable: true, label: t("documentation.strings.virtualTotal"), numeric: true }
]);
const selection = ref<PropertyKey[]>([102]);
const sort = ref<WlDataTableSort>(null);
const sortRows: WlDataTableSortFn<Order> = (records, order) => {
  const fields = "key" in order ? [order] : order;
  return [...records].sort((a, b) => {
    for (const { key, direction } of fields) {
      const diff = key === "id" ? a.id - b.id : a.total - b.total;
      if (diff) return direction === "asc" ? diff : -diff;
    }
    return 0;
  });
};
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlDataTable
      v-model:selection="selection"
      v-model:sort="sort"
      :columns="columns"
      :value="rows"
      :sort-fn="sortRows"
      row-key="id"
      selection-mode="multiple"
      :aria-label="t('documentation.strings.tableSelection')"
      v-bind="preview"
    />
    <output :aria-label="t('documentation.strings.selectedKeys')">{{ selection.join(", ") }}</output>
  </div>
</template>
