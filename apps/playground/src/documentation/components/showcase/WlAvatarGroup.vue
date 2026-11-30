<script setup lang="ts">
import { WlAvatarGroup, type WlAvatarGroupItem, WlIcon } from "legato-ui";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const reviewers = [
  { key: "anna", name: "Anna Petrova", presence: "online" },
  { key: "li", name: "Li Wen", presence: "busy" },
  { key: "dara", name: "Dara Martin" },
  { key: "ken", name: "Ken Silva" }
] satisfies readonly WlAvatarGroupItem[];
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <p class="wl-text-label">{{ t("examples.release14.reviewers") }}</p>
    <WlAvatarGroup
      :items="reviewers"
      :max="2"
      :size="48"
      :label="t('examples.release14.reviewers')"
    >
      <template #overflow="{ count, items }">
        <span class="wl-inline" data-space="xs" :title="items.map((item) => item.name).join(', ')">
          <WlIcon name="user" :size="16" />{{ count }}
        </span>
      </template>
    </WlAvatarGroup>
  </div>
</template>
