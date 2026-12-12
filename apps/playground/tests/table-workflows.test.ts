import type { Plugin } from "vue";
import { mount } from "@vue/test-utils";
import { afterEach, expect, it, vi } from "vitest";
import Records from "../src/design-system/table-examples/Records.vue";
import Selection from "../src/design-system/table-examples/Selection.vue";
import Server from "../src/design-system/table-examples/Server.vue";
import { playgroundI18n } from "../src/i18n";

const global = { plugins: [playgroundI18n as unknown as Plugin] };
afterEach(() => vi.useRealTimers());

it("keeps a small first example and selection keyed by order ID after sorting", async () => {
  const basic = mount(Records, { global });
  expect(basic.findAll("tbody tr")).toHaveLength(3);
  basic.unmount();
  const selection = mount(Selection, { global });
  await selection.findAll(".wl-table__sort")[1]!.trigger("click");
  expect(selection.get("tbody tr").text()).toContain("103");
  expect(selection.get('[aria-selected="true"]').text()).toContain("102");
  selection.unmount();
});

it("cancels a page change, keeps data on failure, retries and aborts on unmount", async () => {
  vi.useFakeTimers();
  const page = mount(Server, { global });
  const actions = () => page.findAll("button");
  await actions()[0]!.trigger("click");
  await actions()[2]!.trigger("click");
  await vi.advanceTimersByTimeAsync(1100);
  expect(page.get("tbody").text()).toContain("80");
  expect(page.get('[role="status"]').text()).not.toBe("");
  await actions()[1]!.trigger("click");
  await vi.advanceTimersByTimeAsync(1100);
  expect(page.get("tbody").text()).toContain("80");
  expect(page.get('[role="status"]').text()).not.toBe("");
  await actions()[0]!.trigger("click");
  await vi.advanceTimersByTimeAsync(1100);
  expect(page.get("tbody").text()).toContain("160");
  expect(page.get('[role="status"]').text()).toBe("");
  await actions()[0]!.trigger("click");
  page.unmount();
  expect(vi.getTimerCount()).toBe(0);
});
