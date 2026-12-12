import { mount } from "@vue/test-utils";
import { expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { WlKbd, WlList, WlRelativeTime, WlSkipLink, WlVisuallyHidden } from "../../src";

it("renders native list markers, item slots and the empty state", async () => {
  const wrapper = mount(WlList<{ id: number }>, {
    props: { items: [{ id: 4 }, { id: 5 }], ordered: true, divided: true, itemKey: "id" },
    slots: { default: ({ item }: { item: { id: number } }) => String(item.id), empty: "No records" }
  });
  expect(wrapper.get("ol").findAll("li").map((row) => row.text())).toEqual(["4", "5"]);
  expect(wrapper.get("li[data-divider]").text()).toBe("5");
  await wrapper.setProps({ items: [] });
  expect(wrapper.text()).toBe("No records");
  wrapper.unmount();
});

it("marks the chord and keeps hidden content available", () => {
  const chord = mount(WlKbd, { props: { keys: ["Ctrl", "K"] } });
  expect(chord.findAll("kbd.wl-kbd__key")).toHaveLength(2);
  expect(chord.get('[aria-hidden="true"]').text()).toBe("+");
  const hint = mount(WlVisuallyHidden, { props: { focusable: true }, slots: { default: "<a href='#help'>Help</a>" } });
  expect(hint.attributes("data-focusable")).toBe("true");
  expect(hint.find("a").text()).toBe("Help");
  chord.unmount();
  hint.unmount();
});

it("moves focus to the destination and restores its original tab order", async () => {
  const main = document.body.appendChild(document.createElement("main"));
  main.id = "article";
  const link = mount(WlSkipLink, { attachTo: document.body, props: { target: "#article", label: "Read" } });
  await link.trigger("click");
  expect(document.activeElement).toBe(main);
  main.blur();
  expect(main.hasAttribute("tabindex")).toBe(false);
  link.unmount();
  main.remove();
});

it("renders deterministic times and cleans up timers on control changes and disposal", async () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(0);
    const wrapper = mount(WlRelativeTime, { props: { value: 0, now: 0, locale: "en", interval: 1000 } });
    expect(await renderToString(wrapper.vm.$.vnode)).toContain("now");
    expect(vi.getTimerCount()).toBe(0);
    await wrapper.setProps({ now: undefined });
    vi.advanceTimersByTime(2000);
    await nextTick();
    expect(wrapper.text()).toBe("2 seconds ago");
    await wrapper.setProps({ interval: 0 });
    expect(vi.getTimerCount()).toBe(0);
    await wrapper.setProps({ interval: 1000 });
    wrapper.unmount();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
