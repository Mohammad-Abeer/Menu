import type { Pence } from "./types";

/**
 * The "selection tray": a guest builds a list of what they'd like and shows it
 * to their host. Pure reducer so it is trivially testable and framework-agnostic.
 */

export interface SelectionLine {
  /** Deterministic key: same flavour(s) + tier always collapse into one line. */
  key: string;
  tierId: string;
  flavourIds: string[];
  unitPrice: Pence;
  qty: number;
}

export interface SelectionState {
  lines: SelectionLine[];
}

export type SelectionAction =
  | { type: "add"; tierId: string; flavourIds: string[]; unitPrice: Pence }
  | { type: "increment"; key: string }
  | { type: "decrement"; key: string }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "hydrate"; state: SelectionState };

export const MAX_QTY = 9;

export const initialSelection: SelectionState = { lines: [] };

export function lineKey(tierId: string, flavourIds: string[]): string {
  // Sort so "mint + grape" and "grape + mint" are the same mix.
  return `${tierId}:${[...flavourIds].sort().join("+")}`;
}

export function selectionReducer(state: SelectionState, action: SelectionAction): SelectionState {
  switch (action.type) {
    case "add": {
      if (action.flavourIds.length === 0) return state;
      const key = lineKey(action.tierId, action.flavourIds);
      const existing = state.lines.find((l) => l.key === key);
      if (existing) {
        return {
          lines: state.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l)),
        };
      }
      return {
        lines: [
          ...state.lines,
          { key, tierId: action.tierId, flavourIds: action.flavourIds, unitPrice: action.unitPrice, qty: 1 },
        ],
      };
    }
    case "increment":
      return {
        lines: state.lines.map((l) => (l.key === action.key ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l)),
      };
    case "decrement":
      return {
        lines: state.lines
          .map((l) => (l.key === action.key ? { ...l, qty: l.qty - 1 } : l))
          .filter((l) => l.qty > 0),
      };
    case "remove":
      return { lines: state.lines.filter((l) => l.key !== action.key) };
    case "clear":
      return initialSelection;
    case "hydrate":
      return isSelectionState(action.state) ? action.state : state;
  }
}

export const selectionCount = (s: SelectionState) => s.lines.reduce((n, l) => n + l.qty, 0);
export const selectionTotal = (s: SelectionState): Pence => s.lines.reduce((n, l) => n + l.qty * l.unitPrice, 0);

/** Runtime guard for anything read back from localStorage. */
export function isSelectionState(value: unknown): value is SelectionState {
  if (!value || typeof value !== "object" || !Array.isArray((value as SelectionState).lines)) return false;
  return (value as SelectionState).lines.every(
    (l) =>
      typeof l?.key === "string" &&
      typeof l.tierId === "string" &&
      Array.isArray(l.flavourIds) &&
      l.flavourIds.every((id) => typeof id === "string") &&
      Number.isInteger(l.unitPrice) &&
      Number.isInteger(l.qty) &&
      l.qty > 0 &&
      l.qty <= MAX_QTY,
  );
}
