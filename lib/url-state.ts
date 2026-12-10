"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Minimal URL-search-params store built on useSyncExternalStore.
 *
 * Why not next/navigation's useSearchParams? On a statically rendered page it
 * forces the subtree to bail out to client-side rendering, which would remove
 * the whole menu from the prerendered HTML. Here the server snapshot is the
 * empty query (default filters), so the full menu ships as static HTML and the
 * client reconciles with the real URL right after hydration.
 */

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", cb);
  };
}

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => "";

export type ParamPatch = Record<string, string | null | undefined>;

export function useUrlParams() {
  const search = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const update = useCallback((patch: ParamPatch) => {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(patch)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.search === window.location.search) return;
    window.history.replaceState(window.history.state, "", url);
    listeners.forEach((l) => l());
  }, []);

  return [params, update] as const;
}
