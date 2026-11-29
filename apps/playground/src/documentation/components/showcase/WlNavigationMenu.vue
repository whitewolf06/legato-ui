<script setup lang="ts">
import { WlIcon, WlNavigationMenu, type WlNavigationMenuItem } from "legato-ui";
import { useWlId } from "legato-ui/composables";
import { computed } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const workspace = `nav-workspace-${useWlId()}`;
const items = computed<readonly WlNavigationMenuItem[]>(() => [
  { key: "workspace", label: t("examples.release14.workspace"), href: `#${workspace}`, active: true },
  { key: "docs", label: t("examples.release14.referenceLinks"), children: [
    { key: "vue", label: "Vue", href: "https://vuejs.org/guide/", external: true },
    { key: "archive", label: t("examples.release14.archive"), disabled: true }
  ] }
]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlNavigationMenu :items="items" :label="t('examples.release14.projectNav')" orientation="vertical">
      <template #link="{ item }">
        <span class="wl-inline" data-space="xs">
          <WlIcon v-if="item.external" name="external-link" :size="14" />
          {{ item.label }}
        </span>
      </template>
    </WlNavigationMenu>
    <p :id="workspace">{{ t('examples.release14.workspaceDestination') }}</p>
  </div>
</template>
