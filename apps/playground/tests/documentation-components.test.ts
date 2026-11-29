import { wlManifest } from "legato-ui";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, URL as NodeURL } from "node:url";
// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { compileScript, compileTemplate, parse } from "vue/compiler-sfc";
import { consumerSource } from "../../../scripts/example-source.mjs";
import { inputDocumentationAccessibility, inputDocumentationExamples } from "../src/documentation/components/inputs";
import { releaseComponentAccessibility, releaseComponentDescriptions } from "../src/documentation/components/release-14";
import { showcaseDocumentationAccessibility, showcaseDocumentationExamples } from "../src/documentation/components/showcase";
import { componentExampleTopics } from "../src/documentation/components/topics";
import { ensurePlaygroundMessages, playgroundI18n, translate } from "../src/i18n";
const directory = fileURLToPath(new NodeURL("../src/documentation/components/", import.meta.url));
const additionalExamples = { ...inputDocumentationExamples, ...showcaseDocumentationExamples };
const primaryExamples = Object.fromEntries(Object.keys(releaseComponentDescriptions).map((name) => {
  const titleKey = componentExampleTopics(name)[0]!.title;
  return [name, {
    titleKey,
    get title() {
      return translate(titleKey);
    },
    get description() {
      return releaseComponentDescriptions[name]!;
    },
    sourceName: `../../design-system/examples/${name}.vue`
  }];
}));
const examples = { ...additionalExamples, ...primaryExamples };
const accessibility = { ...inputDocumentationAccessibility, ...showcaseDocumentationAccessibility, ...releaseComponentAccessibility };

beforeAll(async () => {
  await ensurePlaygroundMessages(["documentation"], playgroundI18n.global.locale.value);
});

describe("every component has copyable documentation and individual accessibility rules", () => {
  it("covers every entry in the manifest alongside the dedicated Button guide", () => {
    const names = wlManifest.map((entry) => entry.name).filter((name) => name !== "WlButton").sort();
    expect(Object.keys(examples).sort()).toEqual(names);
    expect(Object.keys(accessibility).sort()).toEqual(names);
    expect(Object.keys(primaryExamples).filter((name) => name in additionalExamples)).toEqual([]);
    const files = ["inputs", "showcase"].flatMap((group) => readdirSync(join(directory, group)).filter((file) => file.endsWith(".vue")).map((file) => group + "/" + file)).sort();
    expect(Object.values(additionalExamples).map((example) => example.sourceName).sort()).toEqual(files);
  });
  for (const [name, example] of Object.entries(examples)) it(name + ": the live SFC also compiles as a public consumer", () => {
    const primary = "titleKey" in example;
    expect(example.title.trim().length).toBeGreaterThan(primary ? 0 : 8);
    expect(example.title).not.toBe(primary ? example.titleKey : "");
    expect(example.description.trim().length).toBeGreaterThan(30);
    expect(example.description).not.toMatch(/^documentation\./);
    expect(accessibility[name]!.length).toBeGreaterThanOrEqual(3);
    expect(accessibility[name]!.filter((rule) => /^documentation\./.test(rule))).toEqual([]);
    const raw = readFileSync(join(directory, example.sourceName), "utf8");
    const source = consumerSource(raw);
    const parsed = parse(source, { filename: example.sourceName });
    expect(parsed.errors).toEqual([]);
    expect(source).toContain('from "legato-ui"');
    expect(source).not.toMatch(
      /packages\/ui-kit|v-bind="preview"|defineProps<\{ preview|usePlaygroundI18n|\bt\(['"](?:examples|documentation)\./
    );
    const script = compileScript(parsed.descriptor, { id: name });
    const template = compileTemplate({
      source: parsed.descriptor.template!.content, filename: example.sourceName,
      id: name, compilerOptions: { bindingMetadata: script.bindings }
    });
    expect(template.errors).toEqual([]);
    const service = ({ WlToast: "useWlToast", WlConfirmDialog: "useWlConfirm" } as Record<string, string>)[name];
    expect(service ? source : parsed.descriptor.template!.content).toContain(service ?? "<" + name);
  });
});
