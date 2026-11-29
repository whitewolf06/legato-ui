import { flushPromises } from "@vue/test-utils";
import { expect, it, onTestFinished, vi } from "vitest";
import { createSSRApp, defineComponent, h, nextTick, ref, Suspense } from "vue";
import { renderToString, type SSRContext } from "vue/server-renderer";
import WlCheckboxGroup from "../../src/components/WlCheckboxGroup.vue";
import WlDialog from "../../src/components/WlDialog.vue";
import WlDrawer from "../../src/components/WlDrawer.vue";
import WlInput from "../../src/components/WlInput.vue";
import WlRadioGroup from "../../src/components/WlRadioGroup.vue";
import WlTabs from "../../src/components/WlTabs.vue";
import { WlConfig } from "../../src/config";

function createAppWithPendingBranches(includeOverlays: boolean) {
  const branches = [0, 1].map(() => {
    let release!: () => void;
    const ready = new Promise<void>((resolve) => {
      release = resolve;
    });
    return { ready, release };
  });
  const secondTab = ref(false);
  const extraInput = ref(false);
  const AsyncBranch = defineComponent({
    props: { index: { type: Number, required: true } },
    async setup({ index }) {
      await branches[index]!.ready;
      const subject = index === 0 ? "Billing" : "Shipping";
      return () => h("section", [
        h(WlTabs, {
          items: [{ key: "summary", label: "Summary" }, { key: "details", label: "Details" }],
          modelValue: secondTab.value ? "details" : "summary"
        }, { panel: () => subject }),
        h(WlRadioGroup, { legend: subject + " method", options: ["Standard", "Express"], modelValue: "Standard" }),
        h(WlCheckboxGroup, { legend: subject + " alerts", options: ["Email", "SMS"], modelValue: ["Email"] }),
        h(WlInput, { id: `address-${index}`, modelValue: "abc", showCount: true, maxlength: 8 }),
        extraInput.value && index === 1 ? h(WlInput, { id: "new-address", modelValue: "new", showCount: true }) : null,
        ...(includeOverlays
          ? [
              h(WlDialog, { visible: true, modal: false, header: subject + " dialog", motion: false }),
              h(WlDrawer, { visible: true, modal: false, header: subject + " drawer", motion: false })
            ]
          : [])
      ]);
    }
  });
  const app = createSSRApp({
    render: () => h("main", branches.map((_, index) => h(Suspense, { key: index }, {
      default: () => h(AsyncBranch, { index })
    })))
  }).use(WlConfig, { idPrefix: "checkout" });
  async function release(index: number) {
    branches[index]!.release();
    await flushPromises();
  }
  return { app, secondTab, extraInput, release };
}

function elementWithId(root: ParentNode, id: string | null): HTMLElement | undefined {
  return [...root.querySelectorAll<HTMLElement>("[id]")].find((element) => element.id === id);
}

it.each([false, true])("restores component IDs during reversed hydration (overlays: %s)", async (includeOverlays) => {
  const server = createAppWithPendingBranches(includeOverlays);
  const context: SSRContext = {};
  const rendering = renderToString(server.app, context);
  await server.release(0);
  await server.release(1);
  const container = document.createElement("div");
  container.innerHTML = await rendering;
  const originalInputs = [...container.querySelectorAll<HTMLInputElement>('input[id^="address-"]')];
  const originalDescriptions = originalInputs.map((input) => input.getAttribute("aria-describedby"));
  document.body.append(container);
  document.body.insertAdjacentHTML("beforeend", context.teleports?.body ?? "");
  const client = createAppWithPendingBranches(includeOverlays);
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const overlayPanels = [...document.querySelectorAll('[data-wl="dialog"], [data-wl="drawer"]')];
  onTestFinished(() => {
    client.app.unmount();
    document.body.replaceChildren();
    warn.mockRestore();
    error.mockRestore();
  });

  client.app.mount(container);
  await client.release(1);
  client.extraInput.value = true;
  await nextTick();
  await client.release(0);
  client.secondTab.value = true;
  await nextTick();

  const groups = [...container.querySelectorAll("section")];
  expect(groups).toHaveLength(2);
  const radioNames = new Set<string>();
  for (const [index, section] of groups.entries()) {
    const subject = index === 0 ? "Billing" : "Shipping";
    const activeTab = section.querySelector('[role="tab"][aria-selected="true"]');
    expect(activeTab?.textContent).toBe("Details");
    const panel = elementWithId(section, activeTab?.getAttribute("aria-controls") ?? null);
    expect(panel?.getAttribute("aria-labelledby")).toBe(activeTab?.id);
    expect(panel?.textContent).toBe(subject);
    for (const field of section.querySelectorAll("fieldset")) {
      const labelId = field.getAttribute("aria-labelledby");
      const legend = labelId ? elementWithId(field, labelId) : field.querySelector("legend");
      expect(legend?.textContent).toContain(subject);
    }
    for (const label of section.querySelectorAll<HTMLLabelElement>(".wl-checkbox-group label[for]")) {
      expect(label.control).toBe(elementWithId(section, label.htmlFor));
    }
    const radios = [...section.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios).toHaveLength(2);
    expect(radios[0]!.name).toBe(radios[1]!.name);
    radioNames.add(radios[0]!.name);
  }
  expect(radioNames.size).toBe(2);
  const newInput = container.querySelector("#new-address");
  const newDescription = newInput?.getAttribute("aria-describedby") ?? null;
  expect(newDescription).toMatch(/^wl-input-count-checkout-/);
  expect(originalDescriptions).not.toContain(newDescription);
  expect(elementWithId(container, newDescription)?.textContent).toBe("3");
  expect(originalInputs).toHaveLength(2);
  for (const [index, input] of originalInputs.entries()) {
    expect(container.querySelector(`#address-${index}`)).toBe(input);
    expect(input.getAttribute("aria-describedby")).toBe(originalDescriptions[index]);
    expect(elementWithId(container, originalDescriptions[index] ?? null)?.textContent).toBe("3 / 8");
  }
  const hydratedPanels = [...document.querySelectorAll('[data-wl="dialog"], [data-wl="drawer"]')];
  for (const panel of hydratedPanels) {
    expect(overlayPanels.includes(panel)).toBe(true);
    expect(container.contains(panel)).toBe(false);
  }
  expect(hydratedPanels).toHaveLength(includeOverlays ? 4 : 0);
  for (const panel of hydratedPanels) {
    const heading = elementWithId(panel, panel.getAttribute("aria-labelledby"));
    expect(heading?.id).toContain("checkout-");
    expect(heading?.textContent).toMatch(/^(Billing|Shipping) (dialog|drawer)$/);
  }
  expect(warn).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});
