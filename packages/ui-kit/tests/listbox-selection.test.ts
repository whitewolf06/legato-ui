import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { WlAutocomplete, WlMultiSelect, WlSelect } from "../src";

const components = [
  { name: "Select", component: WlSelect<string>, props: { options: ["One", "Two", "Three"] } },
  { name: "MultiSelect", component: WlMultiSelect<string>, props: { options: ["One", "Two", "Three"] } },
  { name: "Autocomplete", component: WlAutocomplete<string, false>, props: { suggestions: ["One", "Two", "Three"] } }
] as const;

afterEach(() => vi.restoreAllMocks());

describe.each(components)("$name active option contract", ({ component, props }) => {
  it("windows 5000 results and connects the active descendant after jumping to the end", async () => {
    const items = Array.from({ length: 5000 }, (_, index) => `Option ${index + 1}`);
    const wrapper = mount(component, {
      attachTo: document.body,
      props: { ...("suggestions" in props ? { suggestions: items } : { options: items }), virtual: true, motion: false }
    });
    try {
      const control = wrapper.get('[role="combobox"]');
      await control.trigger("keydown", { key: "ArrowDown" });
      const list = document.getElementById(control.attributes("aria-controls")!)!;
      expect(list.querySelectorAll('[role="option"]').length).toBeLessThan(30);
      const query = vi.spyOn(list, "querySelectorAll");
      await control.trigger("keydown", { key: "End" });
      expect(query).not.toHaveBeenCalled();
      const active = document.getElementById(control.attributes("aria-activedescendant")!)!;
      expect(active.textContent).toContain("Option 5000");
      expect(active.getAttribute("aria-posinset")).toBe("5000");
      expect(active.getAttribute("aria-setsize")).toBe("5000");
      await control.trigger("keydown", { key: "Enter" });
      expect(wrapper.emitted("update:modelValue")).toBeDefined();
    } finally { wrapper.unmount(); }
  });
  it("links the focused option, wraps navigation, and removes the reference on close", async () => {
    const wrapper = mount(component, { attachTo: document.body, props: { ...props, motion: false } });
    try {
      const control = wrapper.get('[role="combobox"]');
      expect(control.attributes("aria-activedescendant")).toBeUndefined();
      await control.trigger("keydown", { key: "ArrowDown" });
      const list = document.getElementById(control.attributes("aria-controls")!)!;
      const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
      expect(new Set(options.map((option) => option.id)).size).toBe(3);
      expect(options.every((option) => option.id.length > 0)).toBe(true);
      expect(control.attributes("aria-activedescendant")).toBe(options[0]!.id);
      for (const [key, index] of [["ArrowDown", 1], ["End", 2], ["ArrowDown", 0], ["ArrowUp", 2], ["Home", 0]] as const) {
        await control.trigger("keydown", { key });
        expect(control.attributes("aria-activedescendant")).toBe(options[index]!.id);
        expect(list.querySelector('[data-active="true"]')).toBe(options[index]);
      }
      await control.trigger("keydown", { key: "Escape" });
      expect(control.attributes("aria-activedescendant")).toBeUndefined();
      expect(document.getElementById(list.id)).toBeNull();
      await control.trigger("keydown", { key: "ArrowDown" });
      expect(document.getElementById(control.attributes("aria-activedescendant")!)).not.toBeNull();
    } finally { wrapper.unmount(); }
  });

  it("scrolls only the list for an active option and handles shorter or empty results", async () => {
    const wrapper = mount(component, { attachTo: document.body, props: { ...props, motion: false } });
    try {
      const control = wrapper.get('[role="combobox"]');
      await control.trigger("keydown", { key: "ArrowDown" });
      const list = document.getElementById(control.attributes("aria-controls")!)!;
      const last = list.querySelectorAll<HTMLElement>('[role="option"]')[2]!;
      Object.defineProperties(list, { clientHeight: { value: 50 }, scrollHeight: { value: 90 } });
      vi.spyOn(list, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 100, 200, 50));
      vi.spyOn(last, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, 160 - list.scrollTop, 200, 30));
      await control.trigger("keydown", { key: "End" });
      await nextTick();
      expect(document.getElementById(control.attributes("aria-activedescendant")!)).toBe(last);
      expect(list.scrollTop).toBe(40);
      await wrapper.setProps("suggestions" in props ? { suggestions: ["One"] } : { options: ["One"] });
      expect(document.getElementById(control.attributes("aria-activedescendant")!)?.textContent).toContain("One");
      await wrapper.setProps("suggestions" in props ? { suggestions: [] } : { options: [] });
      expect(control.attributes("aria-activedescendant")).toBeUndefined();
      await control.trigger("keydown", { key: "Enter" });
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    } finally { wrapper.unmount(); }
  });

  it("derives option IDs from a consumer's list ID", async () => {
    const wrapper = mount(component, {
      attachTo: document.body,
      props: { ...props, motion: false, pt: { list: { id: "consumer:list/choices" } } }
    });
    try {
      const control = wrapper.get('[role="combobox"]');
      await control.trigger("keydown", { key: "ArrowDown" });
      expect(control.attributes("aria-activedescendant")).toBe("consumer:list/choices-option-0");
      expect(document.getElementById(control.attributes("aria-activedescendant")!)?.getAttribute("role")).toBe("option");
    } finally { wrapper.unmount(); }
  });
});

