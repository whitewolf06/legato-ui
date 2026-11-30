<script setup lang="ts">
import { computed } from "vue";
import type { WlPt } from "../pt-types";
import { useWlPt } from "../config";

const props = defineProps<{
  /** Attributes of the group, prefix and suffix. */
  pt?: WlPt<"fieldGroup">;
}>();

defineSlots<{
  /** Native and Legato controls adjacent to one another. */
  default?(): unknown;
  /** Text or icon supplemental to the field, such as a URL scheme. */
  prefix?(): unknown;
  /** Text or icon supplemental to the field, such as a unit of measure. */
  suffix?(): unknown;
}>();

const section = useWlPt("fieldGroup", computed(() => props.pt));
</script>

<template>
  <div
    v-bind="section('root')"
    class="wl-field-group"
    data-wl="field-group"
    role="group"
  >
    <span v-if="$slots.prefix" v-bind="section('prefix')" class="wl-field-group__addon"><slot name="prefix"></slot></span>
    <slot></slot>
    <span v-if="$slots.suffix" v-bind="section('suffix')" class="wl-field-group__addon"><slot name="suffix"></slot></span>
  </div>
</template>
