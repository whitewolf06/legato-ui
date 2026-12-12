import { describe, expect, it, vi } from "vitest";
import { getWlVirtualRange } from "../src/utils";
import { prepareOptions } from "../src/utils/optionGroups";
import { flatOptionWindow, groupedOptionWindow, indexOptionLines } from "../src/utils/optionWindow";
import { createTableKeyResolver } from "../src/utils/table";
import { indexTree, nearestVisibleAncestor, treePositions, visibleTreeRows } from "../src/utils/tree";

describe("collection projection", () => {
  it("clamps overscroll, empty counts and invalid geometry without skipping partial rows", () => {
    const list = { count: 100, itemHeight: 20, viewportHeight: 50, offset: 15, overscan: 0 };
    expect(getWlVirtualRange(list)).toEqual({ start: 0, end: 4 });
    expect(getWlVirtualRange({ ...list, offset: 9999 })).toEqual({ start: 97, end: 100 });
    expect(getWlVirtualRange({ ...list, count: 0 })).toEqual({ start: 0, end: 0 });
    expect(getWlVirtualRange({ ...list, offset: NaN, itemHeight: 0, overscan: -1 })).toEqual({ start: 0, end: 50 });
  });

  it("reads only window entries from a flat list and does not copy it for an empty filter", () => {
    let reads = 0;
    const values = new Proxy(Array.from({ length: 10000 }, (_, index) => index), {
      get(target, key, receiver) {
        if (typeof key === "string" && Number.isInteger(Number(key))) reads++;
        return Reflect.get(target, key, receiver);
      }
    });
    const flat = prepareOptions(values, undefined, undefined, undefined, "");
    expect(flat.options).toBe(values);
    expect(flat.groups).toBeUndefined();
    const window = flatOptionWindow(flat.options, { start: 9000, end: 9012 });
    expect(window[0]?.options[0]).toEqual({ index: 9000, option: 9000 });
    expect(reads).toBe(12);
  });

  it("projects a partial group without its offscreen heading and preserves filtered indices", () => {
    const groups = [{ cities: ["Rome", "Paris"] }, { cities: ["Oslo"] }];
    const prepared = prepareOptions(groups, "cities", undefined, undefined, "o");
    expect(prepared.options).toEqual(["Rome", "Oslo"]);
    const index = indexOptionLines(prepared.groups!);
    expect(index.optionLines).toEqual([1, 3]);
    const visible = groupedOptionWindow(prepared.groups!, index.lines, { start: 1, end: 4 });
    expect(visible.map((group) => group.showHeading)).toEqual([false, true]);
    expect(visible[1]?.options).toEqual([{ option: "Oslo", index: 1 }]);
  });

  it("diagnoses each key problem once per table and retains the index fallback", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const keys = createTableKeyResolver("Orders");
      expect(keys(undefined, false)({}, 5)).toBe(5);
      expect(warn).not.toHaveBeenCalled();
      for (let refresh = 0; refresh < 2; refresh++) {
        expect(keys(undefined, true)({}, 2)).toBe(2);
        const resolve = keys<{ id?: number }>("id", true);
        expect(resolve({}, 4)).toBe(4);
        expect(resolve({ id: 8 }, 5)).toBe(8);
        expect(resolve({ id: 8 }, 6)).toBe(8);
      }
      expect(warn).toHaveBeenCalledTimes(3);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("provide rowKey"));
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("invalid keys"));
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("duplicate rowKey"));
    } finally {
      warn.mockRestore();
    }
  });

  it("indexes deep trees once and never exposes descendants below a closed ancestor", () => {
    const tree = indexTree([0], (id) => id, (id) => [id === 9999 ? 0 : id + 1]);
    expect(tree.size).toBe(10000);
    expect(visibleTreeRows(tree, new Set([0, 2])).map((item) => item.key)).toEqual([0, 1]);
    const all = visibleTreeRows(tree, new Set(tree.keys()));
    expect(all[9999]?.level).toBe(10000);
    const collapsed = treePositions(visibleTreeRows(tree, new Set([0])));
    expect(nearestVisibleAncestor(9999, all, collapsed)).toBe(1);
  });
});
