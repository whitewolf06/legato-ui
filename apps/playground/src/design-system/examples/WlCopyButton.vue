<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
const props = defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlCopyButton } from "legato-ui";
import { ref } from "vue";
const reference = ref("ORD-2026-000184");
</script>

<template>
  <div class="wl-inline" data-space="sm">
    <code>{{ props.preview?.text ?? reference }}</code>
    <WlCopyButton
      :text="reference"
      :label="t('examples.release14.copy')"
      :aria-label="t('examples.release14.copyReference')"
      v-bind="preview"
    />
  </div>
</template>
