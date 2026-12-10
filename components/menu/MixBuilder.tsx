"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useSelection } from "@/components/selection/SelectionProvider";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/format";
import { flavourIndex, tierIndex } from "@/lib/menu-data";
import type { Tier } from "@/lib/types";

/** Card + modal that lets guests compose an N-flavour mix from eligible tiers. */
export function MixCard({ tier, view }: { tier: Tier; view: "grid" | "list" }) {
  const [open, setOpen] = useState(false);
  const mix = tier.mix;
  if (!mix) return null;

  const eligibleNames = mix.eligibleTierIds.map((id) => tierIndex.get(id)?.name).join(" / ");

  return (
    <>
      <li
        className={clsx(
          "relative overflow-hidden",
          view === "grid"
            ? "rounded-2xl border border-dashed border-line-strong p-5"
            : "border-b border-line py-5 last:border-b-0",
        )}
      >
        {view === "grid" && (
          <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-iris opacity-20 blur-3xl" />
        )}
        <div className={clsx("relative flex gap-4", view === "grid" ? "h-full flex-col" : "items-center")}>
          <div className="min-w-0 flex-1">
            <h4 className="flex items-center gap-2 text-lg font-medium text-fg">
              <Icon name="shuffle" className="text-iris-teal" />
              {mix.label}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Pair any {mix.size} flavours from {eligibleNames}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-fg px-4 py-2 text-sm font-medium text-ink transition hover:bg-white"
          >
            Build a mix
          </button>
        </div>
      </li>
      <MixDialog tier={tier} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function MixDialog({ tier, open, onClose }: { tier: Tier; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const { dispatch, setTrayOpen } = useSelection();
  const mix = tier.mix!;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < mix.size ? [...p, id] : p));

  const complete = picked.length === mix.size;

  const submit = () => {
    if (!complete) return;
    dispatch({ type: "add", tierId: tier.id, flavourIds: picked, unitPrice: tier.price });
    setPicked([]);
    onClose();
    setTrayOpen(true);
  };

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setPicked([]);
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby="mix-title"
      className="dialog-pop m-auto w-[min(560px,calc(100vw-2rem))] rounded-3xl border border-line-strong bg-ink-2 p-0 text-fg shadow-2xl"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line p-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-faint">{tier.name} · {formatPrice(tier.price)}</p>
            <h2 id="mix-title" className="mt-1 font-display text-3xl">
              Build your mix
            </h2>
            <p className="mt-1 text-sm text-muted" aria-live="polite">
              {complete ? "Perfect pairing. Ready to add." : `Choose ${mix.size - picked.length} more`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:text-fg"
            aria-label="Close"
          >
            <Icon name="x" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-6">
          {mix.eligibleTierIds.map((tid) => {
            const t = tierIndex.get(tid);
            if (!t) return null;
            return (
              <fieldset key={tid}>
                <legend className="mb-3 text-xs uppercase tracking-[0.2em] text-faint">{t.name}</legend>
                <div className="flex flex-wrap gap-2">
                  {t.flavours.map((f) => {
                    const on = picked.includes(f.id);
                    const disabled = !on && complete;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={on}
                        disabled={disabled}
                        onClick={() => toggle(f.id)}
                        className={clsx(
                          "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition",
                          on
                            ? "border-transparent bg-fg text-ink"
                            : "border-line-strong text-fg/85 hover:border-fg/40",
                          disabled && "cursor-not-allowed opacity-35",
                        )}
                      >
                        {on && <Icon name="check" />}
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line p-6">
          <p className="min-w-0 truncate text-sm text-muted">
            {picked.length > 0 ? picked.map((id) => flavourIndex.get(id)?.flavour.name).join(" + ") : "Nothing picked yet"}
          </p>
          <button
            type="button"
            onClick={submit}
            disabled={!complete}
            className="shrink-0 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-ink transition enabled:hover:bg-white disabled:opacity-30"
          >
            Add mix · {formatPrice(tier.price)}
          </button>
        </div>
      </div>
    </dialog>
  );
}
