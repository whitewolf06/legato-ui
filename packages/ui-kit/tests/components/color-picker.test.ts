import { DOMWrapper, enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import type { GlobalMountOptions } from "../mounting-types";
import { WlConfig } from "../../src";
import { WlColorPicker } from "../../src";

enableAutoUnmount(afterEach);
const global: GlobalMountOptions = {
  plugins: [[WlConfig]],
  stubs: { teleport: true }
};
describe("WlColorPicker", () => {
  it("lets a user start with hue on an empty field without committing a color on open", async () => {
    const picker = mount(WlColorPicker, { global });
    await picker.get("button").trigger("click");
    expect(picker.get<HTMLInputElement>(".wl-color-picker__hex").element.value).toBe("");
    expect(picker.emitted("update:modelValue")).toBeUndefined();
    await picker.get('[data-channel="h"]').setValue("120");
    expect(picker.emitted("update:modelValue")).toEqual([["#00ff00"]]);
  });

  it("isolates two pickers and closes the active panel on a readonly change", async () => {
    const form = mount(defineComponent({
      props: { locked: Boolean },
      render() {
        return h("form", [
          h(WlColorPicker, { motion: false }),
          h(WlColorPicker, { motion: false, readonly: this.locked, pt: { panel: { class: "secondary" } } })
        ]);
      }
    }), { attachTo: document.body });
    const [first, second] = form.findAll("button");
    await first!.trigger("click");
    const firstId = first!.attributes("aria-controls");
    expect(document.getElementById(firstId!)).toBeTruthy();
    await second!.trigger("pointerdown");
    await second!.trigger("click");
    const secondId = second!.attributes("aria-controls");
    expect(firstId).not.toBe(secondId);
    expect(document.getElementById(firstId!)).toBeNull();
    expect(document.getElementById(secondId!)?.classList.contains("secondary")).toBe(true);
    await form.setProps({ locked: true });
    expect(document.getElementById(secondId!)).toBeNull();
    expect(second!.attributes("disabled")).toBeDefined();
  });

  it("opens an owned panel, restores focus, dismisses outside and cleans up on unmount", async () => {
    const picker = mount(WlColorPicker, {
      attachTo: document.body,
      props: { motion: false, alpha: true, paletteLabel: "Accent", modelValue: "#3c6cff80" }
    });
    const input = picker.get<HTMLInputElement>("input");
    const trigger = picker.get<HTMLButtonElement>("button");
    const dialog = () => document.querySelector('[role="dialog"][aria-label="Accent"]');
    expect(dialog()).toBeNull();
    expect(input.element.value).toBe("#3c6cff80");
    input.element.focus();
    await input.trigger("keydown", { key: "ArrowDown" });
    await nextTick();
    expect(trigger.attributes("aria-controls")).toBe(dialog()?.id);
    expect(dialog()?.contains(document.activeElement)).toBe(true);
    expect(dialog()?.querySelector(".wl-color-picker__plane")).toBeTruthy();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await nextTick();
    expect(document.activeElement).toBe(input.element);
    expect(dialog()).toBeNull();
    await trigger.trigger("click");
    expect(trigger.attributes("aria-expanded")).toBe("true");
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await nextTick();
    expect(dialog()).toBeNull();
    await input.trigger("click");
    expect(dialog()).toBeTruthy();
    picker.unmount();
    expect(dialog()).toBeNull();
  });

  it("retains hue through black and clips a captured pointer to the gradient corners", async () => {
    const picker = mount(WlColorPicker, {
      attachTo: document.body, global: { stubs: { transition: false } },
      props: { modelValue: "#00ff0080", alpha: true, motion: false }
    });
    await picker.get("button").trigger("click");
    const square = new DOMWrapper(document.querySelector<HTMLElement>(".wl-color-picker__plane")!);
    vi.spyOn(square.element, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 40, 200, 200));
    const capture = vi.fn();
    square.element.setPointerCapture = capture;
    square.element.hasPointerCapture = (id) => id === 7;
    const drag = (x: number, y: number, id = 7) => square.trigger("pointermove", { pointerId: id, clientX: x, clientY: y });
    const last = () => picker.emitted("update:modelValue")?.at(-1)?.[0];
    await drag(20, 40, 1);
    expect(last()).toBeUndefined();
    await square.trigger("pointerdown", { button: 0, pointerId: 7, clientX: 120, clientY: 140 });
    expect(capture).toHaveBeenCalledWith(7);
    expect(last()).toBe("#40804080");
    await drag(240, 260);
    expect(last()).toBe("#00000080");
    await picker.setProps({ modelValue: "#00000080" });
    await drag(260, 20);
    expect(last()).toBe("#00ff0080");
    await drag(0, 20);
    expect(last()).toBe("#ffffff80");
    await square.trigger("pointermove", { pointerId: 8, clientX: 220, clientY: 40 });
    expect(last()).toBe("#ffffff80");
  });

  it("moves both axes by keyboard and keeps the opacity byte", async () => {
    const picker = mount(WlColorPicker, {
      attachTo: document.body, global: { stubs: { transition: false } },
      props: { modelValue: "#ff000040", alpha: true, motion: false }
    });
    await picker.get("button").trigger("click");
    const square = new DOMWrapper(document.querySelector<HTMLInputElement>('[data-channel="s"]')!);
    await square.trigger("keydown", { key: "ArrowLeft", shiftKey: true });
    await square.trigger("keydown", { key: "ArrowDown", shiftKey: true });
    expect(picker.get<HTMLInputElement>(".wl-color-picker__hex").element.value).toBe("#e6171740");
    await new DOMWrapper(document.querySelector<HTMLInputElement>('[data-channel="a"]')!).setValue("0");
    expect(picker.emitted("update:modelValue")?.at(-1)).toEqual(["#e6171700"]);
  });

  it("does not expand a short HEX while a controlled field is still being typed", async () => {
    const picker = mount(WlColorPicker, { global, props: { alpha: true } });
    const field = picker.get<HTMLInputElement>("input");
    await field.setValue("#abc");
    await picker.setProps({ modelValue: "#aabbccff" });
    expect(field.element.value).toBe("#abc");
    await field.setValue("#abc12380");
    await picker.setProps({ modelValue: "#abc12380" });
    await field.trigger("blur");
    expect(field.element.value).toBe("#abc12380");
    await picker.setProps({ alpha: false });
    expect(field.element.value).toBe("#abc123");
    await picker.setProps({ custom: false });
    await picker.get("button").trigger("click");
    expect(picker.find('[role="listbox"]').exists()).toBe(true);
    expect(picker.find(".wl-color-picker__plane").exists()).toBe(false);
    await picker.setProps({ swatches: [] });
    expect(picker.find('[role="dialog"]').exists()).toBe(false);
    expect(picker.find("button").exists()).toBe(false);
  });

  it("emits normalized lowercase hex when a swatch is clicked", async () => {
    const wrapper = mount(WlColorPicker, {
      global,
      props: { swatches: ["#FFF", "#2E9E68"] }
    });
    await wrapper.get(".wl-color-picker__trigger").trigger("click");
    const swatches = wrapper.findAll(".wl-color-picker__sw");
    expect(swatches).toHaveLength(2);

    await swatches[0]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")![0]).toEqual(["#ffffff"]);

    await swatches[1]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")![1]).toEqual(["#2e9e68"]);
  });

  it("emits valid hex input normalized and flags invalid input without emitting", async () => {
    const wrapper = mount(WlColorPicker, { global });
    const input = wrapper.find(".wl-color-picker__hex");

    await input.setValue("#abc");
    expect(wrapper.emitted("update:modelValue")![0]).toEqual(["#aabbcc"]);
    expect(input.classes()).not.toContain("is-invalid");

    const before = wrapper.emitted("update:modelValue")!.length;
    await input.setValue("#12345");
    expect(wrapper.emitted("update:modelValue")).toHaveLength(before);
    expect(input.classes()).toContain("is-invalid");
    expect(input.attributes("aria-invalid")).toBe("true");

    await input.setValue("#A1B2C3");
    const emitted = wrapper.emitted("update:modelValue")!;
    expect(emitted[emitted.length - 1]).toEqual(["#a1b2c3"]);
    expect(input.classes()).not.toContain("is-invalid");
  });

  it("marks the swatch matching modelValue with the selected ring class", async () => {
    const wrapper = mount(WlColorPicker, {
      global,
      props: { modelValue: "#2E9E68" } // uppercase on purpose: match is normalized
    });
    await wrapper.get(".wl-color-picker__trigger").trigger("click");
    const selected = wrapper.findAll(".wl-color-picker__sw.is-selected");
    expect(selected).toHaveLength(1);
    expect(selected[0]!.attributes("aria-label")).toBe("#2e9e68");
    expect(selected[0]!.attributes("aria-selected")).toBe("true");
  });

  it("renders the default kit palette and supports size sm", async () => {
    const wrapper = mount(WlColorPicker, { global, props: { size: "sm" } });
    await wrapper.get(".wl-color-picker__trigger").trigger("click");
    expect(wrapper.findAll(".wl-color-picker__sw").length).toBeGreaterThanOrEqual(12);
    expect(wrapper.find('[data-wl="color-picker"]').attributes("data-size")).toBe("sm");
  });

  it("supports external invalid and a fully disabled state", async () => {
    const wrapper = mount(WlColorPicker, {
      global,
      props: { modelValue: "#2563eb", invalid: true, disabled: true }
    });
    const root = wrapper.find('[data-wl="color-picker"]');
    const input = wrapper.find("input");
    const trigger = wrapper.get(".wl-color-picker__trigger");
    expect(root.attributes("data-disabled")).toBe("true");
    expect(root.attributes("data-invalid")).toBe("true");
    expect(input.attributes("disabled")).toBeDefined();
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(trigger.attributes("disabled")).toBeDefined();
    await trigger.trigger("click");
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("uses roving focus and arrow navigation for swatches", async () => {
    const wrapper = mount(WlColorPicker, {
      global,
      attachTo: document.body,
      props: { swatches: ["#111111", "#222222", "#333333"] }
    });
    await wrapper.get(".wl-color-picker__trigger").trigger("click");
    const swatches = wrapper.findAll(".wl-color-picker__sw");
    expect(swatches.map((swatch) => swatch.attributes("tabindex"))).toEqual(["0", "-1", "-1"]);
    (swatches[0]!.element as HTMLButtonElement).focus();
    await swatches[0]!.trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(swatches[1]!.element);
    expect(swatches[1]!.attributes("tabindex")).toBe("0");
    await swatches[1]!.trigger("keydown", { key: "End" });
    expect(document.activeElement).toBe(swatches[2]!.element);
    wrapper.unmount();
  });

  it("clears an invalid draft without emitting and accepts the next valid swatch", async () => {
    const wrapper = mount(WlColorPicker, { global, props: { modelValue: "#112233", swatches: ["not-a-color", "#abc"] } });
    try {
      const input = wrapper.get<HTMLInputElement>(".wl-color-picker__hex");
      await input.setValue("#12");
      expect(input.attributes("aria-invalid")).toBe("true");
      await input.setValue("   ");
      expect(input.classes()).not.toContain("is-invalid");
      expect(input.attributes("aria-invalid")).toBeUndefined();
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      await wrapper.get(".wl-color-picker__trigger").trigger("click");
      await wrapper.findAll(".wl-color-picker__sw")[0]!.trigger("click");
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      await wrapper.findAll(".wl-color-picker__sw")[1]!.trigger("click");
      expect(wrapper.emitted("update:modelValue")).toEqual([["#aabbcc"]]);
      expect(input.element.value).toBe("#aabbcc");
    } finally {
      wrapper.unmount();
    }
  });

  it("wraps swatch keyboard navigation and keeps one tab stop after the palette shrinks", async () => {
    const wrapper = mount(WlColorPicker, {
      global, attachTo: document.body,
      props: { modelValue: "#333333", swatches: ["#111111", "#222222", "#333333"] }
    });
    try {
      await wrapper.get(".wl-color-picker__trigger").trigger("click");
      const swatches = wrapper.findAll(".wl-color-picker__sw");
      expect(swatches[2]!.attributes("tabindex")).toBe("0");
      (swatches[2]!.element as HTMLButtonElement).focus();
      await swatches[2]!.trigger("keydown", { key: "ArrowDown" });
      expect(document.activeElement).toBe(swatches[0]!.element);
      await swatches[0]!.trigger("keydown", { key: "ArrowLeft" });
      expect(document.activeElement).toBe(swatches[2]!.element);
      await swatches[2]!.trigger("keydown", { key: "ArrowUp" });
      expect(document.activeElement).toBe(swatches[1]!.element);
      await swatches[1]!.trigger("keydown", { key: "Home" });
      expect(document.activeElement).toBe(swatches[0]!.element);
      const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
      swatches[0]!.element.dispatchEvent(tab);
      expect(tab.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(wrapper.get(".wl-color-picker__hex").element);
      await nextTick();
      expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
      await wrapper.get(".wl-color-picker__trigger").trigger("click");
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
      await wrapper.findAll(".wl-color-picker__sw")[0]!.trigger("keydown", { key: "End" });
      await wrapper.setProps({ swatches: ["#111111", "#222222"] });
      expect(wrapper.findAll('.wl-color-picker__sw[tabindex="0"]')).toHaveLength(1);
      expect(wrapper.get('.wl-color-picker__sw[tabindex="0"]').attributes("aria-label")).toBe("#222222");
      await wrapper.setProps({ swatches: [] });
      expect(wrapper.findAll(".wl-color-picker__sw")).toHaveLength(0);
      expect(wrapper.find("input").exists()).toBe(true);
    } finally {
      wrapper.unmount();
    }
  });
});
