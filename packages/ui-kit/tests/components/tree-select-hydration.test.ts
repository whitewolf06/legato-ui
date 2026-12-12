import { expect, it, onTestFinished, vi } from "vitest";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString, type SSRContext } from "vue/server-renderer";
import { type WlTreeNode, WlTreeSelect } from "../../src";

const nodes: readonly WlTreeNode[] = [
  { key: "materials", label: "Materials", children: [
    { key: "draft", label: "Draft" },
    { key: "design", label: "Design" }
  ] },
  { key: "archive", label: "Archive", disabled: true },
  { key: "public", label: "Public" }
];

// Keep this SSR test independent of the vnode transforms installed by test-utils.mount.
it("hydrates multiple pickers and preserves each server marker in the related panel ID", async () => {
  const view = { render: () => h("div", [
    h(WlTreeSelect, { nodes, id: "source", modelValue: "draft" }),
    h(WlTreeSelect, { nodes, id: "destination", modelValue: "design" })
  ]) };
  const host = document.createElement("div");
  const context: SSRContext = {};
  host.innerHTML = await renderToString(createSSRApp(view), context);
  document.body.insertAdjacentHTML("beforeend", context.teleports?.body ?? "");
  document.body.append(host);
  const markers = [...host.querySelectorAll("[data-wl-uid]")].map((element) => element.getAttribute("data-wl-uid"));
  expect(markers).toHaveLength(2);
  expect(new Set(markers).size).toBe(2);
  const app = createSSRApp(view);
  const warn = vi.spyOn(console, "warn");
  const error = vi.spyOn(console, "error");
  onTestFinished(() => {
    app.unmount();
    document.body.replaceChildren();
    warn.mockRestore();
    error.mockRestore();
  });
  app.mount(host);
  const destination = host.querySelector<HTMLButtonElement>("#destination")!;
  destination.click();
  await nextTick();
  expect(destination.getAttribute("aria-controls")).toBe(`wl-tree-select-${markers[1]}-panel`);
  expect(document.getElementById(destination.getAttribute("aria-controls")!)?.getAttribute("role")).toBe("tree");
  expect(warn).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});
