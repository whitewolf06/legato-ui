import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import type { GlobalMountOptions } from "../mounting-types";
import { WlConfig } from "../../src";
import {
  createWlPt,
  WlAutocomplete,
  WlCheckbox,
  WlDatePicker,
  WlMultiSelect,
  WlRadio,
  WlSelect,
  WlSwitch
} from "../../src";

const global: GlobalMountOptions = {
  plugins: [[WlConfig, { pt: createWlPt() }]]
};

const sharedAttrs = {
  id: "control-id",
  name: "control-name",
  "aria-label": "Control label",
  "aria-describedby": "control-help",
  class: "consumer-root",
  "data-consumer": "kept"
};

describe("form control native attribute routing", () => {
  it("routes Select attributes and handlers to the focusable combobox", async () => {
    const onFocus = vi.fn();
    const wrapper = mount(WlSelect<string>, {
      global,
      attrs: { ...sharedAttrs, onFocus },
      props: { options: ["One"], modelValue: null }
    });

    const root = wrapper.find('[data-wl="select"]');
    const control = wrapper.find('[role="combobox"]');
    expect(root.classes()).toContain("consumer-root");
    expect(root.attributes("data-consumer")).toBe("kept");
    expect(control.attributes("id")).toBe("control-id");
    expect(control.attributes("aria-label")).toBe("Control label");
    expect(control.attributes("aria-describedby")).toBe("control-help");
    await control.trigger("focus");
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it.each([false, true])("submits the current Select value only while enabled (initial disabled=%s)", async (disabled) => {
    const form = document.createElement("form");
    const wrapper = mount(WlSelect<string>, {
      attachTo: form,
      attrs: { name: "status" },
      props: { options: ["ok", "pending"], modelValue: "ok", disabled }
    });
    const submittedStatuses = () => new FormData(form).getAll("status");
    try {
      expect(submittedStatuses()).toEqual(disabled ? [] : ["ok"]);
      await wrapper.setProps({ disabled: true });
      expect(submittedStatuses()).toEqual([]);
      await wrapper.setProps({ modelValue: "pending" });
      expect(submittedStatuses()).toEqual([]);
      await wrapper.setProps({ disabled: false });
      expect(submittedStatuses()).toEqual(["pending"]);
    } finally {
      wrapper.unmount();
    }
  });

  it("routes MultiSelect, Autocomplete and DatePicker attrs to their inputs", async () => {
    const multi = mount(WlMultiSelect<string>, {
      global,
      attrs: sharedAttrs,
      props: { options: ["One"], modelValue: ["One"] }
    });
    const autocomplete = mount(WlAutocomplete<string, false>, {
      global,
      attrs: sharedAttrs,
      props: { suggestions: [], modelValue: "" }
    });
    const date = mount(WlDatePicker, {
      global,
      attrs: { ...sharedAttrs, required: true, readonly: true },
      props: { modelValue: null }
    });

    for (const wrapper of [multi, autocomplete, date]) {
      const input = wrapper.find("input");
      expect(input.attributes("id")).toBe("control-id");
      expect(input.attributes("name")).toBe("control-name");
      expect(input.attributes("aria-label")).toBe("Control label");
      expect(input.attributes("aria-describedby")).toBe("control-help");
      expect(wrapper.find(".consumer-root").exists()).toBe(true);
    }
    await multi.setProps({ modelValue: [] });
    const empty = multi.get('[role="combobox"]');
    expect(empty.attributes("name")).toBeUndefined();
    expect(empty.attributes("id")).toBe("control-id");
    expect(empty.attributes("aria-label")).toBe("Control label");
    expect(empty.attributes("aria-describedby")).toBe("control-help");

    expect(date.find("input").attributes("required")).toBeDefined();
    expect(date.find("input").attributes("readonly")).toBeDefined();
  });

  it("keeps root attrs on labels and native attrs on binary controls", () => {
    const checkbox = mount(WlCheckbox, {
      global,
      attrs: { ...sharedAttrs, required: true, form: "profile" },
      props: { modelValue: false }
    });
    const radio = mount(WlRadio, {
      global,
      attrs: { ...sharedAttrs, readonly: true },
      props: { value: "one", modelValue: "" }
    });
    const toggle = mount(WlSwitch, {
      global,
      attrs: { ...sharedAttrs, readonly: true },
      props: { modelValue: false, invalid: true }
    });

    for (const wrapper of [checkbox, radio, toggle]) {
      const root = wrapper.find("label");
      const input = wrapper.find("input");
      expect(root.classes()).toContain("consumer-root");
      expect(root.attributes("data-consumer")).toBe("kept");
      expect(input.attributes("id")).toBe("control-id");
      expect(input.attributes("name")).toBe("control-name");
      expect(input.attributes("aria-describedby")).toBe("control-help");
    }
    expect(checkbox.find("input").attributes("required")).toBeDefined();
    expect(checkbox.find("input").attributes("form")).toBe("profile");
    expect(radio.find("input").attributes("readonly")).toBeDefined();
    expect(toggle.find("input").attributes("readonly")).toBeDefined();
    expect(toggle.find(".wl-switch").classes()).toContain("is-invalid");
    expect(toggle.find("input").attributes("aria-invalid")).toBe("true");
  });

  it("lets consumer pt refine routed input attributes", () => {
    const wrapper = mount(WlCheckbox, {
      global,
      attrs: { id: "native-id", "aria-describedby": "native-help" },
      props: {
        modelValue: false,
        pt: { input: { "data-pt": "kept" } }
      }
    });
    const input = wrapper.find("input");
    expect(input.attributes("id")).toBe("native-id");
    expect(input.attributes("aria-describedby")).toBe("native-help");
    expect(input.attributes("data-pt")).toBe("kept");
  });
});
