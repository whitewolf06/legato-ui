import { wlManifest } from "legato-ui";

const componentVersions = new Map<string, string>(wlManifest.map(({ name, introducedIn }) => [name, introducedIn]));
const versionOrder = new Intl.Collator("en", { numeric: true });

/** The published package must expose every named component imported by the example. */
export function stackBlitzRequiredVersion(source: string, publishedVersion: string): string | undefined {
  const imports = [...source.matchAll(/\bimport\s*\{([^}]+)\}\s*from\s*["']legato-ui["']/g)];
  const versions = imports.flatMap((match) => match[1]!.split(",")
    .map((entry) => componentVersions.get(entry.trim().split(/\s+/, 1)[0]!)));
  return versions.filter((version): version is string => version !== undefined
    && versionOrder.compare(version.split("-", 1)[0]!, publishedVersion) > 0)
    .sort((first, second) => versionOrder.compare(second, first))[0];
}

/** Build only text files; the browser submits them after the user's explicit click. */
export function stackBlitzFields(source: string, version: string, packageName = "legato-ui"): Record<string, string> {
  const theme = packageName === "gavia-ui" ? "gavia" : "legato";
  const dependency = packageName === "legato-ui" ? version : "npm:" + packageName + "@" + version;
  const packageJson = { name: "legato-ui-example", private: true, type: "module", scripts: { dev: "vite --host 0.0.0.0", build: "vite build" },
    dependencies: { "legato-ui": dependency, vue: "^3.4.0" }, devDependencies: { vite: "^6.3.5", "@vitejs/plugin-vue": "^5.2.4", typescript: "~5.8.3" } };
  const hosts = [
    /\buseWlToast\s*\(/.test(source) ? "WlToast" : undefined,
    /\buseWlConfirm\s*\(/.test(source) ? "WlConfirmDialog" : undefined
  ].filter((host): host is string => host !== undefined);
  const vueImports = hosts.length ? "createApp, h" : "createApp";
  const kitImports = ["WlConfig", "WlToastService", "WlConfirmationService", "wlLocaleEn", ...hosts];
  const root = hosts.length ? `{ render: () => [h(App), ${hosts.map((host) => `h(${host})`).join(", ")}] }` : "App";
  const main = [
    `import { ${vueImports} } from "vue";`,
    `import { ${kitImports.join(", ")} } from "legato-ui";`,
    'import "legato-ui/styles/reset.css";',
    'import "legato-ui/styles/base.css";',
    'import "legato-ui/styles/primitives.css";',
    `import "legato-ui/themes/${theme}.css";`,
    `import "legato-ui/styles/fonts/${theme}.css";`,
    'import App from "./App.vue";',
    `document.documentElement.dataset.wlTheme = "${theme}";`,
    `createApp(${root}).use(WlConfig, { locale: wlLocaleEn }).use(WlToastService).use(WlConfirmationService).mount("#app");`
  ].join("\n");
  const files = { "src/App.vue": source, "src/main.ts": main,
    "index.html": '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Legato UI example</title></head><body><div id="app"></div><script type="module" src="/src/main.ts"></script></body></html>',
    "package.json": JSON.stringify(packageJson, null, 2), "vite.config.ts": 'import { defineConfig } from "vite";\nimport vue from "@vitejs/plugin-vue";\nexport default defineConfig({ plugins: [vue()] });',
    ".stackblitzrc": JSON.stringify({ startCommand: "pnpm dev" }) };
  return { "project[title]": "Legato UI example", "project[description]": "Editable Vue 3 and TypeScript example from the Legato UI documentation.",
    "project[template]": "node", "project[dependencies]": "{}", ...Object.fromEntries(Object.entries(files).map(([path, content]) => [`project[files][${path}]`, content])) };
}
