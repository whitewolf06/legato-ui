import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import type { WlTableColumn, WlTableRow } from "../../src";
import type { GlobalMountOptions } from "../mounting-types";
import { WlConfig } from "../../src";
import { createWlPt, WlTable } from "../../src";

// Wire the kit pt map like a real app, so DataTable sections get wl-* classes.
const global: GlobalMountOptions = {
  plugins: [[WlConfig, { pt: createWlPt() }]]
};

const columns: WlTableColumn[] = [
  { key: "task", label: "Задача" },
  { key: "project", label: "Проект" },
  { key: "status", label: "Статус" },
  { key: "estimate", label: "Оценка", numeric: true }
];

const rows: WlTableRow[] = [
  { task: "Черновик презентации «Атлас»", project: "Атлас", status: "В работе", estimate: "3 ч" },
  { task: "Ревью макетов онбординга", project: "Атлас", status: "Черновик", estimate: "1 ч" },
  { task: "Отправить отчёт за июнь", project: "Работа", status: "Готово", estimate: "2 ч" }
];
function observeWidth() {
  let update!: ResizeObserverCallback;
  const observe = vi.fn();
  const disconnect = vi.fn();
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: ResizeObserverCallback) { update = callback; }
    observe = observe;
    disconnect = disconnect;
  });
  const resize = async (width: number) => {
    update([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver);
    await nextTick();
  };
  return { observe, disconnect, resize };
}

