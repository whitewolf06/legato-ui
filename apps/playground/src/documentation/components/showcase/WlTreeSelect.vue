<script setup lang="ts">
import { WlButton, WlField, type WlTreeKey, type WlTreeNode, WlTreeSelect } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const selected = ref<WlTreeKey | null>(null);
const submitted = ref<string | null>(null);
const folders = computed<readonly WlTreeNode[]>(() => [
  { key: "materials", label: t("examples.release14.materials"), children: [
    { key: "design", label: t("examples.release14.design") },
    { key: "brief", label: t("examples.release14.brief") }
  ] }
]);

function submit(event: Event): void {
  if (event.currentTarget instanceof HTMLFormElement) {
    submitted.value = String(new FormData(event.currentTarget).get("folder") ?? "");
  }
}
</script>

<template>
  <form class="wl-stack" data-space="sm" @submit.prevent="submit">
    <WlField v-slot="{ id, labelId }" :label="t('examples.release14.destination')">
      <WlTreeSelect
        :id="id"
        v-model="selected"
        :nodes="folders"
        :placeholder="t('examples.release14.chooseFolder')"
        :aria-labelledby="labelId"
        name="folder"
        clearable
      />
    </WlField>
    <div><WlButton type="submit">{{ t('examples.release14.saveFolder') }}</WlButton></div>
    <output v-if="submitted !== null" :aria-label="t('examples.release14.submittedFolder')">
      {{ submitted || t('examples.release14.noFolderSelected') }}
    </output>
  </form>
</template>
