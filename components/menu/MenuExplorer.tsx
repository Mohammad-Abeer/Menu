"use client";

import clsx from "clsx";
import { useDeferredValue, useMemo, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { filterTiers, isFiltering } from "@/lib/filter";
import { formatPriceShort } from "@/lib/format";
import { useHotkey, useIsStuck, useScrollSpy } from "@/lib/hooks";
import type { FlavourTag, MenuCategory } from "@/lib/types";
import { FLAVOUR_TAGS } from "@/lib/types";
import { useUrlParams } from "@/lib/url-state";
import { TierSection } from "./TierSection";

export type ViewMode = "grid" | "list";

const TAG_LABELS: Record<FlavourTag, string> = {
  fruity: "Fruity",
  fresh: "Fresh & minty",
  iced: "Iced",
  sweet: "Sweet",
  floral: "Floral",
  bold: "Bold",
};

const parseTags = (raw: string | null): FlavourTag[] =>
  (raw ?? "").split(",").filter((t): t is FlavourTag => (FLAVOUR_TAGS as readonly string[]).includes(t));

export function MenuExplorer({ category }: { category: MenuCategory }) {
  // The URL is the single source of truth → every filter combination is shareable.
  const [params, setParams] = useUrlParams();
  const query = params.get("q") ?? "";
  const tags = useMemo(() => parseTags(params.get("tags")), [params]);
  const view: ViewMode = params.get("view") === "list" ? "list" : "grid";

  const setQuery = (q: string) => setParams({ q: q || null });
  const setTags = (next: FlavourTag[]) => setParams({ tags: next.length ? next.join(",") : null });
  const setView = (v: ViewMode) => setParams({ view: v === "list" ? "list" : null });

  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const { sentinel, stuck } = useIsStuck<HTMLDivElement>();

  const filterState = useMemo(() => ({ query: deferredQuery, tags }), [deferredQuery, tags]);
  const filtering = isFiltering(filterState);
  const tiers = useMemo(() => filterTiers(category.tiers, filterState), [category.tiers, filterState]);
  const visibleTiers = filtering ? tiers.filter((t) => t.visible.length > 0) : tiers;
  const resultCount = tiers.reduce((n, t) => n + t.visible.length, 0);

  const sectionIds = useMemo(() => visibleTiers.map((t) => `tier-${t.id}`), [visibleTiers]);
  const activeId = useScrollSpy(sectionIds);

  useHotkey("/", (e) => {
    e.preventDefault();
    searchRef.current?.focus();
  });

  const resultsRef = useRef<HTMLDivElement>(null);

  // When the result set changes while the toolbar is pinned, bring the top of
  // the results back into view so a shrinking list never strands the user.
  const revealResults = () => {
    if (!stuck) return;
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: "start" }));
  };

  const updateQuery = (value: string) => {
    setQuery(value);
    revealResults();
  };

  const toggleTag = (tag: FlavourTag) => {
    setTags(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]);
    revealResults();
  };

  const reset = () => {
    setParams({ q: null, tags: null });
    revealResults();
  };

  return (
    <section id="menu" aria-labelledby="menu-heading" className="relative">
      <div className="mx-auto max-w-6xl px-6 pt-24 sm:pt-32">
        <p className="text-xs uppercase tracking-[0.3em] text-faint">The menu</p>
        <h2 id="menu-heading" className="mt-4 font-display text-5xl tracking-tight sm:text-7xl">
          {category.name}
        </h2>
        <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">{category.intro}</p>
      </div>

      <div ref={sentinel} aria-hidden className="h-px" />

      {/* Sticky toolbar */}
      <div
        className={clsx(
          "sticky top-0 z-30 mt-10 transition-[background,border-color,backdrop-filter] duration-300",
          stuck ? "border-b border-line bg-ink/80 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <div className="mx-auto max-w-6xl px-6">
          {/* Tier navigation */}
          <nav aria-label="Tiers" className="no-scrollbar -mx-6 flex gap-1 overflow-x-auto px-6 pt-3">
            {category.tiers.map((t) => {
              const id = `tier-${t.id}`;
              const active = activeId === id;
              const hidden = filtering && !visibleTiers.some((v) => v.id === t.id);
              return (
                <a
                  key={t.id}
                  href={`#${id}`}
                  aria-current={active ? "location" : undefined}
                  aria-disabled={hidden || undefined}
                  className={clsx(
                    "relative shrink-0 rounded-full px-4 py-2 text-sm transition",
                    active ? "bg-white/[0.07] text-fg" : "text-muted hover:text-fg",
                    hidden && "pointer-events-none opacity-30",
                  )}
                >
                  {t.name}
                  <span className="ml-2 tabular-nums text-faint">{formatPriceShort(t.price)}</span>
                </a>
              );
            })}
          </nav>

          {/* Search, filters, view */}
          <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center">
            <label className="group relative flex items-center lg:w-72">
              <span className="sr-only">Search flavours</span>
              <Icon name="search" className="pointer-events-none absolute left-3.5 text-faint" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && updateQuery("")}
                placeholder="Search flavours, notes…"
                autoComplete="off"
                className="h-10 w-full rounded-full border border-line bg-white/[0.03] pl-10 pr-10 text-sm text-fg placeholder:text-faint transition focus:border-line-strong focus:bg-white/[0.05] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              <kbd className="pointer-events-none absolute right-3 hidden rounded border border-line px-1.5 text-[0.65rem] text-faint group-focus-within:opacity-0 sm:block">
                /
              </kbd>
            </label>

            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div role="group" aria-label="Filter by profile" className="no-scrollbar -mx-6 flex flex-1 gap-2 overflow-x-auto px-6 lg:mx-0 lg:px-0">
                {FLAVOUR_TAGS.map((tag) => {
                  const on = tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleTag(tag)}
                      className={clsx(
                        "h-9 shrink-0 rounded-full border px-3.5 text-sm transition",
                        on
                          ? "border-transparent bg-fg text-ink"
                          : "border-line text-muted hover:border-line-strong hover:text-fg",
                      )}
                    >
                      {TAG_LABELS[tag]}
                    </button>
                  );
                })}
              </div>

              <div role="radiogroup" aria-label="Layout" className="hidden shrink-0 rounded-full border border-line p-1 sm:flex">
                {(["grid", "list"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={view === v}
                    aria-label={`${v === "grid" ? "Grid" : "List"} view`}
                    onClick={() => setView(v)}
                    className={clsx(
                      "grid size-8 place-items-center rounded-full transition",
                      view === v ? "bg-white/10 text-fg" : "text-faint hover:text-fg",
                    )}
                  >
                    <Icon name={v} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6">
        <div ref={resultsRef} aria-live="polite" className="min-h-6 scroll-mt-48 pt-6 text-sm text-muted">
          {filtering && (
            <span className="inline-flex items-center gap-3">
              {resultCount} {resultCount === 1 ? "flavour" : "flavours"} found
              <button type="button" onClick={reset} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                Clear filters
              </button>
            </span>
          )}
        </div>

        {visibleTiers.length > 0 ? (
          <div>
            {visibleTiers.map((tier) => (
              <TierSection
                key={tier.id}
                tier={tier}
                index={category.tiers.findIndex((t) => t.id === tier.id)}
                view={view}
                query={deferredQuery}
                filtering={filtering}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-32 text-center">
            <p className="font-display text-3xl">Nothing quite matches.</p>
            <p className="mt-3 max-w-sm text-muted">Try a different note, or ask your host — they love a challenge.</p>
            <button type="button" onClick={reset} className="mt-8 rounded-full border border-line-strong px-5 py-2.5 text-sm transition hover:bg-white/5">
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
