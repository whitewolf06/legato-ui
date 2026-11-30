import { createApp, h } from "vue";
import { WlButton } from "legato-ui";
import "legato-ui/styles/tokens.css";
import "legato-ui/themes/legato.css";
import "legato-ui/styles/components/button.css";

document.documentElement.dataset.wlTheme = "legato";
createApp({ render: () => h(WlButton, { variant: "primary" }, { default: () => "Button only" }) }).mount("#app");

