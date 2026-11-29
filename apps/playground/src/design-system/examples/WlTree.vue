<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlTree, type WlTreeKey, type WlTreeNode } from "legato-ui";
import { computed, ref } from "vue";
const selected = ref<WlTreeKey | null>(null);
const expanded = ref<readonly WlTreeKey[]>(["materials"]);
const nodes = computed<readonly WlTreeNode[]>(() => [
  { key: "materials", label: t("examples.release14.materials"), children: [
    { key: "design", label: t("examples.release14.design") },
    { key: "brief", label: t("examples.release14.brief") }
  ] },
  { key: "archive", label: t("examples.release14.archive"), disabled: true }
]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlTree
      v-model="selected"
      v-model:expanded-keys="expanded"
      :nodes="nodes"
      :label="t('examples.release14.folders')"
      v-bind="preview"
    />
    <output v-if="selected !== null" :aria-label="t('examples.selected_0022')"><code>{{ selected }}</code></output>
  </div>
</template>
