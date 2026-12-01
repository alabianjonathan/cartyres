import type { ProductRow } from "@/lib/catalogue.types";
import { publicPrice } from "@/lib/pricing";

/** Lowest public price, or Infinity when the tyre is quote-only. */
export function sortPrice(product: ProductRow) {
  const p = publicPrice(product);
  return p.mode === "fixed" ? p.price : p.mode === "variants" ? p.from : Number.POSITIVE_INFINITY;
}

export function isTokunbo(product: Pick<ProductRow, "tier">) {
  return product.tier.toLowerCase() === "tokunbo";
}

export function conditionLabel(product: Pick<ProductRow, "tier">) {
  return isTokunbo(product) ? "Tokunbo" : "Brand new";
}

export function rankProducts(
  products: ProductRow[],
  sort: "price-asc" | "price-desc" | "brand" = "price-asc",
) {
  return [...products].sort((a, b) => {
    const conditionOrder = Number(isTokunbo(a)) - Number(isTokunbo(b));
    if (conditionOrder !== 0) return conditionOrder;

    if (sort === "price-desc") return (Number.isFinite(sortPrice(b)) ? sortPrice(b) : -1) - (Number.isFinite(sortPrice(a)) ? sortPrice(a) : -1);
    if (sort === "brand") return a.brand.name.localeCompare(b.brand.name);
    const pa = sortPrice(a), pb = sortPrice(b);
    if (pa === pb) return a.brand.name.localeCompare(b.brand.name);
    return pa - pb;
  });
}
/** Pick a varied homepage selection, preferring the requested brand order. */
export function mixProductsByBrand<T extends { id: string; brand: { slug: string } }>(
  products: T[],
  preferredBrandSlugs: string[],
  limit = 5,
): T[] {
  const selected: T[] = [];
  const usedProducts = new Set<string>();
  const usedBrands = new Set<string>();

  const add = (product: T) => {
    if (selected.length >= limit || usedProducts.has(product.id) || usedBrands.has(product.brand.slug)) return;
    selected.push(product);
    usedProducts.add(product.id);
    usedBrands.add(product.brand.slug);
  };

  for (const slug of preferredBrandSlugs) {
    const product = products.find((item) => item.brand.slug === slug);
    if (product) add(product);
  }
  for (const product of products) add(product);

  return selected;
}

/** Lowest confirmed public price across listings, or null when all are quote-only. */
export function lowestPrice(products: ProductRow[]): number | null {
  const prices = products.map(sortPrice).filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : null;
}
