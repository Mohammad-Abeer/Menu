import type { Flavour, MenuCategory, Tier } from "./types";

/**
 * Single source of truth for the menu. Everything in the UI (navigation,
 * filters, structured data, the selection tray) is derived from this object,
 * so updating the menu is a one-file change.
 */
export const shisha: MenuCategory = {
  id: "shisha",
  name: "Shisha",
  intro:
    "Hand-packed to order and served over natural coals. Choose a tier, then a flavour — or ask your host for a recommendation.",
  tiers: [
    {
      id: "al-fakhir",
      name: "Al Fakhir",
      price: 2500,
      tagline: "The timeless classics",
      flavours: [
        {
          id: "mint",
          name: "Mint",
          description: "Cool, clean spearmint with a crisp, lingering finish.",
          notes: ["Spearmint", "Clean"],
          tags: ["fresh"],
        },
        {
          id: "grape",
          name: "Grape",
          description: "Ripe dark grape — rich, juicy and smooth on the draw.",
          notes: ["Dark grape", "Juicy"],
          tags: ["fruity", "sweet"],
        },
        {
          id: "watermelon",
          name: "Watermelon",
          description: "Sun-ripened watermelon, light and endlessly refreshing.",
          notes: ["Watermelon", "Light"],
          tags: ["fruity", "fresh"],
        },
        {
          id: "double-apple",
          name: "Double Apple",
          description: "The original lounge classic: red and green apple with a hint of anise.",
          notes: ["Apple", "Anise"],
          tags: ["fruity", "bold"],
          signature: true,
        },
        {
          id: "frozen-blueberry",
          name: "Frozen Blueberry",
          description: "Wild blueberry layered over an icy menthol base.",
          notes: ["Blueberry", "Ice"],
          tags: ["fruity", "iced"],
        },
        {
          id: "frozen-raspberry",
          name: "Frozen Raspberry",
          description: "Tart raspberry with a frosted, cooling edge.",
          notes: ["Raspberry", "Ice"],
          tags: ["fruity", "iced"],
        },
      ],
    },
    {
      id: "premium",
      name: "Premium",
      price: 3000,
      tagline: "Richer blends, bigger clouds",
      mix: {
        size: 2,
        eligibleTierIds: ["al-fakhir", "premium"],
        label: "Mix of 2 flavours",
      },
      flavours: [
        {
          id: "lychee",
          name: "Lychee",
          description: "Fragrant lychee — delicate, floral and gently sweet.",
          notes: ["Lychee", "Floral"],
          tags: ["fruity", "floral", "sweet"],
        },
        {
          id: "love-66",
          name: "Love 66",
          description: "Passion fruit, honeydew and a whisper of mint. A crowd favourite.",
          notes: ["Passion fruit", "Melon", "Mint"],
          tags: ["fruity", "fresh"],
          signature: true,
        },
        {
          id: "ladykiller",
          name: "Ladykiller",
          description: "Mango, melon and berries lifted by a cool mint breeze.",
          notes: ["Mango", "Berries", "Mint"],
          tags: ["fruity", "fresh"],
        },
        {
          id: "pineapple",
          name: "Pineapple",
          description: "Bright tropical pineapple — tangy, sweet and sunny.",
          notes: ["Pineapple", "Tropical"],
          tags: ["fruity", "sweet"],
        },
        {
          id: "frozen-apple",
          name: "Frozen Apple",
          description: "Crisp green apple chilled with a clean icy finish.",
          notes: ["Green apple", "Ice"],
          tags: ["fruity", "iced"],
        },
      ],
    },
    {
      id: "savacco",
      name: "Savacco",
      price: 3500,
      tagline: "Bold, smooth & long-lasting",
      flavours: [
        {
          id: "purple-rain",
          name: "Purple Rain",
          description: "Dark berries and grape with a deep, velvety finish.",
          notes: ["Berries", "Grape"],
          tags: ["fruity", "bold"],
        },
        {
          id: "black-mamba",
          name: "Black Mamba",
          description: "Intense blackcurrant with a sharp, cooling bite.",
          notes: ["Blackcurrant", "Ice"],
          tags: ["bold", "iced"],
        },
        {
          id: "g6-on-the-rocks",
          name: "G6 on the Rocks",
          description: "Zesty citrus poured over crushed ice.",
          notes: ["Citrus", "Ice"],
          tags: ["fresh", "iced"],
        },
        {
          id: "sweet-melon",
          name: "Sweet Melon",
          description: "Honeydew and cantaloupe, soft and mellow.",
          notes: ["Honeydew", "Cantaloupe"],
          tags: ["fruity", "sweet"],
        },
      ],
    },
    {
      id: "savanna",
      name: "Savanna",
      price: 4000,
      tagline: "Our top-shelf house reserve",
      flavours: [
        {
          id: "tropical-star",
          name: "Tropical Star",
          description: "Mango, passion fruit and guava in a vivid tropical medley.",
          notes: ["Mango", "Guava"],
          tags: ["fruity", "sweet"],
        },
        {
          id: "sweet-mojito",
          name: "Sweet Mojito",
          description: "Lime, garden mint and a touch of cane sugar.",
          notes: ["Lime", "Mint"],
          tags: ["fresh", "sweet"],
        },
        {
          id: "select-honeyed",
          name: "Select Honeyed",
          description: "The house blend: golden honey, warm and rounded. Only at Select.",
          notes: ["Honey", "Warm"],
          tags: ["sweet", "bold"],
          signature: true,
        },
        {
          id: "arctic-blast",
          name: "Arctic Blast",
          description: "Maximum chill — pure menthol for the ice purist.",
          notes: ["Menthol", "Extra ice"],
          tags: ["iced", "fresh"],
        },
      ],
    },
  ],
};

/* ---------- Derived lookups (computed once at module load) ---------- */

export interface FlavourRef {
  flavour: Flavour;
  tier: Tier;
}

export const flavourIndex: ReadonlyMap<string, FlavourRef> = new Map(
  shisha.tiers.flatMap((tier) => tier.flavours.map((flavour) => [flavour.id, { flavour, tier }] as const)),
);

export const tierIndex: ReadonlyMap<string, Tier> = new Map(shisha.tiers.map((t) => [t.id, t]));

export const menuStats = {
  tiers: shisha.tiers.length,
  flavours: flavourIndex.size,
  from: Math.min(...shisha.tiers.map((t) => t.price)),
};
