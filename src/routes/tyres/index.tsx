import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { listProducts, listBrands, listSizes } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { naira } from "@/lib/format";
import { rankProducts, sortPrice } from "@/lib/product-ranking";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const TIERS = ["Premium", "Mid-range", "Budget", "Tokunbo"];
const PAGE_SIZE = 24;

export const Route = createFileRoute("/tyres/")({
  loader: async () => {
    const [products, brands, sizes] = await Promise.all([listProducts({ data: {} }), listBrands(), listSizes()]);
    return { products, brands, sizes };
  },
  head: () => ({
    meta: [
      { title: "Car Tyre Prices in Nigeria | Compare Brands & Sizes | CarTyres.ng" },
      {
        name: "description",
        content:
          "Compare brand-new and Tokunbo car tyre prices in Nigeria. Browse listed tyres by exact size, brand and budget, with naira prices per tyre.",
      },
      { property: "og:title", content: "Car Tyre Prices in Nigeria | Compare Brands & Sizes | CarTyres.ng" },
      {
        property: "og:description",
        content: "Compare brand-new and Tokunbo car tyre prices in Nigeria by exact size, brand and budget. See listed naira prices per tyre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://cartyres.ng/tyres" }],
  }),
  component: TyresIndex,
});

function TyresIndex() {
  const { products, brands, sizes } = Route.useLoaderData();
  const [brandFilter, setBrandFilter] = useState<string[]>([]);
  const [tierFilter, setTierFilter] = useState<string[]>([]);
  const [sizeFilter, setSizeFilter] = useState("");
  const [maxPrice, setMaxPrice] = useState(0);
  const [sort, setSort] = useState("price-asc");

  const ceiling = useMemo(
    () => Math.max(0, ...products.map(sortPrice).filter(Number.isFinite)),
    [products],
  );

  const filtered = useMemo(() => {
    const rows = products.filter((product) => {
      if (brandFilter.length && !brandFilter.includes(product.brand.slug)) return false;
      if (tierFilter.length && !tierFilter.includes(product.tier)) return false;
      if (sizeFilter && product.size.slug !== sizeFilter) return false;
      if (maxPrice && sortPrice(product) > maxPrice) return false;
      return true;
    });
    return rankProducts(rows, sort as "price-asc" | "price-desc" | "brand");
  }, [products, brandFilter, tierFilter, sizeFilter, maxPrice, sort]);
  const pagination = useListPagination(filtered, PAGE_SIZE);

  const toggle = (list: string[], value: string, setter: (next: string[]) => void) =>
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Tyres
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Car tyre prices in Nigeria</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {products.length} listings across {brands.length} brands and {sizes.length} sizes.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">Compare brand-new and Tokunbo tyres by their full sidewall size. Prices are shown per tyre in naira; confirm your vehicle’s size before ordering.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-6">
          <div>
            <div className="eyebrow">Size</div>
            <select
              value={sizeFilter}
              onChange={(event) => setSizeFilter(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="">Any size</option>
              {sizes.map((size) => (
                <option key={size.slug} value={size.slug}>
                  {size.display_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="eyebrow">Max price per tyre</div>
            <input
              type="range"
              min={0}
              max={ceiling}
              step={5000}
              value={maxPrice || ceiling}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              className="mt-3 w-full accent-primary"
            />
            <div className="text-sm font-semibold">
              {maxPrice ? `Up to ${naira(maxPrice)} (confirmed prices only)` : "Any price"}
            </div>
          </div>

          <div>
            <div className="eyebrow">Tier</div>
            <div className="mt-2 space-y-2">
              {TIERS.map((tier) => (
                <label key={tier} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={tierFilter.includes(tier)}
                    onChange={() => toggle(tierFilter, tier, setTierFilter)}
                    className="h-4 w-4 accent-primary"
                  />
                  {tier}
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="eyebrow">Brand</div>
            <div className="mt-2 space-y-2">
              {brands.map((brand) => (
                <label key={brand.slug} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={brandFilter.includes(brand.slug)}
                    onChange={() => toggle(brandFilter, brand.slug, setBrandFilter)}
                    className="h-4 w-4 accent-primary"
                  />
                  {brand.name}
                </label>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm text-muted-foreground">{filtered.length} tyres · Brand-new shown first</div>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="brand">Brand A-Z</option>
            </select>
          </div>

          {filtered.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pagination.visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-xl border border-border bg-muted/40 p-6 text-sm">
              No tyres in stock match those filters. Try widening your price or removing a brand.
            </p>
          )}
          <ListPagination {...pagination} total={filtered.length} pageSize={PAGE_SIZE} label="Tyre catalogue" onPageChange={pagination.goToPage} />
        </div>
      </div>
    </div>
  );
}
