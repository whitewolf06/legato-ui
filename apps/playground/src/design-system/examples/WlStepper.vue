<script setup lang="ts">
import { WlField, WlInput, type WlStepItem, WlStepper } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

const props = defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const current = ref(0);
const name = ref("");
const canAdvance = computed(() => Boolean(name.value.trim()) && props.preview?.canGoNext !== false);
const forwardedPreview = computed(() => {
  const attributes = { ...props.preview };
  delete attributes.canGoNext;
  return attributes;
});
const items = computed<readonly WlStepItem[]>(() => [
  { key: "workspace", label: t("examples.release14.workspace") },
  { key: "review", label: t("examples.release14.review"), disabled: current.value === 0 && !canAdvance.value }
]);
</script>

<template>
  <WlStepper
    v-model:current="current"
    :items="items"
    :can-go-next="canAdvance"
    clickable
    v-bind="forwardedPreview"
  >
    <template #default="{ index }">
      <WlField
        v-if="index === 0"
        v-slot="{ id, ariaDescribedby }"
        :label="t('examples.release14.workspaceName')"
        :hint="t('examples.release14.stepperNameHint')"
        required
      >
        <WlInput
          :id="id"
          v-model="name"
          :aria-describedby="ariaDescribedby"
          required
        />
      </WlField>
      <p v-else class="wl-text-body">{{ name }}</p>
    </template>
  </WlStepper>
</template>
