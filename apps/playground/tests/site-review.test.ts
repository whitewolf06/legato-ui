import { wlManifest } from "legato-ui";
// @vitest-environment node
import { expect, it, vi } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import packageMetadata from "../../../packages/ui-kit/package.json";
import { documentationRoutes, gaviaSeoAssets } from "../build/seo-assets";
import { stackBlitzFields, stackBlitzRequiredVersion } from "../src/design-system/stackblitz";
import { documentationGuide, documentationGuideHeadingId, documentationGuideSections } from "../src/documentation/guides";
import { loadDocumentationSearch, searchDocumentation } from "../src/documentation/search";

it("provides substantive English and Russian guides for every new documentation path", () => {
  for (const section of documentationGuideSections) for (const language of ["en", "ru"]) {
    const guide = documentationGuide(section, language);
    expect(guide.title.trim()).not.toBe("");
    expect(guide.description).not.toMatch(/scaffold|placeholder/i);
    expect(guide.sections.length).toBeGreaterThan(0);
    expect(new Set(guide.sections.map((entry) => entry.title)).size).toBe(guide.sections.length);
    expect(guide.title).not.toBe(documentationGuide(section, language === "en" ? "ru" : "en").title);
  }
  const anchors = (locale: string) => documentationGuide("installation", locale).sections
    .map((section, index) => documentationGuideHeadingId("installation", section, index));
  expect(anchors("ru")).toEqual(anchors("en"));
  expect(new Set(anchors("ru")).size).toBe(anchors("ru").length);
});

it("finds API details and full guide prose in search rather than just component names", async () => {
  const entries = await loadDocumentationSearch("en");
  expect(searchDocumentation(entries, "rowKey").some((entry) => entry.component === "WlTable")).toBe(true);
  expect(searchDocumentation(entries, "screen reader").some((entry) => entry.section === "accessibility")).toBe(true);
  expect(searchDocumentation(entries, "Install the package").some((entry) => entry.section === "installation")).toBe(true);
  expect(searchDocumentation(entries, "random-unknown-phrase-97129")).toEqual([]);
  expect(searchDocumentation(entries, "")).toEqual([]);
});

it("builds an editable public consumer from the exact copied SFC", () => {
  const source = '<script setup lang="ts">import { WlButton } from "legato-ui";</script><template><WlButton>Save</WlButton></template>';
  const fields = stackBlitzFields(source, "0.99.0");
  expect(fields["project[template]"]).toBe("node");
  expect(fields["project[files][src/App.vue]"]).toBe(source);
  const manifest = JSON.parse(fields["project[files][package.json]"]!);
  expect(manifest.dependencies).toEqual({ "legato-ui": "0.99.0", vue: "^3.4.0" });
  expect(fields["project[files][src/main.ts]"]).toContain('import "legato-ui/styles/base.css"');
  expect(fields["project[files][src/main.ts]"]).toContain('import "legato-ui/styles/primitives.css"');
  expect(fields["project[files][src/main.ts]"]).toContain('import "legato-ui/styles/fonts/legato.css"');
  const legacy = stackBlitzFields(source, "1.1.0", "gavia-ui");
  expect(JSON.parse(legacy["project[files][package.json]"]!).dependencies["legato-ui"]).toBe("npm:gavia-ui@1.1.0");
  expect(legacy["project[files][src/main.ts]"]).toContain('import "legato-ui/themes/gavia.css"');
  const feedback = stackBlitzFields("const toast = useWlToast(); const confirm = useWlConfirm();", "1.3.0");
  expect(feedback["project[files][src/main.ts]"]).toContain("h(App), h(WlToast), h(WlConfirmDialog)");
});

it("requires the version that exports the imported example components", () => {
  const prepared = 'import { WlButton,\n WlTreeSelect as Tree, type WlTreeNode } from "legato-ui";';
  expect(stackBlitzRequiredVersion(prepared, "1.3.0")).toBe("1.4.0");
  expect(stackBlitzRequiredVersion(prepared, "1.4.0")).toBeUndefined();
  expect(stackBlitzRequiredVersion(prepared, "1.10.0")).toBeUndefined();
  expect(stackBlitzRequiredVersion('import { WlButton, WlTooltip } from "legato-ui";', "1.3.0")).toBeUndefined();
});

it.each([
  { description: "the tracked version by default", override: undefined, expected: "1.3.0" },
  { description: "the tracked version for a mismatched override", override: "0.0.0", expected: "1.3.0" },
  { description: "the confirmed portable version", override: packageMetadata.version, expected: packageMetadata.version }
])("uses $description for the Playground and its StackBlitz exports", async ({ override, expected }) => {
  const source = 'import { WlTreeSelect } from "legato-ui";';
  vi.stubEnv("VITE_LEGATO_RELEASE_PUBLISHED_VERSION", override);
  vi.doMock("../src/project/published-package.json", () => ({ default: { name: "legato-ui", version: "1.3.0" } }));
  vi.doMock("../../../CHANGELOG.md?raw", () => ({ default: `## ${packageMetadata.version} — prepared` }));
  vi.resetModules();
  try {
    const { gaviaProjectInfo } = await import("../src/project/project-info");
    expect(gaviaProjectInfo.publishedVersion).toBe(expected);
    const fields = stackBlitzFields(source, gaviaProjectInfo.publishedVersion, gaviaProjectInfo.publishedName);
    expect(JSON.parse(fields["project[files][package.json]"]!).dependencies["legato-ui"]).toBe(expected);

    const { default: ProjectInfo } = await import("../src/ProjectInfo.vue");
    const { playgroundI18n } = await import("../src/i18n");
    const changelog = await renderToString(createSSRApp(ProjectInfo).use(playgroundI18n));
    expect(changelog.includes(playgroundI18n.global.t("shell.ProjectInfo.preparedStatus"))).toBe(expected !== packageMetadata.version);
  } finally {
    vi.doUnmock("../../../CHANGELOG.md?raw");
    vi.doUnmock("../src/project/published-package.json");
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});

it("emits canonical multilingual sitemap, prerender input and complete machine-readable API prose", () => {
  const routes = documentationRoutes(["WlButton"]);
  expect(routes).toContain("docs/components/WlButton/");
  expect(routes).toContain("ru/docs/components/WlButton/");
  expect(routes.some((path) => path.includes("?"))).toBe(false);
  const files = new Map<string, string>();
  const plugin = gaviaSeoAssets();
  const generate = plugin.generateBundle;
  if (typeof generate !== "function") throw new Error("Missing asset generator");
  const context = { emitFile: (asset: { fileName: string; source: string }) => files.set(asset.fileName, asset.source) };
  generate.call(context as never, {} as never, {} as never, false);
  expect(files.get("sitemap.xml")).toContain("/ru/docs/components/WlButton/");
  expect(files.get("sitemap.xml")).toContain("/ru/docs/installation/");
  expect(files.get("llms.txt")).toContain("docs/theming/");
  expect(files.get("llms-full.txt")).toContain("rowKey");
  const paths = JSON.parse(files.get("route-manifest.json")!).routes;
  expect(paths).toEqual(expect.arrayContaining(["docs/installation/", "ru/docs/installation/"]));
  for (const entry of wlManifest) expect(paths).toContain(`docs/components/${entry.name}/`);
  const tooltip = wlManifest.find((entry) => entry.name === "WlTooltip")!;
  expect(tooltip.props.some((prop) => prop.name === "content")).toBe(true);
  expect(tooltip.props.some((prop) => prop.name === "variant")).toBe(false);
});
