<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlField, type WlTreeKey, type WlTreeNode, WlTreeSelect } from "legato-ui";
import { computed, ref } from "vue";
const target = ref<WlTreeKey | null>("design");
const folders = computed<readonly WlTreeNode[]>(() => [
  { key: "materials", label: t("examples.release14.materials"), children: [
    { key: "design", label: t("examples.release14.design") },
    { key: "brief", label: t("examples.release14.brief") }
  ] },
  { key: "archive", label: t("examples.release14.archive"), disabled: true }
]);
</script>

<template>
  <WlField v-slot="{ id, labelId }" :label="t('examples.release14.destination')">
    <WlTreeSelect
      :id="id"
      v-model="target"
      :nodes="folders"
      name="folder"
      :placeholder="t('examples.release14.chooseFolder')"
      :aria-labelledby="labelId"
      clearable
      v-bind="preview"
    />
  </WlField>
</template>
