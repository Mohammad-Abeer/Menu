import { describe, expect, it } from "vitest";
import { filterTiers, matchesFlavour } from "@/lib/filter";
import { formatPrice, formatPriceShort } from "@/lib/format";
import { flavourIndex, menuStats, shisha, tierIndex } from "@/lib/menu-data";
import {
  MAX_QTY,
  initialSelection,
  isSelectionState,
  lineKey,
  selectionCount,
  selectionReducer,
  selectionTotal,
} from "@/lib/selection";
import { FLAVOUR_TAGS } from "@/lib/types";

const mint = flavourIndex.get("mint")!.flavour;

describe("menu data integrity", () => {
  it("has globally unique flavour ids", () => {
    const ids = shisha.tiers.flatMap((t) => t.flavours.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uses integer pence prices in ascending tier order", () => {
    const prices = shisha.tiers.map((t) => t.price);
    prices.forEach((p) => expect(Number.isInteger(p)).toBe(true));
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
  });

  it("only references known tags and tiers", () => {
    for (const tier of shisha.tiers) {
      tier.mix?.eligibleTierIds.forEach((id) => expect(tierIndex.has(id)).toBe(true));
      tier.flavours.forEach((f) => f.tags.forEach((t) => expect(FLAVOUR_TAGS).toContain(t)));
    }
  });

  it("derives stats", () => {
    expect(menuStats).toEqual({ tiers: 4, flavours: 19, from: 2500 });
  });
});

describe("filtering", () => {
  it("matches name, notes and description case-insensitively", () => {
    expect(matchesFlavour(mint, { query: "MINT", tags: [] })).toBe(true);
    expect(matchesFlavour(mint, { query: "spearmint", tags: [] })).toBe(true);
    expect(matchesFlavour(mint, { query: "crisp finish", tags: [] })).toBe(true);
    expect(matchesFlavour(mint, { query: "mango", tags: [] })).toBe(false);
  });

  it("requires every selected tag (AND semantics)", () => {
    const tiers = filterTiers(shisha.tiers, { query: "", tags: ["fruity", "iced"] });
    const names = tiers.flatMap((t) => t.visible.map((f) => f.name));
    expect(names).toEqual(["Frozen Blueberry", "Frozen Raspberry", "Frozen Apple"]);
  });

  it("ignores diacritics", () => {
    expect(matchesFlavour(mint, { query: "mínt", tags: [] })).toBe(true);
  });
});

describe("selection reducer", () => {
  const add = (flavourIds: string[], tierId = "al-fakhir", unitPrice = 2500) =>
    ({ type: "add", tierId, flavourIds, unitPrice }) as const;

  it("collapses identical items into one line", () => {
    let s = selectionReducer(initialSelection, add(["mint"]));
    s = selectionReducer(s, add(["mint"]));
    expect(s.lines).toHaveLength(1);
    expect(selectionCount(s)).toBe(2);
    expect(selectionTotal(s)).toBe(5000);
  });

  it("treats mixes as order-independent", () => {
    expect(lineKey("premium", ["mint", "lychee"])).toBe(lineKey("premium", ["lychee", "mint"]));
  });

  it("caps quantity and removes at zero", () => {
    let s = selectionReducer(initialSelection, add(["grape"]));
    const key = s.lines[0]!.key;
    for (let i = 0; i < 20; i++) s = selectionReducer(s, { type: "increment", key });
    expect(s.lines[0]!.qty).toBe(MAX_QTY);
    for (let i = 0; i < MAX_QTY; i++) s = selectionReducer(s, { type: "decrement", key });
    expect(s.lines).toHaveLength(0);
  });

  it("rejects malformed persisted state", () => {
    expect(isSelectionState({ lines: [{ key: 1 }] })).toBe(false);
    expect(isSelectionState(null)).toBe(false);
    const bad = selectionReducer(initialSelection, { type: "hydrate", state: { lines: "x" } as never });
    expect(bad).toBe(initialSelection);
  });
});

describe("formatting", () => {
  it("formats GBP", () => {
    expect(formatPrice(2500)).toBe("£25.00");
    expect(formatPriceShort(2500)).toBe("£25");
    expect(formatPriceShort(2550)).toBe("£25.50");
  });
});
