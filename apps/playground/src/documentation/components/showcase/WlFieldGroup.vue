<script setup lang="ts">
import { WlButton, WlField, WlFieldGroup, WlIcon, WlInput } from "legato-ui";
import { computed, ref } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const hours = ref("4");
const filter = ref("North");
const customers = ["Studio North", "Paper Plane", "Monday Works"];
const matches = computed(() => customers.filter((name) =>
  name.toLowerCase().includes(filter.value.trim().toLowerCase())));
</script>

<template>
  <div class="wl-stack" data-space="lg">
    <WlField
      v-slot="{ id, ariaDescribedby }"
      :label="t('examples.release14.timeLimit')"
      :hint="t('examples.release14.timeLimitHint')"
    >
      <WlFieldGroup>
        <WlInput
          :id="id"
          v-model="hours"
          type="number"
          min="1"
          :aria-describedby="ariaDescribedby"
        />
        <template #suffix>{{ t("examples.release14.hoursUnit") }}</template>
      </WlFieldGroup>
    </WlField>
    <WlField v-slot="{ id }" :label="t('examples.release14.customerFilter')">
      <WlFieldGroup>
        <template #prefix><WlIcon name="search" /></template>
        <WlInput :id="id" v-model="filter" />
        <WlButton variant="secondary" @click="filter = ''">
          {{ t("examples.release14.clearFilter") }}
        </WlButton>
      </WlFieldGroup>
    </WlField>
    <p class="wl-text-small wl-text-muted" role="status">
      {{ matches.join(", ") || t("examples.release14.noMatchingCustomers") }}
    </p>
  </div>
</template>
