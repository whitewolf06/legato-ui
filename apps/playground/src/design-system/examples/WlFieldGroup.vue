<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
const { t } = usePlaygroundI18n();
import { WlButton, WlField, WlFieldGroup, WlInput } from "legato-ui";
import { ref } from "vue";
const query = ref("");
const submitted = ref("");
</script>

<template>
  <form class="wl-stack" data-space="sm" @submit.prevent="submitted = query.trim()">
    <WlField v-slot="{ id, labelId }" :label="t('examples.release14.address')">
      <WlFieldGroup>
        <template #prefix>https://</template>
        <WlInput :id="id" v-model="query" :aria-labelledby="labelId" />
        <WlButton type="submit">{{ t("examples.release14.saveAddress") }}</WlButton>
      </WlFieldGroup>
    </WlField>
    <output v-if="submitted" :aria-label="t('examples.saved_0025')">https://{{ submitted }}</output>
  </form>
</template>
