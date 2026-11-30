<script setup lang="ts">
import { WlNavigationMenu, type WlNavigationMenuItem } from "legato-ui";
import { useWlId } from "legato-ui/composables";
import { computed } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const workspace = `project-nav-${useWlId()}`;
const items = computed<readonly WlNavigationMenuItem[]>(() => [
  { key: "current", label: t("examples.release14.workspace"), href: `#${workspace}`, active: true },
  { key: "reference", label: t("examples.release14.referenceLinks"), children: [
    { key: "vue", label: "Vue", href: "https://vuejs.org/guide/", external: true },
    { key: "mdn", label: "MDN", href: "https://developer.mozilla.org/", external: true }
  ] }
]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlNavigationMenu :items="items" :label="t('examples.release14.projectNav')" v-bind="preview" />
    <p :id="workspace">{{ t('examples.release14.workspaceDestination') }}</p>
  </div>
</template>
