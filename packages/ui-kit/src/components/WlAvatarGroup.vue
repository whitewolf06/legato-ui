<script setup lang="ts">
import { computed } from "vue";
import type { WlAvatarGroupItem } from "../display-types";
import type { WlPt } from "../pt-types";
import type { WlAvatarSize } from "../types";
import { useWlLocale, useWlPt } from "../config";
import WlAvatar from "./WlAvatar.vue";

const props = withDefaults(defineProps<{
  /** People in display order. */
  items: readonly WlAvatarGroupItem[];
  /** Number of avatars shown before the remaining count. */
  max?: number;
  /** Avatar size in pixels. */
  size?: WlAvatarSize;
  /** Accessible name of the group. */
  label?: string;
  /** Attributes for the list, individual items and overflow item. */
  pt?: WlPt<"avatarGroup">;
}>(), { size: 32 });

defineSlots<{
  /** Replace the overflow counter's visible content. */
  overflow?(props: { count: number; items: readonly WlAvatarGroupItem[] }): unknown;
}>();

const locale = useWlLocale();
const section = useWlPt("avatarGroup", computed(() => props.pt));
const limit = computed(() => Number.isFinite(props.max) ? Math.max(0, Math.trunc(props.max!)) : props.items.length);
const visible = computed(() => props.items.slice(0, limit.value));
const remaining = computed(() => props.items.slice(limit.value));
</script>

<template>
  <!-- Preserve list semantics in Safari when markers are hidden. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-redundant-roles -->
  <ul
    v-bind="section('root')"
    class="wl-avatar-group"
    data-wl="avatar-group"
    role="list"
    :aria-label="label ?? locale.avatarGroup"
    :data-size="size"
  >
    <li
      v-for="item in visible"
      :key="item.key"
      v-bind="section('item')"
      class="wl-avatar-group__item"
    >
      <WlAvatar
        :name="item.name"
        :label="item.label"
        :image="item.image"
        :presence="item.presence"
        :size="size"
      />
    </li>
    <li v-if="remaining.length" v-bind="section('overflow')" class="wl-avatar-group__item">
      <span class="wl-avatar-group__count" aria-hidden="true" :style="{ '--wl-avatar-group-size': size + 'px' }">
        <slot name="overflow" :count="remaining.length" :items="remaining">+{{ remaining.length }}</slot>
      </span>
      <span class="wl-visually-hidden">{{ locale.avatarGroupMore }} {{ remaining.map(item => item.name).join(", ") }}</span>
    </li>
  </ul>
</template>