describe("WlTable", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("preserves one focused cell slot, sorting and selection when the container crosses the breakpoint", async () => {
    const { observe, disconnect, resize } = observeWidth();
    const wrapper = mount(WlTable<WlTableRow>, {
      attachTo: document.body,
      props: {
        value: rows.slice(0, 1), rowKey: "task", responsive: "stack",
        columns: [{ key: "task", label: "Task", sortable: true, sticky: "start", width: 700 }, { key: "status", label: "Status" }],
        selectionMode: "multiple", expandable: true
      },
      slots: {
        "cell-status": () => h("input", { type: "text" }),
        expansion: () => h("p", "Details")
      }
    });
    await nextTick();
    expect(observe).toHaveBeenCalledWith(wrapper.element);
    const editor = wrapper.get<HTMLInputElement>('input[type="text"]');
    editor.element.focus();
    await editor.setValue("Edited");
    await resize(640);
    expect(wrapper.get("table").attributes("role")).toBe("table");
    expect(wrapper.findAll(".wl-table__stack-label").map((label) => label.text())).toEqual(["Task", "Status"]);
    expect(wrapper.get(".wl-table__stack-label").attributes("aria-hidden")).toBe("true");
    expect(wrapper.findAll('input[type="text"]')).toHaveLength(1);
    expect(document.activeElement).toBe(editor.element);
    expect(wrapper.find("[data-sticky]").exists()).toBe(false);
    expect(wrapper.get(".wl-table__sort").element.closest("th")?.style.width).toBe("");
    await wrapper.get(".wl-table__sort").trigger("click");
    expect(wrapper.get("th[aria-sort]").attributes("aria-sort")).toBe("ascending");
    await wrapper.get("thead input").setValue(true);
    expect(wrapper.get<HTMLInputElement>("tbody input").element.checked).toBe(true);
    await wrapper.get(".wl-table__expand").trigger("click");
    await resize(641);
    expect(wrapper.find(".wl-table__stack-label").exists()).toBe(false);
    expect(wrapper.get<HTMLInputElement>('input[type="text"]').element).toBe(editor.element);
    expect(editor.element.value).toBe("Edited");
    expect(wrapper.get(".wl-table__expansion").text()).toBe("Details");
    expect(wrapper.get("th[data-sticky]").attributes("style")).toContain("width: 700px");
    expect(wrapper.get<HTMLInputElement>("tbody input").element.checked).toBe(true);
    await wrapper.setProps({ stackBreakpoint: 800 });
    expect(wrapper.find(".wl-table__stack-label").exists()).toBe(true);
    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("observes only opted-in column tables and releases the observer when returning to custom markup", async () => {
    const { observe, disconnect, resize } = observeWidth();
    const wrapper = mount(WlTable<WlTableRow>, {
      props: { value: rows, columns },
      slots: { default: () => h("table", { id: "custom" }) }
    });
    expect(observe).not.toHaveBeenCalled();
    await wrapper.setProps({ responsive: "stack", stackBreakpoint: 360 });
    await resize(361);
    expect(wrapper.find("[data-stacked]").exists()).toBe(false);
    await resize(360);
    expect(wrapper.find("[data-stacked]").exists()).toBe(true);
    await wrapper.setProps({ columns: [] });
    expect(disconnect).toHaveBeenCalledOnce();
    expect(wrapper.get("table").attributes("id")).toBe("custom");
    expect(wrapper.find("[data-stacked]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("expands natural-height details and reports row clicks outside interactive cells", async () => {
    const wrapper = mount(WlTable<WlTableRow>, {
      props: { value: rows, columns: [{ ...columns[0]!, sticky: "start" }, ...columns.slice(1)], rowKey: "task", expandable: true, striped: true, density: "compact" },
      slots: {
        expansion: ({ row }: { row: WlTableRow }) => h("p", String(row.project)),
        "cell-status": () => h("button", "Action"),
        footer: () => h("tr", [h("td", "Total")])
      }
    });
    await wrapper.get(".wl-table__expand").trigger("click");
    expect(wrapper.get(".wl-table__expand").attributes("aria-expanded")).toBe("true");
    expect(wrapper.get(".wl-table__expansion").text()).toBe("Атлас");
    expect(wrapper.get("tfoot").text()).toBe("Total");
    expect(wrapper.attributes("data-density")).toBe("compact");
    expect(wrapper.findAll("[data-stripe]")).toHaveLength(1);
    expect(wrapper.findAll('[data-sticky="start"]')).toHaveLength(4);
    await wrapper.get(".wl-table__row td button:not(.wl-table__expand)").trigger("click");
    expect(wrapper.emitted("rowClick")).toBeUndefined();
    await wrapper.get(".wl-table__row td[data-sticky]").trigger("click");
    expect(wrapper.emitted("rowClick")?.[0]?.[0]).toMatchObject({ row: rows[0], index: 0, key: rows[0]!.task });
    wrapper.unmount();
  });
  it("renders headers and rows from the columns prop", () => {
    const wrapper = mount(WlTable<WlTableRow>, { global, props: { value: rows, columns } });
    expect(wrapper.find('[data-wl="table"]').exists()).toBe(true);

    const headers = wrapper.findAll("th");
    expect(headers).toHaveLength(4);
    expect(headers.map((th) => th.text())).toEqual(["Задача", "Проект", "Статус", "Оценка"]);

    const bodyRows = wrapper.findAll(".wl-table__row");
    expect(bodyRows).toHaveLength(3);
    expect(bodyRows[0]!.text()).toContain("Черновик презентации «Атлас»");
    expect(bodyRows[2]!.text()).toContain("Отправить отчёт за июнь");
  });

  it("marks numeric columns on both th and td", () => {
    const wrapper = mount(WlTable<WlTableRow>, { global, props: { value: rows, columns } });
    const numericCells = wrapper.findAll(".wl-table__cell--num");
    // 1 header + 3 body cells
    expect(numericCells).toHaveLength(4);
    expect(numericCells[0]!.element.tagName).toBe("TH");
    expect(wrapper.findAll("td.wl-table__cell--num")).toHaveLength(3);
  });

  it("renders a scoped cell slot override with row and value", () => {
    const wrapper = mount(WlTable<WlTableRow>, {
      global,
      props: { value: rows, columns },
      slots: {
        "cell-status": "<template #cell-status=\"{ row, value }\"><span class=\"st\">{{ value }}@{{ row.project }}</span></template>"
      }
    });
    const custom = wrapper.findAll(".st");
    expect(custom).toHaveLength(3);
    expect(custom[0]!.text()).toBe("В работе@Атлас");
  });

  it("shows the empty message when there are no rows", () => {
    const wrapper = mount(WlTable<WlTableRow>, { global, props: { value: [], columns } });
    const empty = wrapper.find(".wl-table__empty-cell");
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toBe("No data");
  });

  it("honors a custom emptyMessage", () => {
    const wrapper = mount(WlTable<WlTableRow>, {
      global,
      props: { value: [], columns, emptyMessage: "Задач пока нет" }
    });
    expect(wrapper.find(".wl-table__empty-cell").text()).toBe("Задач пока нет");
  });

  it("shows the loading mask", () => {
    const wrapper = mount(WlTable<WlTableRow>, { global, props: { value: rows, columns, loading: true } });
    expect(wrapper.find(".wl-table__mask").exists()).toBe(true);
  });
});
