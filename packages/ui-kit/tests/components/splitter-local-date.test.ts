import { mount } from "@vue/test-utils";
import { expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { WlDateTimePicker, WlSplitter, WlTimePicker } from "../../src";

it("adjusts a single separator by axis, percentage bounds and pointer capture", async () => {
  const wrapper = mount(WlSplitter, { props: { min: 20, max: 80, step: 5 } });
  const grip = wrapper.get<HTMLElement>('[role="separator"]');
  expect(grip.attributes("aria-controls")).toBe(wrapper.get(".wl-splitter__first").attributes("id"));
  await grip.trigger("keydown", { key: "ArrowRight" });
  expect(grip.attributes("aria-valuenow")).toBe("55");
  await grip.trigger("keydown", { key: "Home" });
  expect(grip.attributes("aria-valuenow")).toBe("20");
  await grip.trigger("keydown", { key: "End" });
  expect(grip.attributes("aria-valuenow")).toBe("80");
  await wrapper.setProps({ orientation: "vertical" });
  expect(grip.attributes("aria-orientation")).toBe("horizontal");
  Object.defineProperty(wrapper.element, "clientHeight", { value: 200 });
  const capture = vi.fn();
  Object.defineProperty(grip.element, "setPointerCapture", { value: capture });
  await grip.trigger("pointerdown", { pointerId: 4, button: 0, clientY: 130 });
  expect(capture).toHaveBeenCalledWith(4);
  await grip.trigger("pointermove", { pointerId: 4, clientY: 90 });
  expect(grip.attributes("aria-valuenow")).toBe("60");
  await grip.trigger("pointercancel", { pointerId: 4 });
  expect(grip.attributes("aria-valuenow")).toBe("80");
  await wrapper.setProps({ disabled: true });
  await grip.trigger("keydown", { key: "Home" });
  expect(grip.attributes("aria-valuenow")).toBe("80");
  wrapper.unmount();
});

it("keeps nested separators and their controls independent", async () => {
  const outer = mount(WlSplitter, { slots: { second: WlSplitter } });
  const grips = outer.findAll('[role="separator"]');
  await grips[1]!.trigger("keydown", { key: "ArrowLeft" });
  expect(grips.map((grip) => grip.attributes("aria-valuenow"))).toEqual(["50", "49"]);
  expect(grips[1]!.attributes("aria-controls")).not.toBe(grips[0]!.attributes("aria-controls"));
  outer.unmount();
});

it("retains partial values and submits only a valid combined wall time", async () => {
  const form = document.body.appendChild(document.createElement("form"));
  const wrapper = mount(WlDateTimePicker, {
    attachTo: form,
    props: { name: "start", min: "2026-04-05T09:00", max: "2026-04-07T12:00", disabledDates: ["2026-04-06"], step: 15 }
  });
  const entries = () => new FormData(form).getAll("start");
  const date = wrapper.getComponent({ name: "WlDatePicker" });
  const time = wrapper.getComponent(WlTimePicker);
  date.vm.$emit("update:modelValue", "2026-04-05");
  await nextTick();
  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  expect(entries()).toEqual([]);
  expect(time.props("minTime")).toBe("09:00");
  await wrapper.get('input[type="time"]').setValue("09:00:15");
  expect(entries()).toEqual(["2026-04-05T09:00:15"]);
  date.vm.$emit("update:modelValue", "2026-04-06");
  await nextTick();
  expect(entries()).toEqual([]);
  date.vm.$emit("update:modelValue", "2026-04-07");
  await nextTick();
  expect(time.props("maxTime")).toBe("12:00");
  time.vm.$emit("update:modelValue", "12:00:15");
  await nextTick();
  expect(entries()).toEqual([]);
  time.vm.$emit("update:modelValue", null);
  await nextTick();
  expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([null]);
  expect(date.props("modelValue")).toBeNull();
  wrapper.unmount();
  form.remove();
});

it("renders minute precision without changing the calendar day", async () => {
  const wrapper = mount(WlDateTimePicker, { props: { name: "end", modelValue: "2026-01-01T00:01" } });
  expect(wrapper.get<HTMLInputElement>('input[type="hidden"]').element.value).toBe("2026-01-01T00:01");
  await wrapper.setProps({ disabled: true });
  expect(wrapper.get<HTMLInputElement>('input[type="time"]').element.disabled).toBe(true);
  wrapper.unmount();
});
