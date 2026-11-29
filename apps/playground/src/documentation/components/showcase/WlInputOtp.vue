<script setup lang="ts">
import { WlField, WlInputOtp } from "legato-ui";
import { ref } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const code = ref("");
const completed = ref("");
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlField
      v-slot="{ id, ariaDescribedby }"
      :label="t('examples.release14.otp')"
      :hint="t('examples.release14.otpHint')"
    >
      <WlInputOtp
        :id="id"
        v-model="code"
        :length="4"
        :aria-describedby="ariaDescribedby"
        @complete="completed = $event"
      />
    </WlField>
    <output v-if="completed" class="wl-text-small" :aria-label="t('examples.release14.completedCode')">
      {{ t("examples.release14.completedCode") }} <code>{{ completed }}</code>
    </output>
  </div>
</template>
