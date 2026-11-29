import type { WlThemeName } from "legato-ui";

export const playgroundThemes = ["legato", "legato-dark", "white", "graphite"] as const satisfies readonly WlThemeName[];
export type PlaygroundTheme = (typeof playgroundThemes)[number];
