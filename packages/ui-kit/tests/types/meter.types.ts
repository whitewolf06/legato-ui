import { type WlMeter, type WlMeterThreshold } from "../../src";

const thresholds = [{ label: "High", from: 80, tone: "warning" }] as const satisfies readonly WlMeterThreshold[];
type Props = InstanceType<typeof WlMeter>["$props"];
const gauge: Props = { value: null, label: "Capacity", thresholds, gradient: ["blue", "red"] };
// @ts-expect-error Measurements must be numbers or null.
const invalid: Props = { value: "52", label: "Disk" };
// @ts-expect-error Each meter must name its quantity.
const unnamed: Props = { value: 52 };
void [gauge, invalid, unnamed];