it("Select prevents pointer focus changes and selects only on click", async () => {
  const wrapper = mount(WlSelect<string>, { attachTo: document.body, props: { options: ["One", "Two"], motion: false } });
  try {
    await wrapper.get('[role="combobox"]').trigger("click");
    const option = document.querySelector<HTMLElement>('[role="option"]')!;
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    option.dispatchEvent(event);
    await nextTick();
    expect(event.defaultPrevented).toBe(true);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    option.click();
    await nextTick();
    expect(wrapper.emitted("update:modelValue")).toEqual([["One"]]);
  } finally { wrapper.unmount(); }
});

it("counts virtual group headings in scroll offsets and rebinds active options after filtering", async () => {
  interface Group { label: string; items: string[] }
  const groups: Group[] = [
    { label: "First", items: Array.from({ length: 30 }, (_, index) => `A ${index}`) },
    { label: "Second", items: Array.from({ length: 30 }, (_, index) => `B ${index}`) }
  ];
  const wrapper = mount(WlSelect<Group, undefined, "items">, {
    attachTo: document.body,
    props: { options: groups, optionGroupChildren: "items", virtual: { itemHeight: 40, overscan: 0 }, motion: false, filter: true }
  });
  try {
    const control = wrapper.get('[role="combobox"]');
    await control.trigger("keydown", { key: "ArrowDown" });
    const list = document.getElementById(control.attributes("aria-controls")!)!;
    const filter = document.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    filter.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    await nextTick();
    expect(list.scrollTop).toBe((62 - 6) * 40);
    const active = document.getElementById(control.attributes("aria-activedescendant")!)!;
    expect(active.textContent).toContain("B 29");
    expect(active.closest('[role="group"]')?.getAttribute("aria-label")).toBe("Second");
    filter.value = "A 22";
    filter.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();
    expect(list.scrollTop).toBe(0);
    const remaining = document.getElementById(filter.getAttribute("aria-activedescendant")!)!;
    expect(remaining.textContent).toContain("A 22");
    expect(remaining.getAttribute("aria-setsize")).toBe("1");
    expect(remaining.closest('[role="group"]')?.getAttribute("aria-label")).toBe("First");
    filter.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await nextTick();
    expect(wrapper.emitted("update:modelValue")).toEqual([["A 22"]]);
  } finally { wrapper.unmount(); }
});

it("MultiSelect gives the focused search input its active option relationship", async () => {
  const wrapper = mount(WlMultiSelect<string>, {
    attachTo: document.body,
    props: { options: ["One", "Two", "Three"], filter: true, motion: false }
  });
  try {
    await wrapper.get('[role="combobox"]').trigger("keydown", { key: "ArrowDown" });
    await nextTick();
    const input = document.querySelector<HTMLInputElement>(".wl-multiselect__filter")!;
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("role")).toBe("combobox");
    expect(document.getElementById(input.getAttribute("aria-controls")!)).not.toBeNull();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    await nextTick();
    expect(document.getElementById(input.getAttribute("aria-activedescendant")!)?.textContent).toContain("Three");
  } finally { wrapper.unmount(); }
});
