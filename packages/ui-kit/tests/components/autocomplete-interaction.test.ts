import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { reactive } from "vue";
import { WlAutocomplete } from "../../src";

describe("WlAutocomplete interaction", () => {
  it.each([false, true] as const)("anchors both triggers to the same field (multiple=%s)", async (multiple) => {
    const wrapper = mount(WlAutocomplete<string, boolean>, {
      attachTo: document.body,
      props: { multiple, dropdown: true, motion: false, suggestions: ["One", "Two"] }
    });
    try {
      const root = wrapper.get(".wl-autocomplete");
      vi.spyOn(root.element, "getBoundingClientRect").mockReturnValue(new DOMRect(64, 80, 340, 40));
      const input = wrapper.get("input");
      const button = wrapper.get(".wl-autocomplete__dropdown");
      const panel = () => document.querySelector<HTMLElement>(".wl-autocomplete-overlay");
      await button.trigger("click");
      await flushPromises();
      expect(document.activeElement).toBe(input.element);
      expect(panel()?.style.width).toBe("340px");
      expect(panel()?.style.left).toBe("64px");
      const listId = document.querySelector('[role="listbox"]')?.id;
      expect(listId).toBeTruthy();
      expect(input.attributes("aria-controls")).toBe(listId);
      expect(button.attributes("aria-controls")).toBe(listId);
      await button.trigger("click");
      expect(input.attributes("aria-expanded")).toBe("false");
      expect(button.attributes("aria-expanded")).toBe("false");
      expect(wrapper.emitted("complete")).toBeUndefined();
      await input.setValue("O");
      await flushPromises();
      expect(panel()?.style.width).toBe("340px");
      expect(panel()?.style.left).toBe("64px");
      await input.trigger("keydown", { key: "Tab" });
      expect(input.attributes("aria-expanded")).toBe("false");
    } finally {
      wrapper.unmount();
    }
  });

  it("keeps one chip for a raw option and its proxy and protects the search draft", async () => {
    const option = { label: "One" };
    const other = { label: "Two" };
    const wrapper = mount(WlAutocomplete<typeof option, true>, {
      attachTo: document.body,
      props: {
        multiple: true, dropdown: true, motion: false, optionLabel: "label",
        modelValue: [reactive(option), other], suggestions: [option, other]
      }
    });
    try {
      const input = wrapper.get("input");
      await input.setValue("O");
      await input.trigger("keydown", { key: "Backspace" });
      await input.trigger("keydown", { key: "Enter" });
      expect(input.element.value).toBe("O");
      await input.setValue("");
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      await input.trigger("keydown", { key: "Backspace", repeat: true });
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      await input.trigger("keydown", { key: "Backspace" });
      expect(wrapper.emitted("update:modelValue")).toEqual([[[option]]]);
      const remove = wrapper.get<HTMLButtonElement>(".wl-multiselect__chip-remove");
      remove.element.focus();
      await remove.trigger("click");
      await flushPromises();
      expect(wrapper.findAll(".wl-multiselect__chip")).toHaveLength(0);
      expect(document.activeElement).toBe(input.element);
    } finally {
      wrapper.unmount();
    }
  });
});
