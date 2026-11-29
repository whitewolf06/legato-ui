<script setup lang="ts">
import { WlButton, WlCheckbox, type WlStepItem, WlStepper } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const current = ref(0);
const confirmed = ref(false);
const saved = ref(false);
const items = computed<readonly WlStepItem[]>(() => [
  { key: "access", label: t("examples.release14.workspaceAccess") },
  { key: "review", label: t("examples.release14.review") }
]);
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlStepper
      v-model:current="current"
      :items="items"
      :can-go-next="confirmed"
      orientation="vertical"
    >
      <template #default="{ index }">
        <WlCheckbox v-if="index === 0" v-model="confirmed">{{ t('examples.release14.confirmWorkspaceAccess') }}</WlCheckbox>
        <p v-else>{{ t('examples.release14.workspaceAccessReady') }}</p>
      </template>
      <template #actions="{ canGoBack, canGoNext, back, next }">
        <WlButton v-if="canGoBack" @click="back">{{ t('examples.release14.editAccess') }}</WlButton>
        <WlButton
          v-if="current === 0"
          variant="primary"
          :disabled="!canGoNext"
          @click="next"
        >
          {{ t('examples.release14.reviewAccess') }}
        </WlButton>
        <WlButton v-else variant="primary" @click="saved = true">{{ t('examples.save_0026') }}</WlButton>
      </template>
    </WlStepper>
    <output v-if="saved" :aria-label="t('examples.changes_saved_0005')">{{ t('examples.changes_saved_0005') }}</output>
  </div>
</template>
