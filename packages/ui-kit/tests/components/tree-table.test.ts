import { mount } from "@vue/test-utils";
import { expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { WlTreeTable } from "../../src";

interface FileRow { id: number; name: string; files?: readonly FileRow[] }
const value: FileRow[] = [{ id: 1, name: "Docs", files: [{ id: 2, name: "Guide" }] }, { id: 3, name: "Archive" }];
const props = { value, columns: [{ key: "name", label: "Name" }], rowKey: "id", children: "files", selectionMode: "multiple" } as const;

it("retains independent descendant selection and restores focus after external collapse", async () => {
  const wrapper = mount(WlTreeTable<FileRow>, { props: { ...props, expandedKeys: [1] }, attachTo: document.body });
  const row = (position: number) => wrapper.get<HTMLElement>(`[data-row-index="${position}"]`);
  row(0).element.focus();
  await row(0).trigger("keydown", { key: "ArrowRight" });
  await nextTick();
  expect(document.activeElement).toBe(row(1).element);
  await row(1).trigger("keydown", { key: " " });
  expect(wrapper.emitted("update:selection")).toEqual([[[2]]]);
  await wrapper.setProps({ expandedKeys: [] });
  await nextTick();
  expect(document.activeElement).toBe(row(0).element);
  expect(row(1).text()).toBe("Archive");
  await row(0).trigger("keydown", { key: "ArrowRight" });
  expect(row(1).attributes("aria-selected")).toBe("true");
  expect(row(0).attributes("aria-selected")).toBe("false");
  await row(0).get("input").setValue(true);
  expect(wrapper.emitted("update:selection")?.at(-1)).toEqual([[2, 1]]);
  await row(0).get("button").trigger("click");
  expect(wrapper.emitted("update:expandedKeys")?.at(-1)).toEqual([[]]);
  wrapper.unmount();
});

it("moves focus beyond the window without resolving the tree again", async () => {
  const children = vi.fn((row: FileRow) => row.files);
  const files = Array.from({ length: 10000 }, (_, i) => ({ id: i + 2, name: String(i) }));
  const wrapper = mount(WlTreeTable<FileRow>, { props: {
    ...props, value: [{ id: 1, name: "Folder", files }], children,
    virtual: { rowHeight: 32 }, height: 200, expandedKeys: [1]
  }, attachTo: document.body });
  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("10002");
  expect(wrapper.findAll("[data-row-index]").length).toBeLessThan(20);
  const visits = children.mock.calls.length;
  await wrapper.get('[data-row-index="0"]').trigger("keydown", { key: "End" });
  await nextTick();
  expect(document.activeElement).toBe(wrapper.get('[data-row-index="10000"]').element);
  expect(children).toHaveBeenCalledTimes(visits);
  await wrapper.get('[data-row-index="10000"]').trigger("keydown", { key: "ArrowLeft" });
  await nextTick();
  expect(document.activeElement).toBe(wrapper.get('[data-row-index="0"]').element);
  wrapper.unmount();
});

it("exposes loading, empty, expansion and typed field slots", async () => {
  const wrapper = mount(WlTreeTable<FileRow>, {
    props, slots: { empty: "Nothing", loading: "Waiting", expansion: "Open",
      "cell-name": ({ row }: { row: FileRow }) => row.name.toUpperCase() }
  });
  expect(wrapper.get("button").text()).toBe("Open");
  expect(wrapper.text()).toContain("DOCS");
  await wrapper.setProps({ value: [] });
  expect(wrapper.text()).toContain("Nothing");
  await wrapper.setProps({ loading: true });
  expect(wrapper.text()).toContain("Waiting");
  wrapper.unmount();
});
