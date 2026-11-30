import { mount } from "@vue/test-utils";
import { expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import type { WlDataTableSortFn } from "../../src";
import { WlDataTable, WlVirtualList } from "../../src";

interface Row { id: number; label: string }
const rows: Row[] = Array.from({ length: 10000 }, (_, id) => ({ id, label: `Record ${id}` }));

it("renders list positions for the full collection and scrolls by exposed index", async () => {
  const wrapper = mount(WlVirtualList<Row>, {
    props: { items: rows, itemHeight: 32, height: 160, itemKey: "id", ariaLabel: "Records" },
    slots: { default: ({ item }: { item: Row }) => item.label }
  });
  expect(wrapper.findAll('[role="listitem"]').length).toBeLessThan(20);
  expect(wrapper.get('[role="listitem"]').attributes("aria-setsize")).toBe("10000");
  const expose = wrapper.vm as unknown as { scrollToIndex(index: number): void };
  expose.scrollToIndex(9999);
  await nextTick();
  expect(wrapper.get('[aria-posinset="10000"]').text()).toBe("Record 9999");
  wrapper.unmount();
});

it("renders a bounded table, supports sorting and represents expansion as a separate row", async () => {
  const wrapper = mount(WlDataTable<Row>, {
    props: {
      value: rows, columns: [{ key: "id", label: "ID", sortable: true, pinned: "start" }, { key: "label", label: "Label", sortable: true }],
      rowKey: "id", multiSort: true, selectionMode: "multiple", virtual: true, resizableColumns: true,
      pt: { table: { "aria-label": "Records" } }
    },
    slots: { expansion: ({ row }: { row: Row }) => h("p", `Details ${row.id}`) }
  });
  expect(wrapper.findAll("[data-row-index]").length).toBeLessThan(20);
  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("10001");
  expect(wrapper.get("table").attributes("aria-label")).toBe("Records");
  await wrapper.get(".wl-table__expand").trigger("click");
  expect(wrapper.emitted("update:expanded")).toEqual([[[0]]]);
  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("10002");
  expect(wrapper.get(".wl-table__expansion").attributes("aria-rowindex")).toBe("3");
  expect(wrapper.get(".wl-data-table__expansion-content").text()).toBe("Details 0");
  await wrapper.get(".wl-table__selection input").trigger("change");
  expect((wrapper.emitted("update:selection")?.[0]?.[0] as number[]).length).toBe(10000);
  for (const button of wrapper.findAll(".wl-table__sort")) await button.trigger("click");
  expect(wrapper.emitted("update:sort")?.at(-1)).toEqual([[{ key: "id", direction: "asc" }, { key: "label", direction: "asc" }]]);
  const firstSort = wrapper.get(".wl-table__sort");
  await firstSort.trigger("click");
  expect(wrapper.get("th[aria-sort]").attributes("aria-sort")).toBe("descending");
  await firstSort.trigger("click");
  expect(wrapper.emitted("update:sort")?.at(-1)).toEqual([[{ key: "label", direction: "asc" }]]);
  await wrapper.get(".wl-data-table__resize").trigger("keydown", { key: "Home" });
  expect(wrapper.emitted("update:columnWidths")).toEqual([[{ id: 64 }]]);
  expect(wrapper.emitted("rowClick")).toBeUndefined();
  (wrapper.vm as unknown as { scrollToRow(index: number): void }).scrollToRow(9999);
  await nextTick();
  expect(wrapper.get('[data-row-index="9999"]').attributes("aria-rowindex")).toBe("10002");
  wrapper.unmount();
});

it("resizes a column by pointer, discards cancelled drags and respects RTL keyboard resizing", async () => {
  const wrapper = mount(WlDataTable<Row>, {
    props: { value: rows.slice(0, 2), columns: [{ key: "label", label: "Record", width: 100 }], resizableColumns: true }
  });
  const handle = wrapper.get<HTMLButtonElement>(".wl-data-table__resize");
  const capture = vi.fn();
  Object.defineProperty(handle.element, "setPointerCapture", { value: capture });
  vi.spyOn(handle.element.parentElement!, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 40));
  await handle.trigger("pointerdown", { pointerId: 2, clientX: 200, button: 0 });
  expect(capture).toHaveBeenCalledWith(2);
  await handle.trigger("pointermove", { pointerId: 9, clientX: 270 });
  expect(wrapper.emitted("update:columnWidths")).toBeUndefined();
  await handle.trigger("pointermove", { pointerId: 2, clientX: 245 });
  expect(wrapper.emitted("update:columnWidths")).toEqual([[{ label: 145 }]]);
  await handle.trigger("pointercancel", { pointerId: 2 });
  await handle.trigger("pointermove", { pointerId: 2, clientX: 280 });
  await handle.trigger("pointerdown", { pointerId: 4, clientX: 200, button: 2 });
  await handle.trigger("pointermove", { pointerId: 4, clientX: 280 });
  await handle.trigger("keydown", { key: "Tab" });
  expect(wrapper.emitted("update:columnWidths")).toHaveLength(1);
  const computedStyle = vi.spyOn(globalThis, "getComputedStyle").mockReturnValueOnce({ direction: "rtl" } as CSSStyleDeclaration);
  await handle.trigger("keydown", { key: "ArrowRight", shiftKey: true });
  computedStyle.mockRestore();
  expect(wrapper.emitted("update:columnWidths")?.at(-1)).toEqual([{ label: 76 }]);
  await handle.trigger("keydown", { key: "End" });
  expect(wrapper.emitted("update:columnWidths")?.at(-1)).toEqual([{ label: 1200 }]);
  wrapper.unmount();
});

