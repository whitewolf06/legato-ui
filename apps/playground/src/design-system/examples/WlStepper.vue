<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlField, WlInput, type WlStepItem, WlStepper } from "legato-ui";
import { computed, ref } from "vue";
const current = ref(0);
const name = ref("");
const items = computed<readonly WlStepItem[]>(() => [
  { key: "workspace", label: t("examples.release14.workspace") },
  { key: "review", label: t("examples.release14.review") }
]);
</script>

<template>
  <WlStepper
    v-model:current="current"
    :items="items"
    :can-go-next="Boolean(name.trim())"
    v-bind="preview"
  >
    <template #default="{ index }">
      <WlField v-if="index === 0" v-slot="{ id }" :label="t('examples.release14.workspaceName')">
        <WlInput :id="id" v-model="name" />
      </WlField>
      <p v-else class="wl-text-body">{{ name }}</p>
    </template>
  </WlStepper>
</template>
