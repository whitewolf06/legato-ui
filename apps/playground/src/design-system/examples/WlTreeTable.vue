<script setup lang="ts">
import { WlTreeTable, type WlTreeTableColumn } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
interface FileRow { id: number; name: string; size: number; files?: FileRow[] }
const columns = computed<WlTreeTableColumn<FileRow>[]>(() => [
  { key: "name", label: t("documentation.strings.fileName") },
  { key: "size", label: t("documentation.strings.bytesLabel"), numeric: true, width: 126 }
]);
const rows = computed<FileRow[]>(() => [{
  id: 1, name: t("documentation.strings.files"), size: 1200,
  files: Array.from({ length: 100 }, (_, i) => ({ id: i + 2, name: "page-" + (i + 1) + ".svg", size: 12 }))
}]);
const expanded = ref<readonly PropertyKey[]>([1]);
const selected = ref<readonly PropertyKey[]>([2]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlTreeTable
      v-model:selection="selected"
      v-model:expanded-keys="expanded"
      :columns="columns"
      :value="rows"
      row-key="id"
      children="files"
      selection-mode="multiple"
      virtual
      :height="240"
      :aria-label="t('documentation.strings.files')"
      v-bind="preview"
    >
      <template #cell-size="{ value }">{{ value.toLocaleString() }}</template>
    </WlTreeTable>
    <output :aria-label="t('documentation.strings.selectedKeys')">
      {{ t("documentation.strings.selectedKeys") }} · {{ selected.join(", ") }}
    </output>
  </div>
</template>
