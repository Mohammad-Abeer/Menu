"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks which section is currently "active" while scrolling.
 * A section becomes active once its top crosses ~35% of the viewport.
 */
export function useScrollSpy(ids: string[], { offsetRatio = 0.35 } = {}): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        // Pick the visible section that appears first in document order.
        const first = els.find((el) => visible.has(el.id));
        setActive(first?.id ?? null);
      },
      { rootMargin: `-${offsetRatio * 100}% 0px -${(1 - offsetRatio) * 100 - 1}% 0px` },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key, offsetRatio]);

  return active;
}

/** Global keyboard shortcut that ignores keystrokes while typing in a field. */
export function useHotkey(key: string, handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t?.closest("input, textarea, select, [contenteditable='true']");
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === key) ref.current(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [key]);
}

/** True once the element has scrolled past the top of the viewport. */
export function useIsStuck<T extends HTMLElement>() {
  const sentinel = useRef<T | null>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry?.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { sentinel, stuck };
}
