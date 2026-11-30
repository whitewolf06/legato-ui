<script setup lang="ts">
import { WlButton, WlTree, type WlTreeKey, type WlTreeNode } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const selected = ref<WlTreeKey | null>(null);
const expanded = ref<readonly WlTreeKey[]>(["materials"]);
const nodes = computed<readonly WlTreeNode[]>(() => [
  { key: "materials", label: t("examples.release14.materials"), children: [
    { key: "design", label: t("examples.release14.design"), children: [
      { key: "guide", label: t("examples.team_guide_0016") }
    ] },
    { key: "brief", label: t("examples.release14.brief") }
  ] },
  { key: "archive", label: t("examples.release14.archive"), disabled: true }
]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <div class="wl-inline" data-space="sm">
      <WlButton size="sm" @click="expanded = ['materials', 'design']">{{ t('examples.release14.expandFolders') }}</WlButton>
      <WlButton size="sm" @click="expanded = []">{{ t('examples.release14.collapseFolders') }}</WlButton>
    </div>
    <WlTree
      v-model="selected"
      v-model:expanded-keys="expanded"
      :nodes="nodes"
      :label="t('examples.release14.folders')"
    >
      <template #node="{ node }">
        <span>{{ node.label }}</span>
        <span v-if="node.disabled" class="wl-text-small wl-text-muted"> · {{ t('examples.release14.unavailableFolder') }}</span>
      </template>
    </WlTree>
    <output v-if="selected !== null" :aria-label="t('examples.selected_0022')"><code>{{ selected }}</code></output>
  </div>
</template>
