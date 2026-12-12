import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { nextTick, reactive } from "vue";
import { WlAutocomplete, WlCheckboxGroup, WlMultiSelect, WlRadioGroup, WlSelect } from "../../src";
import { createWlSelectionIndex, toggleWlSelection } from "../../src/utils";

const options = [{ id: 0, label: "London" }, { id: 1, label: "Rome" }];
const london = reactive(options[0]!);

describe("keyed selection", () => {
  it("preserves Object.is and never mutates inputs", () => {
    const current = Object.freeze([NaN, -0]);
    const index = createWlSelectionIndex(current);
    expect(index.has(0)).toBe(false);
    expect(index.has(NaN)).toBe(true);
    expect(toggleWlSelection(current, [0, 0, NaN])).toEqual([NaN, -0, 0]);
    expect(toggleWlSelection(current, [NaN])).toEqual([-0]);
    expect(createWlSelectionIndex(options).has({ ...london })).toBe(false);
  });

  it("reads keys a linear number of times and keeps outside selections", () => {
    const group = Array.from({ length: 10000 }, (_, id) => ({ id }));
    const outside = { id: -1 };
    const key = vi.fn((item: { id: number }) => item.id);
    const chosen = toggleWlSelection([outside, { id: 0 }], group, key);
    expect(chosen).toHaveLength(10001);
    expect(key.mock.calls.length).toBeLessThan(4 * group.length);
    key.mockClear();
    expect(toggleWlSelection(chosen, group, key)).toEqual([outside]);
    expect(key.mock.calls.length).toBeLessThan(7 * group.length);
  });

  it("matches raw options against reactive models in all five controls", async () => {
    const select = mount(WlSelect, { props: { options, optionValue: undefined, modelValue: london, optionLabel: "label" } });
    expect(select.text()).toContain("London");
    select.unmount();
    const radio = mount(WlRadioGroup, { props: { options, optionValue: undefined, modelValue: london } });
    expect(radio.get<HTMLInputElement>("input").element.checked).toBe(true);
    radio.unmount();
    const checks = mount(WlCheckboxGroup, { props: { options, optionValue: undefined, modelValue: [london] } });
    await checks.get("input").setValue(false);
    expect(checks.emitted("update:modelValue")).toEqual([[[]]]);
    checks.unmount();
    const multi = mount(WlMultiSelect, { props: { options, optionValue: undefined, modelValue: [london] }, attachTo: document.body });
    await multi.get('[role="combobox"]').trigger("click");
    document.querySelector<HTMLElement>('[role="option"]')!.click();
    expect(multi.emitted("update:modelValue")).toEqual([[[]]]);
    multi.unmount();
    const auto = mount(WlAutocomplete, {
      props: { suggestions: options, modelValue: [london], multiple: true, minLength: 0 },
      attachTo: document.body
    });
    await auto.get("input").setValue("L");
    await nextTick();
    expect(document.querySelector('[role="option"]')?.getAttribute("aria-selected")).toBe("true");
    auto.unmount();
  });

  it("repeats primitive values in the associated form only in values mode", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "people";
    const wrapper = mount(WlMultiSelect, {
      props: { options, optionValue: "id", modelValue: [0, 1], maxSelectedLabels: 1 },
      attrs: { name: "city", form: form.id }, attachTo: document.body
    });
    const entries = () => new FormData(form).getAll("city");
    expect(entries()).toEqual([wrapper.get<HTMLInputElement>("input").element.value]);
    await wrapper.setProps({ formValueMode: "values" });
    expect(entries()).toEqual(["0", "1"]);
    await wrapper.setProps({ disabled: true });
    expect(entries()).toEqual([]);
    await wrapper.setProps({ disabled: false, modelValue: [] });
    expect(entries()).toEqual([]);
    await wrapper.setProps({ formValueMode: "label", placeholder: "Choose a city" });
    expect(entries()).toEqual([]);
    await wrapper.setProps({ modelValue: [0, 1], disabled: true });
    expect(entries()).toEqual([]);
    wrapper.unmount();
    form.remove();
  });
});
