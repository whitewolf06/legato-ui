<script setup lang="ts">
import { WlList } from "legato-ui";
import { computed } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const steps = computed(() => [
  { id: 1, title: t("examples.design_0079") },
  { id: 2, title: t("examples.development_0080") }
]);
</script>

<template>
  <WlList
    :items="steps"
    item-key="id"
    ordered
    divided
    v-bind="preview"
  >
    <template #default="{ item }">{{ item.title }}</template>
  </WlList>
</template>
