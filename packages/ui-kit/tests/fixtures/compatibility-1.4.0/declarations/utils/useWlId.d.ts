/** Root-scoped IDs use the same SSR and hydration path on Vue 3.4 and 3.5. */
export declare function useWlId(): string;
/** Restore a component's own server ID when Suspense branches hydrate out of order. */
export declare function useWlHydrationId(marker?: string): string;
