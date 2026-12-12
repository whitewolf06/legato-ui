import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { WlDatePicker, type WlDatePickerPanelOptions, WlDateTimePicker } from "../../src";

describe("calendar panel geometry", () => {
  const cases: [number, WlDatePickerPanelOptions | undefined, number, number][] = [
    [160, undefined, 280, 40],
    [320, undefined, 320, 100],
    [460, undefined, 360, 150],
    [460, { maxWidth: "none" }, 460, 100],
    [460, { align: "start", maxWidth: 320 }, 320, 100],
    [180, { align: "end", minWidth: 320 }, 320, 4],
    [320, { minWidth: NaN, maxWidth: -1 }, 320, 100]
  ];
  it.each(cases)("fits a %i px field with %j", async (fieldWidth, panelOptions, width, left) => {
    const wrapper = mount(WlDatePicker, { attachTo: document.body, props: { panelOptions } });
    try {
      const field = wrapper.get(".wl-dp");
      vi.spyOn(field.element, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 60, fieldWidth, 40));
      await field.trigger("click");
      await flushPromises();
      const panel = document.querySelector<HTMLElement>(".wl-dp__panel");
      expect(panel?.style.width).toBe(width + "px");
      expect(panel?.style.left).toBe(left + "px");
    } finally {
      wrapper.unmount();
    }
  });

  it("keeps a large minimum within the viewport when used in DateTimePicker", async () => {
    const wrapper = mount(WlDateTimePicker, {
      attachTo: document.body, props: { panelOptions: { minWidth: window.innerWidth + 100 } }
    });
    try {
      await wrapper.get(".wl-dp__trigger").trigger("click");
      await flushPromises();
      const panel = document.querySelector<HTMLElement>(".wl-dp__panel");
      expect(panel?.style.left).toBe("4px");
      expect(panel?.style.width).toBe(window.innerWidth - 8 + "px");
    } finally {
      wrapper.unmount();
    }
  });
});
