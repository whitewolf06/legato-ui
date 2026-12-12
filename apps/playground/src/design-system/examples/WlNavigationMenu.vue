<script setup lang="ts">
import { WlNavigationMenu, type WlNavigationMenuItem } from "legato-ui";
import { useWlId } from "legato-ui/composables";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const workspace = `project-nav-${useWlId()}`;
const active = ref("current");
function readSection(): void {
  active.value = location.hash === `#${workspace}-history` ? "history" : "current";
}
onMounted(() => {
  readSection();
  window.addEventListener("hashchange", readSection);
});
onBeforeUnmount(() => window.removeEventListener("hashchange", readSection));
const items = computed<readonly WlNavigationMenuItem[]>(() => [
  { key: "current", label: t("examples.release14.workspace"), href: `#${workspace}`, active: active.value === "current" },
  { key: "history", label: t("examples.history_0133"), href: `#${workspace}-history`, active: active.value === "history" },
  { key: "reference", label: t("examples.release14.referenceLinks"), children: [
    { key: "vue", label: "Vue", href: "https://vuejs.org/guide/", external: true },
    { key: "mdn", label: "MDN", href: "https://developer.mozilla.org/", external: true }
  ] }
]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlNavigationMenu
      :items="items"
      animated-indicator
      :label="t('examples.release14.projectNav')"
      v-bind="preview"
    />
    <p v-show="active === 'current'" :id="workspace">{{ t('examples.release14.workspaceDestination') }}</p>
    <p v-show="active === 'history'" :id="`${workspace}-history`">{{ t('examples.material_updated_october_1_0135') }}</p>
  </div>
</template>
