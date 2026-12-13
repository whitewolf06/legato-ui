import "../src/styles";
import {
  createWlPt, WlConfig, WlConfirmationService, WlConfirmDialog, wlLocaleEn, wlLocaleRu,
  WlToast, WlToastService
} from "legato-ui";
import { createApp, h } from "vue";
import { ensurePlaygroundMessages, playgroundI18n, playgroundLocale } from "../src/i18n";
import { gaviaProjectInfo } from "../src/project/project-info";
import Catalog from "./Catalog.vue";

async function start(): Promise<void> {
  const params = new URLSearchParams(location.search);
  const requestedTheme = params.get("theme") || "legato";
  const theme = ["legato", "legato-dark", "white", "graphite"].includes(requestedTheme) ? requestedTheme : "legato";
  document.title = `Каталог ${gaviaProjectInfo.version} · Legato UI`;
  const language = params.get("lang") === "en" ? "en" : "ru";
  document.documentElement.dataset.wlTheme = theme;
  document.documentElement.style.colorScheme = ["graphite", "legato-dark"].includes(theme) ? "dark" : "light";
  document.documentElement.lang = language;
  await ensurePlaygroundMessages(["examples", "documentation", "tokens"], language);
  playgroundLocale.value = language;
  playgroundI18n.global.locale.value = language;
  createApp({
    render: () => [h(Catalog), h(WlToast), h(WlConfirmDialog)]
  }).use(playgroundI18n)
    .use(WlConfig, { pt: createWlPt(), locale: language === "ru" ? wlLocaleRu : wlLocaleEn })
    .use(WlToastService)
    .use(WlConfirmationService)
    .mount("#catalog");
}

void start().catch((error: unknown) => {
  document.getElementById("catalog")!.textContent = "Не удалось открыть каталог. " + String(error);
  console.error(error);
});
