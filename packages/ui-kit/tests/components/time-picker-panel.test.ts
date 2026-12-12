import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { WlConfig, wlLocaleRu, WlTimePicker } from "../../src";
import { createTimeAvailability } from "../../src/utils/timeAvailability";

enableAutoUnmount(afterEach);
afterEach(() => {
  document.body.innerHTML = "";
});

describe("available times", () => {
  it("counts an uneven step across midnight from the actual minimum", () => {
    const times = createTimeAvailability("23:59:55", "00:00:40", undefined, 17);
    expect(times.accepts("23:59:55")).toBe(true);
    expect(times.accepts("00:00:00")).toBe(false);
    expect(times.nearest(0, 0, 59)).toBe(12);
    expect(times.accepts("00:00:29")).toBe(true);
    expect(times.nearest(60, 60, 119)).toBeNull();
  });

  it("intersects intervals with the permitted step without enumerating a day", () => {
    const times = createTimeAvailability("09:00", "17:00", [
      { start: "10:01", end: "11:59" }, { start: "16:00", end: "18:00" }
    ], 900);
    expect(times.nearest(0)).toBe(10 * 3600 + 900);
    expect(times.accepts("10:01")).toBe(false);
    expect(times.nearest(12 * 3600, 12 * 3600, 13 * 3600)).toBeNull();
    expect(times.nearest(18 * 3600)).toBe(17 * 3600);
    expect(createTimeAvailability(undefined, undefined, [], "any").nearest(42)).toBeNull();
  });
});

