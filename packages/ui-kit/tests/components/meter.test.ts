import { mount } from "@vue/test-utils";
import { expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { WlMeter } from "../../src";

it("distinguishes zero from missing data and invalid scales", async () => {
  const wrapper = mount(WlMeter, { props: { label: "Disk", value: 0, emptyText: "Offline" } });
  expect(wrapper.attributes("role")).toBe("meter");
  expect(wrapper.attributes("aria-valuenow")).toBe("0");
  expect(wrapper.find(".wl-meter__arc").exists()).toBe(false);
  for (const props of [{ value: null }, { value: NaN }, { value: 50, min: 100 }]) {
    await wrapper.setProps(props);
    expect(wrapper.attributes("role")).toBe("group");
    expect(wrapper.attributes("aria-valuenow")).toBeUndefined();
    expect(wrapper.text()).toContain("Offline");
  }
});

it("clamps readings, finds the highest inclusive threshold and exposes its text", async () => {
  const wrapper = mount(WlMeter, { props: {
    label: "CPU", min: 20, max: 80, value: 50, unit: "%", status: "Last hour", ticks: 4,
    thresholds: [{ from: 70, label: "High", tone: "danger" }, { from: 50, label: "Warm" }],
    pt: { arc: { "data-series": "cpu" } }
  } });
  expect(wrapper.get('[data-series="cpu"]').attributes("stroke-dasharray")).toBe("50 100");
  expect(wrapper.attributes("aria-valuetext")).toBe("50 %, Warm · Last hour");
  expect(wrapper.findAll(".wl-meter__ticks path")).toHaveLength(5);
  await wrapper.setProps({ value: 95, ticks: 0 });
  expect(wrapper.attributes("aria-valuenow")).toBe("80");
  expect(wrapper.attributes("data-tone")).toBe("danger");
  expect(wrapper.find(".wl-meter__ticks").exists()).toBe(false);
});

it("hydrates repeated gradients without aliasing or changing the ID", async () => {
  const app = () => createSSRApp({
    render: () => h("section", [20, 75].map((value) => h(WlMeter, { label: "Load", value, gradient: ["red", "blue"] })))
  });
  const host = document.createElement("div");
  host.innerHTML = await renderToString(app());
  const ids = () => [...host.querySelectorAll("linearGradient")].map((node) => node.id);
  const before = ids();
  expect(new Set(before).size).toBe(2);
  const client = app();
  client.mount(host);
  expect(ids()).toEqual(before);
  expect([...host.querySelectorAll(".wl-meter__arc")].map((node) => node.getAttribute("stroke")))
    .toEqual(before.map((id) => `url(#${id})`));
  client.unmount();
});
