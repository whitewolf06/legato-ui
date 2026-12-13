import type { WlTone } from "./types";

/** A named band that starts at an inclusive reading. */
export interface WlMeterThreshold {
  from: number;
  label: string;
  tone?: WlTone;
}
