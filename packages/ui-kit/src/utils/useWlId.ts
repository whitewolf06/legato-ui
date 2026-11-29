import { type ComponentInternalInstance, getCurrentInstance } from "vue";
import { useWlIdPrefix } from "../config";

const renderIds = new WeakMap<ComponentInternalInstance, number>();

/** Root-scoped IDs use the same SSR and hydration path on Vue 3.4 and 3.5. */
export function useWlId(): string {
  const instance = getCurrentInstance();
  if (!instance) throw new Error("Legato UI IDs must be generated during component setup");
  const context = instance.appContext;
  const index = renderIds.get(instance.root) ?? 0;
  renderIds.set(instance.root, index + 1);
  // A fresh root resets IDs for each SSR render, even when its app is reused.
  const config = context.config as typeof context.config & { idPrefix?: string };
  return `${config.idPrefix || useWlIdPrefix() || "v"}-${index}`;
}

/** Restore a component's own server ID when Suspense branches hydrate out of order. */
export function useWlHydrationId(marker = "data-wl-uid"): string {
  const generatedId = useWlId();
  const instance = getCurrentInstance()!;
  const root = instance.vnode.el as Node | null;
  // Teleported components put their marker first in the source fragment.
  const element = root?.nodeType === 8 && root.nodeValue === "[" ? root.nextSibling : root;
  const serverId = element?.nodeType === 1 ? (element as Element).getAttribute(marker) : null;
  // A new instance can mount before another branch reaches its server markup.
  return serverId ?? (instance.root.vnode.el ? `${generatedId}-client` : generatedId);
}
