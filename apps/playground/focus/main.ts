import "../src/styles";
import "./focus.css";
import { createWlPt, WlConfig, wlLocaleRu } from "legato-ui";
import { createApp } from "vue";
import Focus from "./Focus.vue";

createApp(Focus).use(WlConfig, { locale: wlLocaleRu, pt: createWlPt() }).mount("#app");
