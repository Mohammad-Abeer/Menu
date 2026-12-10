"use client";

import clsx from "clsx";
import { formatPriceShort, pad2 } from "@/lib/format";
import type { FilteredTier } from "@/lib/filter";
import { FlavourCard } from "./FlavourCard";
import type { ViewMode } from "./MenuExplorer";
import { MixCard } from "./MixBuilder";

interface Props {
  tier: FilteredTier;
  index: number;
  view: ViewMode;
  query: string;
  filtering: boolean;
}

export function TierSection({ tier, index, view, query, filtering }: Props) {
  const headingId = `${tier.id}-heading`;

  return (
    <section id={`tier-${tier.id}`} aria-labelledby={headingId} className="scroll-mt-40 py-14 first:pt-10 sm:py-20">
      <div className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-baseline gap-5">
          <span className="font-display text-sm tabular-nums text-faint">{pad2(index + 1)}</span>
          <div>
            <h3 id={headingId} className="font-display text-4xl tracking-tight text-fg sm:text-5xl">
              {tier.name}
            </h3>
            <p className="mt-2 text-sm text-muted">{tier.tagline}</p>
          </div>
        </div>
        <div className="flex items-baseline gap-3 pl-10 sm:pl-0">
          <span className="text-xs uppercase tracking-[0.2em] text-faint">Per shisha</span>
          <span className="font-display text-4xl tabular-nums text-iris sm:text-5xl">{formatPriceShort(tier.price)}</span>
        </div>
      </div>

      <ul
        className={clsx(
          "mt-8",
          view === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "sm:pl-10",
        )}
      >
        {tier.visible.map((f) => (
          <FlavourCard key={f.id} flavour={f} tier={tier} view={view} query={query} />
        ))}
        {tier.mix && !filtering && <MixCard tier={tier} view={view} />}
      </ul>
    </section>
  );
}
