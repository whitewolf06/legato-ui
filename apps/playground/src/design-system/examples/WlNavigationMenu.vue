<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlNavigationMenu, type WlNavigationMenuItem } from "legato-ui";
import { computed } from "vue";
const items = computed<readonly WlNavigationMenuItem[]>(() => [
  { key: "current", label: t("examples.release14.workspace"), href: "#workspace", active: true },
  { key: "reference", label: t("examples.release14.referenceLinks"), children: [
    { key: "vue", label: "Vue", href: "https://vuejs.org/guide/", external: true },
    { key: "mdn", label: "MDN", href: "https://developer.mozilla.org/", external: true }
  ] }
]);
</script>

<template>
  <WlNavigationMenu :items="items" :label="t('examples.release14.projectNav')" v-bind="preview" />
</template>
