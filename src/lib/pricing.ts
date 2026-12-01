// One shared public pricing rule for every page, the cart and structured data.
import { naira } from "./format";

export type PriceVariant = { id: string; label: string; price: number; available: boolean };
export type PricedProduct = {
  slug: string; name: string; tags?: string[] | null; tier?: string | null;
  price_status?: string | null; confirmed_price?: number | null; stocked_variant?: string | null;
  variants?: PriceVariant[] | null;
  brand: { name: string; slug?: string }; size: { display_name: string };
};

export type PublicPrice =
  | { mode: "fixed"; price: number }
  | { mode: "variants"; from: number; variants: PriceVariant[] }
  | { mode: "quote" };

const isUsed = (p: PricedProduct) =>
  p.brand.slug === "tokunbo" || p.brand.name.toLowerCase() === "tokunbo" || (p.tags ?? []).includes("tokunbo") || p.tier === "tokunbo";

export function publicPrice(p: PricedProduct): PublicPrice {
  if (p.price_status !== "confirmed") return { mode: "quote" };
  // Tokunbo needs a confirmed price AND recorded condition details.
  if (isUsed(p) && !(p.stocked_variant ?? "").trim()) return { mode: "quote" };
  const variants = (p.variants ?? []).filter((v) => v.available && v.price > 0).sort((a, b) => a.price - b.price);
  const distinct = new Set(variants.map((v) => v.price));
  if (variants.length > 1 && distinct.size > 1) return { mode: "variants", from: variants[0]!.price, variants };
  if (variants.length >= 1) return { mode: "fixed", price: variants[0]!.price };
  if (p.confirmed_price && p.confirmed_price > 0) return { mode: "fixed", price: p.confirmed_price };
  return { mode: "quote" };
}

export function priceLabel(price: PublicPrice): string {
  if (price.mode === "fixed") return `${naira(price.price)} per tyre`;
  if (price.mode === "variants") return `From ${naira(price.from)} per tyre`;
  return "Request current price";
}

/** Price to charge for a cart line, or null when the line can't be bought. */
export function chargePrice(price: PublicPrice, variantId?: string | null): number | null {
  if (price.mode === "fixed") return price.price;
  if (price.mode === "variants") return price.variants.find((v) => v.id === variantId)?.price ?? null;
  return null;
}

export const WHATSAPP_NUMBER = "2348167386753";

/** Every order must carry at least this many tyres. */
export const MIN_ORDER_QTY = 2;

/** How many more tyres are needed before an order can be placed. */
export function minOrderShortfall(totalTyres: number): number {
  return Math.max(0, MIN_ORDER_QTY - totalTyres);
}
export function quoteWhatsAppUrl(p: PricedProduct, origin = "https://cartyres.ng") {
  const msg = `Hello CarTyres.ng, please confirm the current price and availability of the ${p.brand.name} ${p.size.display_name}. ${origin}/products/${p.slug}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
