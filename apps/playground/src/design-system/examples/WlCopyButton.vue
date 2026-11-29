<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlCopyButton } from "legato-ui";
</script>

<template>
  <div class="wl-inline" data-space="sm">
    <code>ORD-2026-000184</code>
    <WlCopyButton text="ORD-2026-000184" :aria-label="t('examples.release14.copyReference')" v-bind="preview" />
  </div>
</template>
