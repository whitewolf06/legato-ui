<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlButton, WlField, WlInputOtp } from "legato-ui";
import { ref } from "vue";
const code = ref("");
const submitted = ref("");
function submit(event: Event): void {
  if (event.currentTarget instanceof HTMLFormElement) {
    submitted.value = String(new FormData(event.currentTarget).get("code") ?? "");
  }
}
</script>

<template>
  <form class="wl-stack" data-space="md" @submit.prevent="submit">
    <WlField v-slot="{ id, labelId }" :label="t('examples.release14.otp')">
      <WlInputOtp
        :id="id"
        v-model="code"
        name="code"
        :length="6"
        :aria-labelledby="labelId"
        v-bind="preview"
      />
    </WlField>
    <div><WlButton type="submit">{{ t("examples.release14.submitCode") }}</WlButton></div>
    <output v-if="submitted" :aria-label="t('examples.release14.otp')">{{ submitted }}</output>
  </form>
</template>