it("renders a regular table with natural details, controls column visibility and reports only row clicks", async () => {
  const records = [rows[2]!, rows[0]!, rows[1]!];
  const sortFn: WlDataTableSortFn<Row> = (data, sort) => {
    if (!("key" in sort)) return data;
    return [...data].sort((left, right) => sort.direction === "asc" ? left.id - right.id : right.id - left.id);
  };
  const wrapper = mount(WlDataTable<Row>, {
    props: {
      value: records, rowKey: (row: Row) => row.id, caption: "Inventory",
      columns: [{ key: "label", label: "Name", pinned: "end", width: "12rem" }, { key: "id", label: "ID", sortable: true }],
      sortFn, selectionMode: "single"
    },
    slots: {
      "cell-label": ({ row }: { row: Row }) => h("button", row.label),
      expansion: ({ row }: { row: Row }) => h("p", `Details ${row.id}`),
      footer: () => h("span", "Three records"),
      toolbar: () => h("button", "Filter")
    }
  });
  const first = () => wrapper.get('[data-row-index="0"]');
  expect(wrapper.get("caption").text()).toBe("Inventory");
  expect(wrapper.get("tfoot").text()).toBe("Three records");
  expect(wrapper.get(".wl-data-table__toolbar").text()).toBe("Filter");
  expect(wrapper.get('[data-sticky="end"]').text()).toBe("Name");
  expect(wrapper.get("table").attributes("aria-rowcount")).toBeUndefined();
  await first().get("input").trigger("change");
  expect(wrapper.emitted("update:selection")).toEqual([[[2]]]);
  await first().get('[data-sticky="end"] button').trigger("click");
  expect(wrapper.emitted("rowClick")).toBeUndefined();
  await first().get("td.wl-data-table__td").trigger("click");
  expect(wrapper.emitted("rowClick")?.[0]?.[0]).toMatchObject({ index: 0, key: 2 });
  await first().get(".wl-table__expand").trigger("click");
  expect(wrapper.get(".wl-data-table__expansion-content").attributes("tabindex")).toBeUndefined();
  expect(wrapper.get(".wl-data-table__expansion-content").text()).toBe("Details 2");
  await first().get(".wl-table__expand").trigger("click");
  expect(wrapper.find(".wl-data-table__expansion-content").exists()).toBe(false);
  for (const id of [0, 2, 2]) {
    await wrapper.get(".wl-table__sort").trigger("click");
    expect(first().get('[data-sticky="end"] button').text()).toBe(`Record ${id}`);
  }
  await wrapper.setProps({ hiddenColumns: ["label"] });
  expect(wrapper.find('[data-sticky="end"]').exists()).toBe(false);
  const lastRow = wrapper.get('[data-row-index="2"]');
  const scrollIntoView = vi.fn();
  Object.defineProperty(lastRow.element, "scrollIntoView", { value: scrollIntoView });
  (wrapper.vm as unknown as { scrollToRow(index: number): void }).scrollToRow(99);
  expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
  wrapper.unmount();
});

it.each(["value", "sort"])("keeps expanded row content mounted when %s changes", async (source) => {
  const records = [rows[2]!, rows[0]!, rows[1]!];
  const wrapper = mount(WlDataTable<Row>, {
    props: {
      value: records, rowKey: "id", expanded: [2],
      columns: [{ key: "label", label: "Name", sortable: true }],
      sortFn: (data) => [...data].sort((left, right) => left.id - right.id)
    },
    slots: { expansion: () => h("input", { "aria-label": "Detail draft" }) }
  });
  const details = () => wrapper.get(".wl-table__expansion");
  const originalRow = details().element;
  await details().get("input").setValue("Unsaved draft");

  const [update, expectedRows] = source === "value"
    ? [{ value: records.map((row) => ({ ...row, label: `Updated ${row.id}` })) }, ["Updated 2", "Updated 0", "Updated 1"]] as const
    : [{ sort: { key: "label", direction: "asc" } }, ["Record 0", "Record 1", "Record 2"]] as const;
  await wrapper.setProps(update);
  expect(wrapper.findAll("[data-row-index]").map((row) => row.text())).toEqual(expectedRows);
  expect(details().element).toBe(originalRow);
  expect(details().get("input").element.value).toBe("Unsaved draft");
  wrapper.unmount();
});

