/** Money is always stored as integer minor units (pence) to avoid float drift. */
export type Pence = number;

export const FLAVOUR_TAGS = ["fruity", "fresh", "iced", "sweet", "floral", "bold"] as const;
export type FlavourTag = (typeof FLAVOUR_TAGS)[number];

export interface Flavour {
  /** Stable, URL-safe id. Unique across the whole menu. */
  id: string;
  name: string;
  description: string;
  /** Short tasting notes rendered as chips. */
  notes: string[];
  tags: FlavourTag[];
  /** House favourite, highlighted in the UI. */
  signature?: boolean;
}

export interface MixOption {
  /** How many flavours make up one mix. */
  size: number;
  /** Tiers whose flavours can be mixed together. */
  eligibleTierIds: string[];
  label: string;
}

export interface Tier {
  id: string;
  name: string;
  price: Pence;
  tagline: string;
  flavours: Flavour[];
  mix?: MixOption;
}

export interface MenuCategory {
  id: string;
  name: string;
  intro: string;
  tiers: Tier[];
}
