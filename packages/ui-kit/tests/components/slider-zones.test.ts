import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { WlSlider, type WlSliderZone } from "../../src";

enableAutoUnmount(afterEach);

const zones = [
  { start: 0, end: 25, label: "Low" },
  { start: 25, end: 75, label: "Normal", tone: "success" },
  { start: 75, end: 100, label: "High", tone: "warning" }
] as const satisfies readonly WlSliderZone[];

describe("WlSlider scale zones", () => {
  it("announces the new zone at a shared boundary without changing native step or form data", async () => {
    const form = document.createElement("form");
    const wrapper = mount(WlSlider, {
      attachTo: form, attrs: { name: "load", "aria-describedby": "hint" },
      props: { zones, modelValue: 20, step: 5, marks: [0, 100], ariaLabel: "Load" }
    });
    const input = wrapper.get<HTMLInputElement>("input");
    expect(input.attributes("aria-valuetext")).toBe("20, Low");
    expect(input.attributes("aria-describedby")).toBe("hint");
    expect(input.attributes("step")).toBe("5");
    expect(wrapper.get(".wl-slider__marks").attributes("aria-hidden")).toBe("true");
    expect(wrapper.findAll("li").map((label) => label.text())).toEqual(["Low (0–25)", "Normal (25–75)", "High (75–100)"]);
    await input.setValue("25");
    expect(wrapper.emitted("update:modelValue")).toEqual([[25]]);
    expect(input.attributes("aria-valuetext")).toBe("25, Normal");
    expect(wrapper.get("li[data-active]").text()).toBe("Normal (25–75)");
    expect(new FormData(form).getAll("load")).toEqual(["25"]);
  });

  it("describes each handle separately including the upper limit and respects explicit value text", async () => {
    const wrapper = mount(WlSlider, {
      props: { range: true, modelValue: [25, 100], zones, startLabel: "From", endLabel: "To" }
    });
    const handles = wrapper.findAll("input");
    const text = () => handles.map((handle) => handle.attributes("aria-valuetext"));
    expect(text()).toEqual(["25, Normal", "100, High"]);
    expect(wrapper.findAll("li[data-active]")).toHaveLength(2);
    await wrapper.setProps({ modelValue: [75, 80] });
    expect(text()).toEqual(["75, High", "80, High"]);
    expect(wrapper.findAll("li[data-active]")).toHaveLength(1);
    await wrapper.setProps({ ariaValueText: (value: number, index: 0 | 1) => `${index ? "To" : "From"} ${value}%` });
    expect(text()).toEqual(["From 75%", "To 80%"]);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("clips a copy to the configured domain, ignores invalid overlaps and leaves gaps adjustable", async () => {
    const inputZones = Object.freeze([
      { start: 15, end: 40, label: "Boost" },
      { start: 7, end: 10, label: "Overlap" },
      { start: -15, end: 8, label: "  Low  " },
      { start: NaN, end: 9, label: "Invalid" },
      { start: -Infinity, end: Infinity, label: "Unbounded" },
      { start: 10, end: 8, label: "Reversed" },
      { start: 12, end: 12, label: "Point" },
      { start: 8, end: 14, label: "  " }
    ]);
    const wrapper = mount(WlSlider, { props: {
      modelValue: 8, min: 0, max: 20, zones: inputZones,
      pt: { zones: { id: "scale" }, zone: { class: "segment" }, legend: { id: "key" }, zoneLabel: { class: "note" } }
    } });
    const input = wrapper.get<HTMLInputElement>("input");
    expect(wrapper.findAll("#key .note").map((row) => row.text())).toEqual(["Low (0–8)", "Boost (15–20)"]);
    expect(wrapper.findAll<HTMLElement>("#scale .segment").map(({ element }) => [element.style.left, element.style.width]))
      .toEqual([["0%", "40%"], ["75%", "25%"]]);
    expect(inputZones[0]?.end).toBe(40);
    expect(input.attributes("aria-valuetext")).toBeUndefined();
    await input.setValue("10");
    expect(wrapper.emitted("update:modelValue")).toEqual([[10]]);
    await wrapper.setProps({ zones: [] });
    expect(wrapper.find("ul").exists()).toBe(false);
    expect(wrapper.get("input").element).toBe(input.element);
  });
});
