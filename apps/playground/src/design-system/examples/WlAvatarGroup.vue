<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlAvatarGroup, type WlAvatarGroupItem } from "legato-ui";
const items = [
  { key: "anna", name: "Anna Petrova", presence: "online" },
  { key: "li", name: "Li Wen", presence: "busy" },
  { key: "dara", name: "Dara Martin" },
  { key: "ken", name: "Ken Silva" }
] satisfies readonly WlAvatarGroupItem[];
</script>

<template>
  <WlAvatarGroup
    :items="items"
    :max="2"
    :label="t('examples.release14.team')"
    v-bind="preview"
  />
</template>
