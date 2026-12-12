# Animated active indicators

Set `animatedIndicator` to move the underline in `WlTabs` or the background in
`WlSegmented` and `WlNavigationMenu`. The default is `false`. A component
continues to use its normal selection model, keyboard shortcuts and focus ring.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { WlSegmented, WlTabs, WlNavigationMenu } from "legato-ui";

const section = ref("overview");
const items = [
  { key: "overview", label: "Overview" },
  { key: "history", label: "History" }
];
const options = items.map(({ key, label }) => ({ value: key, label }));
</script>

<template>
  <WlSegmented v-model="section" :options="options" animated-indicator aria-label="Section" />
  <WlTabs v-model="section" :items="items" animated-indicator>
    <template #panel="{ item }">{{ item.label }}</template>
  </WlTabs>
  <WlNavigationMenu
    :items="items.map(item => ({ ...item, href: '#' + item.key, active: item.key === section }))"
    animated-indicator
  />
</template>
```

For navigation, the application or router determines the current page.
Only a single enabled top-level link with `aria-current="page"` gets a moving
background. Nested links, ambiguous current routes and disabled items retain
their static styles. Keyboard focus alone never moves the indicator.

The server renders the static selection. After hydration the first measurement
places the indicator without animation. It moves only when the selected element
changes. Resizing, font loading, direction changes and content updates realign
it immediately. The indicator lives in the same scrollable content as its item.

Setting `WlConfig.motion` to `false` or choosing reduced motion in the operating
system restores static selection. No extra tab stops are introduced. Use
`pt.activeBar` for the tab underline and `pt.indicator` for the segmented
background. The navigation background is a pseudo-element of `pt.list`.
