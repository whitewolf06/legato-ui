import { resolveWlTheme, type WlThemePair } from "legato-ui/composables";
import catalogSummary from "virtual:gavia-catalog-summary";
import { ref } from "vue";
import { type PlaygroundTheme, playgroundThemes } from "./active-themes";
import { playgroundLocale } from "./i18n/locale";
import { prefersPlaygroundDarkTheme, readPlaygroundPreference } from "./preferences";

export const playgroundDefaultTheme = "legato";
export { type PlaygroundTheme, playgroundThemes };
export type PlaygroundThemePreference = PlaygroundTheme | "system";
export const playgroundThemeOptions = playgroundThemes.map((value) => ({
  value,
  label: catalogSummary.themes.find((theme) => theme.name === value)!.label
}));

export function isPlaygroundTheme(value: unknown): value is PlaygroundTheme {
  return playgroundThemes.some((theme) => theme === value);
}

export function isPlaygroundThemePreference(value: unknown): value is PlaygroundThemePreference {
  return value === "system" || isPlaygroundTheme(value);
}

export function normalizePlaygroundTheme(value: unknown): PlaygroundTheme | undefined {
  switch (value) {
    case "gavia": return "legato";
    case "gavia-dark": return "legato-dark";
    case "newspaper": return "white";
    default: return isPlaygroundTheme(value) ? value : undefined;
  }
}

export function normalizePlaygroundThemePreference(value: unknown): PlaygroundThemePreference | undefined {
  return value === "system" ? value : normalizePlaygroundTheme(value);
}

export function parsePlaygroundThemePreference(search: string): PlaygroundThemePreference {
  return normalizePlaygroundThemePreference(new URLSearchParams(search).get("theme"))
    ?? normalizePlaygroundThemePreference(readPlaygroundPreference("theme"))
    ?? "system";
}

export function playgroundThemePair(preference: PlaygroundThemePreference): WlThemePair<PlaygroundTheme> {
  return preference === "system"
    ? { light: playgroundDefaultTheme, dark: "legato-dark" }
    : { light: preference, dark: preference };
}

export function resolvePlaygroundTheme(preference: PlaygroundThemePreference, dark = prefersPlaygroundDarkTheme()): PlaygroundTheme {
  return resolveWlTheme("system", playgroundThemePair(preference), dark);
}

export function parsePlaygroundTheme(search: string): PlaygroundTheme {
  return resolvePlaygroundTheme(parsePlaygroundThemePreference(search));
}

export const playgroundThemePreference = ref<PlaygroundThemePreference>(parsePlaygroundThemePreference(
  typeof window === "undefined" ? "" : window.location.search
));

/** Preserve routes, anchors and the Pages subpath while changing the theme. */
export function createPlaygroundThemeUrl(current: URL, theme: PlaygroundThemePreference): URL {
  const target = new URL(current.href);
  target.searchParams.set("theme", theme);
  return target;
}

/** Keep the chosen theme when a relative route link opens in a new tab. */
export function withPlaygroundTheme(href: string, theme: PlaygroundThemePreference): string {
  const fragmentIndex = href.indexOf("#");
  const fragment = fragmentIndex < 0 ? "" : href.slice(fragmentIndex);
  const route = fragmentIndex < 0 ? href : href.slice(0, fragmentIndex);
  const queryIndex = route.indexOf("?");
  const path = queryIndex < 0 ? route : route.slice(0, queryIndex);
  const query = new URLSearchParams(queryIndex < 0 ? "" : route.slice(queryIndex + 1));
  query.set("theme", theme);
  query.set("lang", playgroundLocale.value);
  return path + "?" + query.toString() + fragment;
}

export function getPlaygroundThemeToggleTarget(theme: PlaygroundTheme): PlaygroundTheme {
  switch (theme) {
    case "legato": return "legato-dark";
    case "legato-dark": return "legato";
    case "white": return "graphite";
    case "graphite": return "white";
  }
}
