import { mount } from "@vue/test-utils";
import { afterEach, expect, it, vi } from "vitest";
import { createSSRApp, defineComponent, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import { useWlVirtualizer } from "../../src/composables";

afterEach(() => vi.unstubAllGlobals());

it("keeps a bounded range and supports each alignment as data and viewport change", async () => {
  const count = ref(50000);
  const container = ref<HTMLElement | null>(null);
  let height = 100;
  let update!: ResizeObserverCallback;
  const disconnect = vi.fn();
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: ResizeObserverCallback) { update = callback; }
    observe() {}
    disconnect() { disconnect(); }
  });
  let virtualizer!: ReturnType<typeof useWlVirtualizer>;
  const wrapper = mount(defineComponent({ setup() {
    virtualizer = useWlVirtualizer({ count, container, itemHeight: 20, overscan: 2 });
    return () => h("div", { ref: (element: unknown) => {
      container.value = element as HTMLElement | null;
      if (element) Object.defineProperty(element, "clientHeight", { configurable: true, get: () => height });
    } });
  } }));
  expect(virtualizer.range.value).toEqual({ start: 0, end: 7 });
  expect(virtualizer.totalSize.value).toBe(1000000);
  virtualizer.scrollToIndex(100, { align: "start" });
  expect(wrapper.element.scrollTop).toBe(2000);
  virtualizer.scrollToIndex(100, { align: "center" });
  expect(wrapper.element.scrollTop).toBe(1960);
  virtualizer.scrollToIndex(100, { align: "end" });
  expect(wrapper.element.scrollTop).toBe(1920);
  virtualizer.scrollToIndex(100);
  expect(wrapper.element.scrollTop).toBe(1920);
  virtualizer.scrollToIndex(101);
  expect(wrapper.element.scrollTop).toBe(1940);
  wrapper.element.scrollTop = 2020;
  await wrapper.trigger("scroll");
  expect(virtualizer.range.value).toEqual({ start: 99, end: 108 });
  height = 160;
  update([], {} as ResizeObserver);
  expect(virtualizer.range.value.end).toBe(111);
  count.value = 10;
  await nextTick();
  expect(wrapper.element.scrollTop).toBe(40);
  count.value = 0;
  await nextTick();
  expect(virtualizer.virtualItems.value).toEqual([]);
  virtualizer.scrollToIndex(10);
  expect(wrapper.element.scrollTop).toBe(0);
  wrapper.unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});

it("renders the configured initial range on the server without DOM access", async () => {
  vi.stubGlobal("window", undefined);
  const app = createSSRApp(defineComponent({ setup() {
    const { virtualItems } = useWlVirtualizer({ count: 1000, container: () => null, itemHeight: 32, initialVisibleCount: 3, overscan: 0 });
    return () => h("div", virtualItems.value.map(({ index }) => h("span", String(index))));
  } }));
  expect(await renderToString(app)).toBe("<div><span>0</span><span>1</span><span>2</span></div>");
});

it("honors a pre-mount scroll request and observes only the current viewport", async () => {
  const first = document.createElement("div");
  const second = document.createElement("div");
  Object.defineProperty(first, "clientHeight", { value: 50 });
  Object.defineProperty(second, "clientHeight", { value: 100 });
  const container = ref<HTMLElement | null>(first);
  const itemHeight = ref(10);
  let api!: ReturnType<typeof useWlVirtualizer>;
  const wrapper = mount(defineComponent({ setup() {
    api = useWlVirtualizer({ count: 100, container, itemHeight, overscan: 0, viewportInset: 20 });
    api.scrollToIndex(10, { align: "start" });
    return () => h("div");
  } }));
  expect(first.scrollTop).toBe(100);
  expect(api.range.value).toEqual({ start: 10, end: 13 });
  api.scrollToIndex(8);
  expect(first.scrollTop).toBe(80);
  api.scrollToOffset(Number.NaN);
  expect(first.scrollTop).toBe(80);
  itemHeight.value = 20;
  expect(api.totalSize.value).toBe(2000);
  expect(api.range.value).toEqual({ start: 4, end: 6 });
  container.value = null;
  await nextTick();
  expect(api.range.value).toEqual({ start: 0, end: 8 });
  second.scrollTop = 200;
  container.value = second;
  await nextTick();
  expect(api.range.value).toEqual({ start: 10, end: 14 });
  first.scrollTop = 120;
  first.dispatchEvent(new Event("scroll"));
  expect(api.range.value.start).toBe(10);
  second.scrollTop = 120;
  second.dispatchEvent(new Event("scroll"));
  expect(api.range.value.start).toBe(6);
  wrapper.unmount();
  second.scrollTop = 400;
  second.dispatchEvent(new Event("scroll"));
  expect(api.range.value.start).toBe(6);
});
