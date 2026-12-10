import type { Flavour, FlavourTag, Tier } from "./types";

export interface FilterState {
  query: string;
  tags: FlavourTag[];
}

/** Lower-case and strip diacritics so "Lychée" matches "lychee". */
const normalise = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

export function matchesFlavour(flavour: Flavour, { query, tags }: FilterState): boolean {
  if (tags.length > 0 && !tags.every((t) => flavour.tags.includes(t))) return false;

  const q = normalise(query);
  if (!q) return true;

  const haystack = normalise([flavour.name, flavour.description, ...flavour.notes].join(" "));
  // Every whitespace-separated term must appear somewhere (order-independent).
  return q.split(/\s+/).every((term) => haystack.includes(term));
}

export interface FilteredTier extends Tier {
  visible: Flavour[];
}

export function filterTiers(tiers: Tier[], state: FilterState): FilteredTier[] {
  return tiers.map((tier) => ({
    ...tier,
    visible: tier.flavours.filter((f) => matchesFlavour(f, state)),
  }));
}

export const isFiltering = ({ query, tags }: FilterState) => query.trim() !== "" || tags.length > 0;
