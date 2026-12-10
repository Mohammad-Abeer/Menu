"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import {
  initialSelection,
  lineKey,
  selectionCount,
  selectionReducer,
  selectionTotal,
  type SelectionAction,
  type SelectionState,
} from "@/lib/selection";

const STORAGE_KEY = "select-lounge:selection:v1";

interface SelectionContextValue {
  state: SelectionState;
  dispatch: React.Dispatch<SelectionAction>;
  count: number;
  total: number;
  /** Quantity of a given line key, 0 if absent. */
  qtyOf: (key: string) => number;
  /** Last added line key; drives the tray "bump" micro-interaction. */
  lastAdded: { key: string; at: number } | null;
  trayOpen: boolean;
  setTrayOpen: (open: boolean) => void;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const [state, rawDispatch] = useReducer(selectionReducer, initialSelection);
  const [lastAdded, setLastAdded] = useState<SelectionContextValue["lastAdded"]>(null);
  const [trayOpen, setTrayOpen] = useState(false);
  // State, not a ref: persisting must wait for the render that already contains
  // the hydrated selection. With a ref, the save effect ran in the same commit as
  // the load and wrote the empty initial state back — and under Strict Mode's
  // double-run the second load then read that empty value and wiped the selection.
  const [hydrated, setHydrated] = useState(false);

  // Hydrate once on mount. Done in an effect (not lazy init) to keep SSR markup stable.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) rawDispatch({ type: "hydrate", state: JSON.parse(raw) });
    } catch {
      /* storage unavailable or corrupt — start fresh */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage after mount
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota / private mode — non-critical */
    }
  }, [state, hydrated]);

  const dispatch = useCallback((action: SelectionAction) => {
    rawDispatch(action);
    if (action.type === "add") {
      setLastAdded({ key: lineKey(action.tierId, action.flavourIds), at: Date.now() });
    }
  }, []);

  const value = useMemo<SelectionContextValue>(() => {
    const qty = new Map(state.lines.map((l) => [l.key, l.qty]));
    return {
      state,
      dispatch,
      count: selectionCount(state),
      total: selectionTotal(state),
      qtyOf: (key) => qty.get(key) ?? 0,
      lastAdded,
      trayOpen,
      setTrayOpen,
    };
  }, [state, dispatch, lastAdded, trayOpen]);

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection must be used within <SelectionProvider>");
  return ctx;
}
