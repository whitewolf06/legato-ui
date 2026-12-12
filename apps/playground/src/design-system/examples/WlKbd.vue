<script setup lang="ts">
import { WlKbd } from "legato-ui";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();

</script>

<template>
  <div class="wl-inline" data-space="sm">
    {{ t("documentation.strings.keyboardHint") }}
    <WlKbd :keys="['Ctrl', 'K']" v-bind="preview" />
  </div>
</template>
