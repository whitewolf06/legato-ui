import { finiteOr } from "./number";

export interface WlVirtualRangeOptions {
  count: number;
  itemHeight: number;
  viewportHeight: number;
  offset: number;
  overscan?: number;
}

/**
 * Half-open [start, end) range for a fixed-height list. The offset excludes any sticky header.
 * @example
 * const { start, end } = getWlVirtualRange({ count: 100, itemHeight: 20, viewportHeight: 80, offset: 40, overscan: 0 });
 * // rows.slice(start, end) contains items 2 through 5.
 */
export function getWlVirtualRange(options: WlVirtualRangeOptions): { start: number; end: number } {
  const count = Math.max(0, Math.floor(finiteOr(options.count, 0)));
  const size = Math.max(1, finiteOr(options.itemHeight, 1));
  const viewport = Math.max(1, finiteOr(options.viewportHeight, 1));
  const overscan = Math.max(0, Math.floor(finiteOr(options.overscan ?? 4, 4)));
  const max = Math.max(0, count * size - viewport);
  const offset = Math.max(0, Math.min(finiteOr(options.offset, 0), max));
  return {
    start: Math.max(0, Math.floor(offset / size) - overscan),
    end: Math.min(count, Math.ceil((offset + viewport) / size) + overscan)
  };
}
