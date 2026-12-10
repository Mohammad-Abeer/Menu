import type { Pence } from "./types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const gbpWhole = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

/** £25.00 */
export const formatPrice = (pence: Pence): string => gbp.format(pence / 100);

/** £25 when whole, £25.50 otherwise */
export const formatPriceShort = (pence: Pence): string =>
  pence % 100 === 0 ? gbpWhole.format(pence / 100) : gbp.format(pence / 100);

export const pad2 = (n: number): string => String(n).padStart(2, "0");
