import "../src/styles";
import "./review.css";
import { createWlPt, WlConfig, wlLocaleRu } from "legato-ui";
import { createApp } from "vue";
import { ensurePlaygroundMessages, playgroundI18n, playgroundLocale } from "../src/i18n";
import Review from "./Review.vue";

async function start(): Promise<void> {
  await ensurePlaygroundMessages(["examples", "documentation", "tokens"], "ru");
  playgroundLocale.value = "ru";
  playgroundI18n.global.locale.value = "ru";
  createApp(Review)
    .use(playgroundI18n)
    .use(WlConfig, { pt: createWlPt(), locale: wlLocaleRu })
    .mount("#review");
}

void start().catch((error: unknown) => {
  document.getElementById("review")!.textContent = "Не удалось открыть страницу проверки. " + String(error);
  console.error(error);
});
