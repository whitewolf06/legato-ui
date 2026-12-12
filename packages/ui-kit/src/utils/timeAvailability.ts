import type { WlTimeInterval } from "../picker-types";
import { timeSeconds, timeStepSettings } from "./timeInputFormat";

const day = 86400;
type Window = { start: number; end: number };

function windows(start: number, end: number): Window[] {
  return start <= end ? [{ start, end }] : [{ start, end: day - 1 }, { start: 0, end }];
}

function intervalWindows(interval: WlTimeInterval): Window[] {
  const start = timeSeconds(interval.start);
  const end = timeSeconds(interval.end);
  return start === null || end === null ? [] : windows(start, end);
}

export type TimeAvailability = ReturnType<typeof createTimeAvailability>;

/** Intersect bounds with allowed intervals once. Never materialize individual seconds. */
export function createTimeAvailability(
  minimum: string | undefined,
  maximum: string | undefined,
  intervals: readonly WlTimeInterval[] | undefined,
  step: string | number
) {
  const lower = timeSeconds(minimum ?? "") ?? 0;
  const upper = timeSeconds(maximum ?? "") ?? day - 1;
  const settings = timeStepSettings(step);
  const stride = settings.any ? 1 : settings.step;
  const allowed = intervals?.flatMap(intervalWindows) ?? [{ start: 0, end: day - 1 }];
  const ranges: Window[] = [];
  for (const bound of windows(lower, upper)) {
    // After midnight keep counting steps from yesterday's minimum.
    const origin = bound.start < lower ? lower - day : lower;
    for (const interval of allowed) {
      const start = Math.max(bound.start, interval.start);
      const end = Math.min(bound.end, interval.end);
      const first = origin + Math.ceil((start - origin) / stride) * stride;
      if (first <= end) ranges.push({ start: first, end });
    }
  }

  /** Closest permitted time in a day, hour or minute, in seconds since midnight. */
  function nearest(target: number, from = 0, to = day - 1): number | null {
    let best: number | null = null;
    for (const { start, end } of ranges) {
      const first = Math.max(0, Math.ceil((from - start) / stride));
      const last = Math.floor((Math.min(to, end) - start) / stride);
      if (first > last) continue;
      const index = Math.max(first, Math.min(last, Math.round((target - start) / stride)));
      const candidate = start + index * stride;
      if (best === null || Math.abs(candidate - target) < Math.abs(best - target)) best = candidate;
    }
    return best;
  }

  function accepts(value: string): boolean {
    const total = timeSeconds(value);
    return total !== null && nearest(total, total, total) === total;
  }
  return { nearest, accepts };
}
