<script setup lang="ts">
import { WlCopyButton, WlField, WlInput } from "legato-ui";
import { ref } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const note = ref("REQ-0842");
const result = ref<{ ok: boolean; text: string }>();
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlField v-slot="{ id }" :label="t('examples.release14.requestReference')">
      <WlInput :id="id" v-model="note" />
    </WlField>
    <div>
      <WlCopyButton
        :text="note"
        :disabled="!note.trim()"
        @copied="result = { ok: true, text: $event }"
        @error="result = { ok: false, text: $event }"
      >
        <template #default="{ copied }">
          {{ copied ? t("examples.release14.copied") : t("examples.release14.copy") }}
        </template>
      </WlCopyButton>
    </div>
    <p v-if="result" class="wl-text-small">
      {{ result.ok ? t("examples.release14.lastCopied") : t("examples.release14.copyManual") }}
      <code>{{ result.text }}</code>
    </p>
  </div>
</template>
