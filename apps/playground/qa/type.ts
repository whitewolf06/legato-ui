import "legato-ui/styles/reset.css";
import "legato-ui/styles/fonts/legato.css";
import { WlConfig, wlLocaleRu } from "legato-ui";
import { createApp } from "vue";
import Grid from "./TypeGrid.vue";

const query = new URLSearchParams(location.search);
document.documentElement.dataset.wlTheme = query.get("theme") || "legato";

// The optional reference is generated locally. No duplicate library styles in Git.
const files = import.meta.glob("./.reference/{base,primitives}.css");
const base = files["./.reference/base.css"];
const primitives = files["./.reference/primitives.css"];
const hasReference = !!(base && primitives);
if (query.has("previous") && base && primitives) {
  await base();
  await primitives();
} else {
  await import("legato-ui/styles/base.css");
  await import("legato-ui/styles/primitives.css");
}
await import("./themes");
createApp(Grid, { hasReference }).use(WlConfig, { locale: wlLocaleRu, motion: false }).mount("#app");