describe("WlTimePicker panel", () => {
  it("uses the same labelled panel for both triggers, cancels a draft and restores focus", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const wrapper = mount(WlTimePicker, {
      attachTo: form, attrs: { name: "start" }, props: { modelValue: "10:30", motion: false, step: 900 },
      global: { plugins: [[WlConfig, { locale: wlLocaleRu }]] }
    });
    const input = wrapper.get("input");
    const button = wrapper.get("button");
    await input.trigger("click");
    await flushPromises();
    const panel = document.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(panel.getAttribute("aria-label")).toBe("Выбрать время");
    expect(button.attributes("aria-controls")).toBe(panel.id);
    expect(input.attributes("aria-controls")).toBe(panel.id);
    const minutes = panel.querySelector('[aria-label="Минуты"]')!;
    const options = minutes.querySelectorAll<HTMLButtonElement>('[role="option"]');
    expect([...options].map((item) => item.textContent)).toEqual(["00", "15", "30", "45"]);
    options[3]!.click();
    await nextTick();
    expect(new FormData(form).get("start")).toBe("10:30");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await flushPromises();
    expect(document.activeElement).toBe(input.element);
    expect(button.attributes("aria-expanded")).toBe("false");
    await button.trigger("click");
    await flushPromises();
    expect(document.querySelector('[role="dialog"]')?.id).toBe(panel.id);
    expect(document.querySelector('[aria-label="Минуты"] [aria-selected="true"]')?.textContent).toBe("30");
    await button.trigger("click");
    expect(button.attributes("aria-expanded")).toBe("false");
  });

  it("offers aligned seconds, handles AM/PM, and applies only on confirmation", async () => {
    const wrapper = mount(WlTimePicker, {
      attachTo: document.body, props: { modelValue: "00:00:05", minTime: "00:00:05", hourFormat: 12, step: 15, motion: false }
    });
    await wrapper.get("button").trigger("click");
    await flushPromises();
    const seconds = document.querySelector('[aria-label="Seconds"]')!;
    const options = seconds.querySelectorAll<HTMLButtonElement>('[role="option"]');
    expect([...options].map((item) => item.textContent)).toEqual(["05", "20", "35", "50"]);
    options[1]!.click();
    document.querySelectorAll<HTMLButtonElement>(".wl-time-picker__period")[1]!.click();
    await nextTick();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    document.querySelector<HTMLButtonElement>(".wl-time-picker__footer button:last-child")!.click();
    await flushPromises();
    expect(wrapper.emitted("update:modelValue")).toEqual([["12:00:20"]]);
    expect(document.activeElement).toBe(wrapper.get("input").element);
  });

  it("keeps an empty availability set, readonly and disabled states non-editable", async () => {
    const wrapper = mount(WlTimePicker, { attachTo: document.body, props: { allowedIntervals: [], motion: false } });
    await wrapper.get("button").trigger("click");
    await flushPromises();
    expect(document.querySelector('[role="dialog"] [role="status"]')?.textContent).toBe("No options");
    expect(document.querySelector('[role="option"]')).toBeNull();
    await wrapper.setProps({ disabled: true });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    const locked = mount(WlTimePicker, { attachTo: document.body, attrs: { readonly: true } });
    await locked.get("input").trigger("keydown", { key: "ArrowDown", altKey: true });
    expect(locked.get("button").element.disabled).toBe(true);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("follows the active option across bounded columns and commits the draft only on Enter", async () => {
    const wrapper = mount(WlTimePicker, {
      attachTo: document.body,
      props: { modelValue: "08:35", minTime: "08:30", maxTime: "10:20", step: 300, hourFormat: 24, motion: false }
    });
    const input = wrapper.get("input");
    await input.trigger("keydown", { key: "ArrowDown", altKey: true });
    await flushPromises();
    const hours = document.querySelector<HTMLElement>('[aria-label="Hours"]')!;
    const minutes = document.querySelector<HTMLElement>('[aria-label="Minutes"]')!;
    function activeOption(column: HTMLElement) {
      const selected = column.querySelector('[aria-selected="true"]')!;
      expect(column.getAttribute("aria-activedescendant")).toBe(selected.id);
      return selected.textContent;
    }
    async function press(key: string) {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      document.activeElement!.dispatchEvent(event);
      await nextTick();
      return event.defaultPrevented;
    }

    expect(document.activeElement).toBe(hours);
    expect(await press("ArrowLeft")).toBe(true);
    expect(document.activeElement).toBe(hours);
    await press("End");
    expect(activeOption(hours)).toBe("10");
    expect(activeOption(minutes)).toBe("20");
    await press("ArrowRight");
    expect(document.activeElement).toBe(minutes);
    await press("PageUp");
    expect(activeOption(minutes)).toBe("00");
    await press("ArrowUp");
    expect(activeOption(minutes)).toBe("00");
    await press("PageDown");
    expect(activeOption(minutes)).toBe("20");
    await press("Home");
    await press("ArrowDown");
    expect(activeOption(minutes)).toBe("05");
    expect(await press("Tab")).toBe(false);
    expect(input.element.value).toBe("08:35");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(await press("Enter")).toBe(true);
    await flushPromises();
    expect(wrapper.emitted("update:modelValue")).toEqual([["10:05"]]);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(input.element);
  });

  it("reconciles an open draft with changed intervals and allows clearing an unavailable time", async () => {
    const wrapper = mount(WlTimePicker, {
      attachTo: document.body, props: { modelValue: "09:30", hourFormat: 24, step: 900, motion: false }
    });
    await wrapper.get("input").trigger("keydown", { key: "F4" });
    await flushPromises();
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    const [clear, apply] = dialog.querySelectorAll<HTMLButtonElement>(".wl-time-picker__footer button");
    await wrapper.setProps({ allowedIntervals: [{ start: "10:01", end: "10:14" }] });
    expect(dialog.querySelector('[role="status"]')?.textContent).toBe("No options");
    expect(apply!.disabled).toBe(true);
    await wrapper.setProps({ allowedIntervals: [{ start: "10:01", end: "10:15" }] });
    expect(dialog.querySelector(".wl-time-picker__preview")?.textContent).toBe("10:15");
    expect(apply!.disabled).toBe(false);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    await wrapper.setProps({ allowedIntervals: [] });
    clear!.click();
    await flushPromises();
    expect(wrapper.emitted("update:modelValue")).toEqual([[null]]);
    expect(document.activeElement).toBe(wrapper.get("input").element);
  });

  it("dismisses the panel on Tab from the input or when focus leaves a draft", async () => {
    const wrapper = mount(WlTimePicker, {
      attachTo: document.body, props: { modelValue: "12:00", hourFormat: 24, motion: false }
    });
    const outside = document.body.appendChild(document.createElement("button"));
    const input = wrapper.get("input");
    await input.trigger("click");
    await input.trigger("keydown", { key: "Tab" });
    expect(wrapper.get("button").attributes("aria-expanded")).toBe("false");
    await wrapper.get("button").trigger("click");
    await flushPromises();
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    await nextTick();
    outside.focus();
    await flushPromises();
    expect(document.activeElement).toBe(outside);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });
});
