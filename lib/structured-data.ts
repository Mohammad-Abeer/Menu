import type { MenuCategory } from "./types";

/** schema.org/Menu so search engines can understand the menu. */
export function toMenuJsonLd(category: MenuCategory) {
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Select Lounge — ${category.name}`,
    inLanguage: "en-GB",
    hasMenuSection: category.tiers.map((tier) => ({
      "@type": "MenuSection",
      name: tier.name,
      description: tier.tagline,
      hasMenuItem: tier.flavours.map((f) => ({
        "@type": "MenuItem",
        name: f.name,
        description: f.description,
        offers: { "@type": "Offer", price: (tier.price / 100).toFixed(2), priceCurrency: "GBP" },
      })),
    })),
  };
}
