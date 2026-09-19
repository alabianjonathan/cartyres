import type { ProductRow } from "@/lib/catalogue.types";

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

    if (sort === "price-desc") return b.price_max - a.price_max;
    if (sort === "brand") return a.brand.name.localeCompare(b.brand.name);
    return a.price_min - b.price_min;
  });
}