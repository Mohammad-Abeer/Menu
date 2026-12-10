"use client";

import clsx from "clsx";
import { useSelection } from "@/components/selection/SelectionProvider";
import { Icon } from "@/components/ui/Icon";
import { Highlight } from "@/components/ui/Highlight";
import { lineKey } from "@/lib/selection";
import type { Flavour, Tier } from "@/lib/types";
import type { ViewMode } from "./MenuExplorer";

interface Props {
  flavour: Flavour;
  tier: Tier;
  view: ViewMode;
  query: string;
}

export function FlavourCard({ flavour, tier, view, query }: Props) {
  const { dispatch, qtyOf } = useSelection();
  const key = lineKey(tier.id, [flavour.id]);
  const qty = qtyOf(key);
  const selected = qty > 0;

  const add = () => dispatch({ type: "add", tierId: tier.id, flavourIds: [flavour.id], unitPrice: tier.price });

  const controls = selected ? (
    <div
      className="flex items-center rounded-full border border-line-strong bg-ink-3 text-sm"
      role="group"
      aria-label={`${flavour.name} quantity`}
    >
      <button
        type="button"
        onClick={() => dispatch({ type: "decrement", key })}
        className="grid size-9 place-items-center rounded-full text-muted transition hover:text-fg"
        aria-label={`Remove one ${flavour.name}`}
      >
        <Icon name="minus" />
      </button>
      <span className="w-5 text-center tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        onClick={() => dispatch({ type: "increment", key })}
        className="grid size-9 place-items-center rounded-full text-muted transition hover:text-fg"
        aria-label={`Add another ${flavour.name}`}
      >
        <Icon name="plus" />
      </button>
    </div>
  ) : (
    <button
      type="button"
      onClick={add}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-fg/80 transition duration-300 hover:border-transparent hover:bg-fg hover:text-ink"
      aria-label={`Add ${flavour.name} (${tier.name}) to your selection`}
    >
      <Icon name="plus" />
    </button>
  );

  if (view === "list") {
    return (
      <li
        className={clsx(
          "group flex items-center gap-4 border-b border-line py-5 transition-colors last:border-b-0",
          selected && "border-iris-violet/30",
        )}
      >
        <div className="min-w-0 flex-1">
          <h4 className="flex flex-wrap items-center gap-2 text-lg font-medium text-fg">
            <Highlight text={flavour.name} query={query} />
            {flavour.signature && <SignatureBadge />}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            <Highlight text={flavour.description} query={query} />
          </p>
        </div>
        {controls}
      </li>
    );
  }

  return (
    <li
      data-active={selected}
      className={clsx(
        "iris-border group relative flex flex-col rounded-2xl border border-line bg-ink-2/60 p-5 transition duration-500 hover:-translate-y-0.5 hover:bg-ink-2",
        selected && "bg-ink-2",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-lg font-medium leading-snug text-fg">
          <Highlight text={flavour.name} query={query} />
        </h4>
        {flavour.signature && <SignatureBadge />}
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        <Highlight text={flavour.description} query={query} />
      </p>
      <div className="mt-5 flex items-end justify-between gap-3">
        <ul className="flex flex-wrap gap-1.5" aria-label="Tasting notes">
          {flavour.notes.map((n) => (
            <li key={n} className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[0.7rem] text-fg/70">
              {n}
            </li>
          ))}
        </ul>
        {controls}
      </div>
    </li>
  );
}

function SignatureBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-iris-violet/30 bg-iris-violet/10 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wider text-iris-pink">
      <Icon name="sparkle" className="size-3" />
      Signature
    </span>
  );
}
