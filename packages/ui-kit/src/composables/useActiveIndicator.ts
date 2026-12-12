import { computed, type Ref, shallowRef, watch } from "vue";
import { useWlMotion } from "../config";

interface IndicatorBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface IndicatorBindings {
  state: "ready" | "moving";
  style: Record<string, string>;
}

function measure(container: HTMLElement, item: HTMLElement): IndicatorBounds | undefined {
  const rect = item.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const origin = container.getBoundingClientRect();
  // Use physical coordinates inside the scrolling padding box. The decoration
  // scrolls with its item, including in RTL where scrollLeft can be negative.
  return {
    x: rect.left - origin.left - container.clientLeft + container.scrollLeft,
    y: rect.top - origin.top - container.clientTop + container.scrollTop,
    width: rect.width,
    height: rect.height
  };
}

function unchanged(a: IndicatorBounds | undefined, b: IndicatorBounds): boolean {
  return !!a && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}

/** The controls own selection and focus. This decoration only follows the rendered active item. */
export function useActiveIndicator(
  container: Ref<HTMLElement | null>,
  enabled: () => boolean,
  selector: string,
  accept?: (item: HTMLElement, parent: HTMLElement) => boolean
): Readonly<Ref<IndicatorBindings | undefined>> {
  const motion = useWlMotion(computed(() => undefined));
  const bindings = shallowRef<IndicatorBindings>();
  watch(() => enabled() && motion.value ? container.value : null, (root, _, onCleanup) => {
    if (!root) return;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let previous: HTMLElement | undefined;
    let bounds: IndicatorBounds | undefined;

    const update = (): void => {
      const matches = root.querySelectorAll<HTMLElement>(selector);
      const target = matches.length === 1 ? matches[0] : undefined;
      // Ambiguous or disabled selections keep their existing static styling.
      const visible = target && !media?.matches && !target.matches(':disabled, [aria-disabled="true"]')
        && (!accept || accept(target, root));
      const next = visible ? measure(root, target) : undefined;
      if (!next) {
        previous = undefined;
        bounds = undefined;
        bindings.value = undefined;
        return;
      }
      if (previous === target && unchanged(bounds, next)) return;
      bindings.value = {
        state: previous && previous !== target ? "moving" : "ready",
        style: {
          "--wl-indicator-x": next.x + "px",
          "--wl-indicator-y": next.y + "px",
          "--wl-indicator-width": next.width + "px",
          "--wl-indicator-height": next.height + "px"
        }
      };
      previous = target;
      bounds = next;
    };

    const resize = typeof ResizeObserver === "function" ? new ResizeObserver(update) : undefined;
    const observeSizes = (): void => {
      if (!resize) return;
      resize.disconnect();
      resize.observe(root);
      // A sibling changing width moves the active item without resizing it.
      for (const child of root.children) {
        if (child.getAttribute("aria-hidden") !== "true") resize.observe(child);
      }
    };
    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList" && record.target === root)) observeSizes();
      update();
    });
    changes.observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["aria-selected", "aria-pressed", "aria-current", "aria-disabled", "disabled", "dir", "open", "data-orientation", "class"]
    });
    for (let parent = root.parentElement; parent; parent = parent.parentElement) {
      changes.observe(parent, { attributes: true, attributeFilter: ["dir", "data-orientation"] });
    }
    observeSizes();
    window.addEventListener("resize", update);
    document.fonts?.addEventListener("loadingdone", update);
    media?.addEventListener("change", update);
    update();

    onCleanup(() => {
      changes.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", update);
      document.fonts?.removeEventListener("loadingdone", update);
      media?.removeEventListener("change", update);
      bindings.value = undefined;
    });
  }, { flush: "post" });
  return bindings;
}
