import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { WlConfig, WlNavigationMenu, WlSegmented, WlTabs } from "../../src";

const items = [{ key: "a", label: "A" }, { key: "b", label: "B" }];
const options = items.map((item) => ({ label: item.label, value: item.key }));
const links = items.map((item) => ({ ...item, href: "#" + item.key }));
const settle = async (): Promise<void> => {
  await nextTick();
  await nextTick();
};

describe("active indicator", () => {
  let media: EventTarget & { matches: boolean };
  let width = 72;
  beforeEach(() => {
    width = 72;
    media = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal("matchMedia", () => media);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const second = this.textContent === "B";
      return new DOMRect(second ? 93.5 : 10, second ? 60 : 20, width, 32);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps the server markup static and preserves the selected tab", async () => {
    const html = await renderToString(createSSRApp({ render: () => h(WlTabs, {
      items, animatedIndicator: true, modelValue: "b"
    }) }));
    expect(html).toContain('aria-selected="true"');
    expect(html).not.toContain("data-wl-indicator");
    expect(html).not.toContain("--wl-indicator-x");
  });

  it("opts in without moving keyboard focus and follows vertical tabs and their pt", async () => {
    const wrapper = mount(WlTabs, { attachTo: document.body, props: {
      items, orientation: "vertical", pt: { activeBar: { "data-bar": "yes" } }
    } });
    try {
      const list = wrapper.get<HTMLElement>('[role="tablist"]');
      expect(list.attributes("data-wl-indicator")).toBeUndefined();
      await wrapper.setProps({ animatedIndicator: true });
      await settle();
      expect(list.attributes("data-wl-indicator")).toBe("ready");
      expect(wrapper.get("[data-bar]").attributes("aria-hidden")).toBe("true");
      const tabs = wrapper.findAll<HTMLButtonElement>('[role="tab"]');
      tabs[0]!.element.focus();
      await tabs[0]!.trigger("keydown", { key: "ArrowDown" });
      await settle();
      expect(document.activeElement).toBe(tabs[1]!.element);
      expect(list.attributes("data-wl-indicator")).toBe("moving");
      expect(list.element.style.getPropertyValue("--wl-indicator-y")).toBe("40px");
      await wrapper.setProps({ items: [] });
      await settle();
      expect(list.attributes("data-wl-indicator")).toBeUndefined();
    } finally { wrapper.unmount(); }
  });

  it("aligns the background in scrolled RTL content and snaps on resize or motion changes", async () => {
    const wrapper = mount(WlSegmented, { props: {
      options, animatedIndicator: true, modelValue: "b", pt: { indicator: { "data-bg": "yes" } }
    }, attrs: { dir: "rtl" } });
    try {
      await settle();
      const root = wrapper.get<HTMLElement>('[role="group"]').element;
      expect(wrapper.get("[data-bg]").attributes("aria-hidden")).toBe("true");
      expect(root.style.getPropertyValue("--wl-indicator-x")).toBe("83.5px");
      root.scrollLeft = -30;
      width = 112;
      window.dispatchEvent(new Event("resize"));
      await settle();
      expect(root.style.getPropertyValue("--wl-indicator-x")).toBe("53.5px");
      expect(root.style.getPropertyValue("--wl-indicator-width")).toBe("112px");
      expect(root.dataset.wlIndicator).toBe("ready");
      media.matches = true;
      media.dispatchEvent(new Event("change"));
      await settle();
      expect(wrapper.find("[data-bg]").exists()).toBe(false);
      expect(wrapper.get('[aria-pressed="true"]').text()).toBe("B");
      media.matches = false;
      media.dispatchEvent(new Event("change"));
      await settle();
      expect(root.dataset.wlIndicator).toBe("ready");
      await wrapper.setProps({ disabled: true });
      await settle();
      expect(root.dataset.wlIndicator).toBeUndefined();
    } finally { wrapper.unmount(); }
  });

  it("honours the application motion setting without starting observers", async () => {
    const add = vi.spyOn(media, "addEventListener");
    const wrapper = mount(WlSegmented, {
      props: { options, animatedIndicator: true, modelValue: "a" },
      global: { plugins: [[WlConfig, { motion: false }]] }
    });
    await settle();
    expect(wrapper.attributes("data-wl-indicator")).toBeUndefined();
    expect(add).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it("only tracks one top-level current link, even when a group is open", async () => {
    const active = { ...links[0]!, active: true };
    const wrapper = mount(WlNavigationMenu, { props: { animatedIndicator: true, items: [active, links[1]!] } });
    try {
      await settle();
      const list = wrapper.get("ul");
      expect(list.attributes("data-wl-indicator")).toBe("ready");
      await wrapper.setProps({ items: [active, { ...links[1]!, active: true }] });
      await settle();
      expect(list.attributes("data-wl-indicator")).toBeUndefined();
      await wrapper.setProps({ items: [{ key: "more", label: "More", children: [active] }] });
      await wrapper.get("summary").trigger("click");
      await settle();
      expect(list.attributes("data-wl-indicator")).toBeUndefined();
      expect(wrapper.get('[aria-current="page"]').text()).toBe("A");
    } finally { wrapper.unmount(); }
  });
});
