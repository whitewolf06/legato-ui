<script setup lang="ts">
import { computed, shallowRef } from "vue";
import type { WlPt } from "../pt-types";
import type { WlNavigationMenuItem, WlNavigationMenuLink } from "../workflow-types";
import { useActiveIndicator } from "../composables/useActiveIndicator";
import { useWlLocale, useWlPt } from "../config";
import WlIcon from "./WlIcon.vue";
import WlLink from "./WlLink.vue";

const props = withDefaults(defineProps<{
  /** Links and one level of disclosure groups. */
  items: readonly WlNavigationMenuItem[];
  /** Accessible name of the navigation landmark. */
  label?: string;
  /** Layout of the top-level links and groups. */
  orientation?: "horizontal" | "vertical";
  /** Animate the indicator when the active item changes. */
  animatedIndicator?: boolean;
  /** Attributes of the landmark, lists, items, links and disclosures. */
  pt?: WlPt<"navigationMenu">;
}>(), { orientation: "horizontal", animatedIndicator: false });

defineSlots<{
  /** Customize the content of a navigation link. */
  link?(props: { item: WlNavigationMenuLink }): unknown;
}>();

const locale = useWlLocale();
const section = useWlPt("navigationMenu", computed(() => props.pt));

const list = shallowRef<HTMLElement | null>(null);
const indicator = useActiveIndicator(
  list, () => props.animatedIndicator, '.wl-navigation-menu__link[aria-current="page"]',
  (link, root) => link.parentElement?.parentElement === root
);

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== "Escape" || !(event.target instanceof Element)) return;
  const details = event.target.closest<HTMLDetailsElement>(".wl-navigation-menu__disclosure[open]");
  if (!details) return;
  event.preventDefault();
  details.open = false;
  details.querySelector("summary")?.focus({ preventScroll: true });
}
</script>

<template>
  <!-- Escape is delegated from focused links and disclosure controls. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <nav
    v-bind="section('root')"
    class="wl-navigation-menu"
    data-wl="navigation-menu"
    :data-orientation="orientation"
    :aria-label="label ?? locale.mainNavigation"
    @keydown="onKeydown"
  >
    <!-- eslint-disable-next-line vuejs-accessibility/no-redundant-roles -->
    <ul
      ref="list"
      v-bind="section('list')"
      :data-wl-indicator="indicator?.state"
      :style="indicator?.style"
      class="wl-navigation-menu__list"
      role="list"
    >
      <li
        v-for="item in items"
        :key="item.key"
        v-bind="section('item')"
        class="wl-navigation-menu__item"
      >
        <details v-if="'children' in item" v-bind="section('disclosure')" class="wl-navigation-menu__disclosure">
          <summary class="wl-navigation-menu__summary">
            {{ item.label }} <WlIcon name="chevron-down" :size="14" />
          </summary>
          <!-- eslint-disable-next-line vuejs-accessibility/no-redundant-roles -->
          <ul v-bind="section('group')" class="wl-navigation-menu__group" role="list">
            <li
              v-for="child in item.children"
              :key="child.key"
              v-bind="section('item')"
              class="wl-navigation-menu__item"
            >
              <WlLink
                v-bind="section('link')"
                class="wl-navigation-menu__link"
                :href="child.href"
                :to="child.to"
                :active="child.active"
                :disabled="child.disabled"
                :external="child.external"
              ><slot name="link" :item="child">{{ child.label }}</slot></WlLink>
            </li>
          </ul>
        </details>
        <WlLink
          v-else
          v-bind="section('link')"
          class="wl-navigation-menu__link"
          :href="item.href"
          :to="item.to"
          :active="item.active"
          :disabled="item.disabled"
          :external="item.external"
        ><slot name="link" :item="item">{{ item.label }}</slot></WlLink>
      </li>
    </ul>
  </nav>
</template>
