import type { Plugin } from "vue";
import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, expect, it } from "vitest";
import DataTableExample from "../src/design-system/examples/WlDataTable.vue";
import StepperExample from "../src/design-system/examples/WlStepper.vue";
import VirtualListExample from "../src/design-system/examples/WlVirtualList.vue";
import TreeExample from "../src/documentation/components/showcase/WlTree.vue";
import { playgroundI18n } from "../src/i18n";

enableAutoUnmount(afterEach);
const options = { global: { plugins: [playgroundI18n as unknown as Plugin] } };
let previousLocale = playgroundI18n.global.locale.value;
beforeEach(() => {
  previousLocale = playgroundI18n.global.locale.value;
  playgroundI18n.global.locale.value = "en";
});
afterEach(() => {
  playgroundI18n.global.locale.value = previousLocale;
});

it("explains the Stepper gate and keeps the field, direct step selection, and action switches in sync", async () => {
  const wrapper = mount(StepperExample, options);
  const actions = () => wrapper.findAll<HTMLButtonElement>(".wl-step-flow__actions button");
  const review = () => wrapper.get<HTMLButtonElement>(".wl-steps__item:nth-child(2) button");
  const input = wrapper.get("input");
  expect(wrapper.get(`#${input.attributes("aria-describedby")}`).text()).toBe("Enter a workspace name to continue to Review.");
  expect(actions()[1]!.element.disabled).toBe(true);
  expect(review().element.disabled).toBe(true);

  await input.setValue("Legato");
  expect(actions()[1]!.element.disabled).toBe(false);
  expect(review().element.disabled).toBe(false);
  await wrapper.setProps({ preview: { canGoNext: false } });
  expect(actions()[1]!.element.disabled).toBe(true);
  expect(review().element.disabled).toBe(true);

  await wrapper.setProps({ preview: { canGoNext: true, canGoBack: false } });
  await review().trigger("click");
  expect(wrapper.get('.wl-step-flow__panel[aria-label="Review"]').text()).toBe("Legato");
  expect(actions()[0]!.element.disabled).toBe(true);
  await wrapper.setProps({ preview: { clickable: false } });
  expect(wrapper.findAll(".wl-steps__item button")).toHaveLength(0);
  expect(actions()[0]!.element.disabled).toBe(false);
});

it("compares sticky headers and renders a bounded data set when virtualization is turned off", async () => {
  const wrapper = mount(DataTableExample, options);
  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("10001");
  await wrapper.setProps({ preview: { virtual: false, density: "compact", stickyHeader: false } });
  expect(wrapper.findAll("[data-row-index]")).toHaveLength(24);
  expect(wrapper.get("thead").classes()).not.toContain("wl-table__head--sticky");
  expect(wrapper.get('[data-wl="data-table"]').attributes("data-density")).toBe("compact");
  await wrapper.setProps({ preview: { virtual: false, stickyHeader: true, loading: true } });
  expect(wrapper.get("thead").classes()).toContain("wl-table__head--sticky");
  expect(wrapper.get('[data-wl="data-table"]').attributes("aria-busy")).toBe("true");
});

it("gives the empty VirtualList preset a message and disables its jump actions", async () => {
  const wrapper = mount(VirtualListExample, { ...options, props: { preview: { items: [], emptyMessage: "No matching records" } } });
  const buttons = wrapper.findAll<HTMLButtonElement>("button");
  expect(buttons).toHaveLength(2);
  expect(buttons.every((button) => button.element.disabled)).toBe(true);
  expect(wrapper.get(".wl-virtual-list__empty").text()).toBe("No matching records");
  await wrapper.setProps({ preview: { height: 180, itemHeight: 48, overscan: 0 } });
  expect(wrapper.findAll('[role="listitem"]')).toHaveLength(4);
  expect(buttons.every((button) => !button.element.disabled)).toBe(true);
});

it("keeps the selected tree key when the example collapses its folders", async () => {
  const wrapper = mount(TreeExample, options);
  const actions = wrapper.findAll("button");
  await actions[0]!.trigger("click");
  const guide = wrapper.findAll('[role="treeitem"]').find((row) => row.text() === "Team guide")!;
  await guide.trigger("click");
  expect(wrapper.get("output").text()).toBe("guide");
  await actions[1]!.trigger("click");
  expect(wrapper.findAll('[role="treeitem"]').map((row) => row.text())).toEqual(["Materials", "Archive · Unavailable"]);
  expect(wrapper.get("output").text()).toBe("guide");
});