it("preserves selection outside the provided rows and separates empty and loading states", async () => {
  const wrapper = mount(WlDataTable<Row>, {
    props: { value: rows.slice(0, 2), columns: [{ key: "label", label: "Name" }], rowKey: "id", selectionMode: "multiple" },
    slots: {
      empty: () => h("span", "No matching records"),
      loading: () => h("span", "Fetching records"),
      "selection-bar": ({ selectedKeys, clear }: { selectedKeys: readonly PropertyKey[]; clear: () => void }) =>
        h("button", { onClick: clear }, `Clear ${selectedKeys.length} records`)
    }
  });
  await wrapper.setProps({ selection: [0, 1, 10] });
  const header = wrapper.get("th input");
  await header.trigger("change");
  expect(wrapper.emitted("update:selection")?.at(-1)).toEqual([[10]]);
  await wrapper.setProps({ selection: [0, 10] });
  expect(header.attributes("aria-checked")).toBe("mixed");
  await wrapper.get("td input").trigger("change");
  expect(wrapper.emitted("update:selection")?.at(-1)).toEqual([[10]]);
  await wrapper.setProps({ selection: [10] });
  await wrapper.get("td input").trigger("change");
  expect(wrapper.emitted("update:selection")?.at(-1)).toEqual([[10, 0]]);
  await wrapper.get(".wl-data-table__selection-bar button").trigger("click");
  expect(wrapper.emitted("update:selection")?.at(-1)).toEqual([[]]);
  await wrapper.setProps({ value: [], loading: true });
  expect(wrapper.text()).toContain("Fetching records");
  expect(wrapper.text()).not.toContain("No matching records");
  await wrapper.setProps({ loading: false });
  expect(wrapper.text()).toContain("No matching records");
  wrapper.unmount();
});

it("exposes default empty and loading text and safely scrolls an empty table", async () => {
  const wrapper = mount(WlDataTable<Row>, {
    props: { value: [], columns: [{ key: "label", label: "Name" }], virtual: true }
  });
  const table = wrapper.vm as unknown as { scrollToRow(index: number): void };
  table.scrollToRow(10);
  expect(wrapper.get(".wl-table__empty-cell").text()).toBe("No data");
  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("2");
  await wrapper.setProps({ loading: true });
  expect(wrapper.get('[role="status"]').attributes("aria-label")).toBe("Loading");
  expect(wrapper.get("table").attributes("aria-rowcount")).toBe("1");
  wrapper.unmount();
});

it("supports offset scrolling, listbox positions and an empty state after removing entries", async () => {
  const values = Array.from({ length: 20 }, () => "Same label");
  const wrapper = mount(WlVirtualList<string>, {
    props: { items: values, itemHeight: 20, height: 100, overscan: 0, role: "listbox", emptyMessage: "Empty" }
  });
  expect(wrapper.findAll('[role="option"]')).toHaveLength(5);
  expect(wrapper.get('[aria-posinset="1"]').text()).toBe("Same label");
  (wrapper.vm as unknown as { scrollToOffset(offset: number): void }).scrollToOffset(80);
  await nextTick();
  expect(wrapper.find('[aria-posinset="1"]').exists()).toBe(false);
  expect(wrapper.get('[aria-posinset="5"]').attributes("aria-setsize")).toBe("20");
  await wrapper.setProps({ items: [] });
  expect(wrapper.text()).toBe("Empty");
  expect(wrapper.findAll('[role="option"]')).toHaveLength(0);
  wrapper.unmount();
});

it("subtracts a measured sticky header from the virtual row viewport", async () => {
  const measurements = new Map<Element, ResizeObserverCallback>();
  const disconnect = vi.fn();
  vi.stubGlobal("ResizeObserver", class {
    constructor(private readonly callback: ResizeObserverCallback) {}

    observe(element: Element) {
      measurements.set(element, this.callback);
    }

    disconnect() {
      disconnect();
    }
  });
  const wrapper = mount(WlDataTable<Row>, {
    props: { value: rows.slice(0, 30), columns: [{ key: "label", label: "Name" }], virtual: { rowHeight: 40, overscan: 0 } }
  });
  try {
    await nextTick();
    const viewport = wrapper.get<HTMLElement>(".wl-data-table__viewport").element;
    const header = wrapper.get<HTMLTableSectionElement>("thead").element;
    expect(measurements.has(viewport)).toBe(true);
    expect(measurements.has(header)).toBe(true);
    Object.defineProperty(viewport, "clientHeight", { value: 200 });
    Object.defineProperty(header, "offsetHeight", { value: 48 });
    for (const measure of [measurements.get(viewport)!, measurements.get(header)!]) measure([], {} as ResizeObserver);
    const table = wrapper.vm as unknown as { scrollToRow(index: number, options: { align: "end" }): void };
    table.scrollToRow(12, { align: "end" });
    expect(viewport.scrollTop).toBe(368);
    await nextTick();
    expect(wrapper.findAll("[data-row-index]").map((row) => row.attributes("data-row-index"))).toEqual(["9", "10", "11", "12"]);
  } finally {
    wrapper.unmount();
    vi.unstubAllGlobals();
  }
  expect(disconnect).toHaveBeenCalledTimes(2);
});
