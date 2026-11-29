import { mount } from "@vue/test-utils";
import { afterEach, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { WlConfig, type WlTreeNode, WlTreeSelect } from "../../src";

const nodes: readonly WlTreeNode[] = [
  { key: "draft", label: "Draft" },
  { key: "design", label: "Design" }
];
const panelSelector = ".wl-tree-select__panel";

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it("renders the clear icon and clears the selected value", async () => {
  const wrapper = mount(WlTreeSelect, { props: { nodes, modelValue: "design", clearable: true } });
  try {
    const clear = wrapper.get(".wl-tree-select__clear");
    expect(clear.get("svg").attributes("data-icon")).toBe("x");
    await clear.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([[null]]);
  } finally {
    wrapper.unmount();
  }
});

it("resolves a new selection without visiting unrelated branches again", async () => {
  const readChildren = vi.fn(() => []);
  const treeNodes: readonly WlTreeNode[] = [
    ...nodes,
    { key: "other", label: "Other", get children() { return readChildren(); } }
  ];
  const wrapper = mount(WlTreeSelect, { props: { nodes: treeNodes, modelValue: "draft" } });
  try {
    expect(wrapper.get("button").text()).toBe("Draft");
    expect(readChildren).toHaveBeenCalled();
    readChildren.mockClear();
    await wrapper.setProps({ modelValue: "design" });
    expect(wrapper.get("button").text()).toBe("Design");
    expect(readChildren).not.toHaveBeenCalled();

    await wrapper.setProps({ nodes: [{ key: "design", label: "Updated design" }] });
    expect(wrapper.get("button").text()).toBe("Updated design");
  } finally {
    wrapper.unmount();
  }
});

it("animates the panel without retaining focus or interaction during its exit", async () => {
  vi.useFakeTimers();
  const wrapper = mount(WlTreeSelect, {
    attachTo: document.body,
    props: { nodes, modelValue: "design", pt: { panel: { style: { transitionDuration: "1s", transitionDelay: "0s" } } } },
    global: { stubs: { transition: false } }
  });
  try {
    const trigger = wrapper.get("button");
    await trigger.trigger("click");
    const closingPanel = document.querySelector(panelSelector)!;
    expect(closingPanel.classList.contains("wl-pop-motion-enter-active")).toBe(true);
    expect(document.activeElement?.textContent).toBe("Design");

    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(document.activeElement).toBe(trigger.element);
    expect(trigger.attributes("aria-expanded")).toBe("false");
    expect(closingPanel.classList.contains("wl-pop-motion-leave-active")).toBe(true);
    expect(closingPanel.getAttribute("aria-hidden")).toBe("true");
    expect(closingPanel.hasAttribute("inert")).toBe(true);

    await trigger.trigger("click");
    expect(document.querySelectorAll(panelSelector)).toHaveLength(1);
    const reopenedPanel = document.querySelector(panelSelector)!;
    expect(reopenedPanel.hasAttribute("inert")).toBe(false);
    expect(reopenedPanel.getAttribute("aria-hidden")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Design");

    await trigger.trigger("click");
    await vi.runAllTimersAsync();
    expect(document.querySelector(panelSelector)).toBeNull();
  } finally {
    wrapper.unmount();
  }
});

it("uses the app motion preference and lets an instance override it", async () => {
  const wrapper = mount(WlTreeSelect, {
    attachTo: document.body,
    props: { nodes },
    global: { plugins: [[WlConfig, { motion: false }]], stubs: { transition: false } }
  });
  try {
    const trigger = wrapper.get("button");
    await trigger.trigger("click");
    expect(document.querySelector(panelSelector)?.classList.contains("wl-pop-motion-enter-active")).toBe(false);
    await trigger.trigger("click");
    expect(document.querySelector(panelSelector)).toBeNull();

    await wrapper.setProps({ motion: true });
    await trigger.trigger("click");
    expect(document.querySelector(panelSelector)?.classList.contains("wl-pop-motion-enter-active")).toBe(true);
  } finally {
    wrapper.unmount();
  }
});
