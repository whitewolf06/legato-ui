<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlButton, WlMultiSelect } from "legato-ui";
import { computed, ref } from "vue";
const value = ref(["design", "code"]);
const submitted = ref<string[]>();
function readForm(event: Event) {
  submitted.value = new FormData(event.currentTarget as HTMLFormElement).getAll("areas").map(String);
}
const options = computed(() => [{
  label: t("examples.areas_0082"),
  items: [
    { label: t("examples.design_0079"), value: "design", disabled: false },
    { label: t("examples.development_0080"), value: "code", disabled: false },
    { label: t("examples.research_0081"), value: "research", disabled: true }
  ]
}]);
</script>

<template>
  <form class="wl-stack" data-space="md" @submit.prevent="readForm">
    <WlMultiSelect
      v-model="value"
      name="areas"
      form-value-mode="values"
      :options="options"
      option-group-label="label"
      option-group-children="items"
      option-label="label"
      option-value="value"
      option-disabled="disabled"
      show-select-all
      filter
      display="chip"
      :aria-label="t('examples.areas_0082')"
      v-bind="preview"
    />
    <WlButton type="submit" size="sm">{{ t("documentation.strings.readSelection") }}</WlButton>
    <output v-if="submitted" :aria-label="t('examples.areas_0082')">FormData.getAll("areas") = {{ JSON.stringify(submitted) }}</output>
  </form>
</template>
