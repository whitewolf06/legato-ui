<script setup lang="ts">
import type { WlDataTableColumn, WlDataTableSort, WlDataTableSortFn } from "legato-ui";
import { WlButton, WlCheckbox, WlDataTable } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

const props = defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
interface Order { id: number; total: number; address: string }
const rows = Array.from({ length: 10000 }, (_, index): Order => ({
  id: index + 1,
  total: 50 + ((index * 137) % 1250),
  address: `${index + 8} Maple Avenue`
}));
const displayedRows = computed(() => props.preview?.virtual === false ? rows.slice(0, 24) : rows);
const columns = computed<readonly WlDataTableColumn<Order>[]>(() => [
  { key: "id", label: t("documentation.strings.virtualOrder"), width: 132, sortable: true, pinned: "start" },
  { key: "address", label: t("documentation.strings.virtualAddress"), width: 210, sortable: true },
  { key: "total", label: t("documentation.strings.virtualTotal"), width: 130, sortable: true, numeric: true }
]);
const sort = ref<WlDataTableSort>(null);
const selection = ref<PropertyKey[]>([]);
const expanded = ref<PropertyKey[]>([]);
const widths = ref<Record<string, number>>({});
const showAddress = ref(true);
const hiddenColumns = computed(() => showAddress.value ? [] : ["address"]);
const table = ref<{ scrollToRow(index: number): void }>();
const sortRows: WlDataTableSortFn<Order> = (data, order) => {
  const entries = "key" in order ? [order] : order;
  return [...data].sort((left, right) => {
    for (const { key, direction } of entries) {
      const match = key === "id"
        ? left.id - right.id
        : key === "total"
          ? left.total - right.total
          : left.address.localeCompare(right.address);
      if (match !== 0) return direction === "asc" ? match : -match;
    }
    return 0;
  });
};
</script>

<template>
  <WlDataTable
    ref="table"
    v-model:sort="sort"
    v-model:expanded="expanded"
    v-model:selection="selection"
    v-model:column-widths="widths"
    :hidden-columns="hiddenColumns"
    :value="displayedRows"
    :columns="columns"
    :sort-fn="sortRows"
    :aria-label="t('documentation.strings.virtualDataDescription')"
    :height="320"
    row-key="id"
    selection-mode="multiple"
    virtual
    sticky-header
    multi-sort
    resizable-columns
    striped
    v-bind="preview"
  >
    <template #toolbar>
      <div class="wl-inline" data-space="md">
        <WlCheckbox v-model="showAddress">{{ t('documentation.strings.virtualShowAddress') }}</WlCheckbox>
        <WlButton size="sm" @click="table?.scrollToRow(displayedRows.length - 1)">{{ t('documentation.strings.virtualLast') }}</WlButton>
      </div>
    </template>
    <template #selection-bar="{ selectedKeys, clear }">
      <div class="wl-inline" data-space="md">
        <span>{{ t('examples.selected_0022') }} {{ selectedKeys.length }}</span>
        <WlButton size="sm" @click="clear">{{ t('documentation.strings.virtualClear') }}</WlButton>
      </div>
    </template>
    <template #expansion="{ row }">
      <p>{{ t('documentation.strings.virtualAddress') }} · {{ row.address }}</p>
      <p>{{ t('documentation.strings.virtualTotal') }} · {{ row.total }}</p>
    </template>
  </WlDataTable>
</template>
