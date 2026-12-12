import { expect, it, onTestFinished, vi } from "vitest";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString, type SSRContext } from "vue/server-renderer";
import { WlDateTimePicker, WlRelativeTime, WlSplitter, WlTreeTable } from "../../src";

it("hydrates repeated controls, reference times and the first tree window without changing IDs", async () => {
  const files = Array.from({ length: 120 }, (_, id) => ({ id, name: "Folder " + id }));
  const view = { render: () => h("section", [
    h(WlSplitter), h(WlSplitter),
    h(WlDateTimePicker, { modelValue: "2026-08-12T10:30" }), h(WlDateTimePicker),
    h(WlRelativeTime, { value: 0, now: 60000, locale: "en" }),
    h(WlRelativeTime, { value: 0, interval: 0 }),
    h(WlTreeTable<(typeof files)[number]>, {
      value: files, columns: [{ key: "name", label: "Name" }], rowKey: "id", virtual: true, height: 200
    })
  ]) };
  const context: SSRContext = {};
  const host = document.body.appendChild(document.createElement("div"));
  const warn = vi.spyOn(console, "warn");
  const error = vi.spyOn(console, "error");
  const app = createSSRApp(view);
  onTestFinished(() => {
    app.unmount();
    document.body.replaceChildren();
    warn.mockRestore();
    error.mockRestore();
  });
  host.innerHTML = await renderToString(createSSRApp(view), context);
  document.body.insertAdjacentHTML("beforeend", context.teleports?.body ?? "");
  const ids = () => [...host.querySelectorAll("[id]")].map((element) => element.id);
  const before = ids();
  expect(before.length).toBeGreaterThanOrEqual(2);
  expect(new Set(before).size).toBe(before.length);
  expect(host.querySelectorAll("time")[1]?.textContent).toBe("1970-01-01T00:00:00.000Z");
  const firstWindow = host.querySelectorAll("[data-row-index]").length;
  expect(firstWindow).toBeLessThan(20);
  app.mount(host);
  await nextTick();
  expect(ids()).toEqual(before);
  expect(host.querySelectorAll("[data-row-index]")).toHaveLength(firstWindow);
  expect(host.querySelectorAll("time")[0]?.textContent).toBe("1 minute ago");
  for (const handle of host.querySelectorAll('[role="separator"]')) {
    expect(document.getElementById(handle.getAttribute("aria-controls")!)).not.toBeNull();
  }
  expect(warn).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});
