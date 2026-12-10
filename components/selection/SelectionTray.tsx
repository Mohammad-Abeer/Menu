"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/format";
import { flavourIndex, tierIndex } from "@/lib/menu-data";
import type { SelectionLine } from "@/lib/selection";
import { useSelection } from "./SelectionProvider";

function describeLine(line: SelectionLine) {
  const names = line.flavourIds.map((id) => flavourIndex.get(id)?.flavour.name ?? id);
  return {
    title: names.length > 1 ? names.join(" + ") : (names[0] ?? ""),
    subtitle: `${tierIndex.get(line.tierId)?.name ?? ""}${names.length > 1 ? " · Mix" : ""}`,
  };
}

export function SelectionTray() {
  const { state, dispatch, count, total, lastAdded, trayOpen, setTrayOpen } = useSelection();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (trayOpen && !d.open) d.showModal();
    if (!trayOpen && d.open) d.close();
  }, [trayOpen]);

  return (
    <>
      {/* Launcher */}
      <div
        className={clsx(
          "pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4 transition-all duration-500 sm:justify-end sm:p-6",
          count > 0 ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        )}
      >
        <button
          type="button"
          onClick={() => setTrayOpen(true)}
          tabIndex={count > 0 ? 0 : -1}
          aria-hidden={count === 0}
          aria-haspopup="dialog"
          className={clsx(
            "pointer-events-auto flex w-full max-w-sm items-center gap-4 rounded-full border border-line-strong bg-ink-3/90 py-2 pl-2 pr-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-transform duration-300 hover:scale-[1.02] sm:w-auto",
          )}
        >
          {/* Re-keyed on every add so the CSS "pop" animation replays — no timers or effects needed. */}
          <span
            key={lastAdded?.at ?? 0}
            className={clsx("relative grid size-10 place-items-center rounded-full bg-iris text-ink", lastAdded && "animate-pop")}
          >
            <Icon name="tray" className="size-5" />
            <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-fg px-1 text-[0.7rem] font-semibold tabular-nums text-ink">
              {count}
            </span>
          </span>
          <span className="flex-1 text-left text-sm">Your selection</span>
          <span className="font-display text-lg tabular-nums">{formatPrice(total)}</span>
        </button>
      </div>

      {/* Drawer */}
      <dialog
        ref={ref}
        onClose={() => setTrayOpen(false)}
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        aria-labelledby="tray-title"
        className="dialog-drawer border-l border-line bg-ink-2 p-0 text-fg"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line p-6">
            <div>
              <h2 id="tray-title" className="font-display text-3xl">
                Your selection
              </h2>
              <p className="mt-1 text-sm text-muted">
                {count} {count === 1 ? "item" : "items"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="grid size-10 place-items-center rounded-full border border-line text-muted transition hover:text-fg"
              aria-label="Close selection"
            >
              <Icon name="x" />
            </button>
          </div>

          {state.lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <Icon name="tray" className="size-10 text-faint" />
              <p className="mt-4 text-muted">Nothing here yet. Tap + on any flavour to add it.</p>
            </div>
          ) : (
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {state.lines.map((line) => {
                const { title, subtitle } = describeLine(line);
                return (
                  <li key={line.key} className="flex items-center gap-4 py-5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{title}</p>
                      <p className="mt-0.5 text-xs uppercase tracking-wider text-faint">{subtitle}</p>
                    </div>
                    <div className="flex items-center rounded-full border border-line text-sm" role="group" aria-label={`${title} quantity`}>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "decrement", key: line.key })}
                        className="grid size-8 place-items-center text-muted hover:text-fg"
                        aria-label={`Remove one ${title}`}
                      >
                        <Icon name="minus" />
                      </button>
                      <span className="w-4 text-center tabular-nums">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "increment", key: line.key })}
                        className="grid size-8 place-items-center text-muted hover:text-fg"
                        aria-label={`Add another ${title}`}
                      >
                        <Icon name="plus" />
                      </button>
                    </div>
                    <span className="w-20 text-right tabular-nums">{formatPrice(line.unitPrice * line.qty)}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="border-t border-line p-6">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">Total</span>
              <span className="font-display text-4xl tabular-nums">{formatPrice(total)}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-faint">
              This is a wish-list, not an order. Show this screen to your host and they&apos;ll take it from here.
            </p>
            {state.lines.length > 0 && (
              <button
                type="button"
                onClick={() => dispatch({ type: "clear" })}
                className="mt-5 inline-flex items-center gap-2 text-sm text-muted transition hover:text-fg"
              >
                <Icon name="trash" />
                Clear selection
              </button>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
