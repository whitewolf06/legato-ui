<script setup lang="ts">
import { WlSplitter } from "legato-ui";
import { ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const ratio = ref(35);
</script>

<template>
  <WlSplitter
    v-model="ratio"
    :label="t('documentation.strings.resizeFiles')"
    style="height: 13rem"
    v-bind="preview"
  >
    <template #first="{ size }">{{ t("documentation.strings.files") }} · {{ size }}%</template>
    <template #second>{{ t("documentation.strings.designFile") }}</template>
  </WlSplitter>
</template>
