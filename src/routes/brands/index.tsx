import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { listBrands } from "@/lib/catalogue.functions";
import { TierBadge } from "@/components/tier-badge";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 20;

export const Route = createFileRoute("/brands/")({
  loader: () => listBrands(),
  head: () => ({
    meta: [
      { title: "Tyre brands we stock in Nigeria | CarTyres.ng" },
      {
        name: "description",
        content:
          "Michelin, Bridgestone, Dunlop, Goodyear, Continental, Maxxis and more. See what each brand costs in naira.",
      },
      { property: "og:title", content: "Tyre brands we stock in Nigeria" },
      { property: "og:description", content: "Compare tyre brands and their real naira prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrandsIndex,
});

function BrandsIndex() {
  const brands = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"all" | "stocked">("all");
  const filteredBrands = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return brands.filter((brand) => {
      if (view === "stocked" && brand.product_count === 0) return false;
      return !term || brand.name.toLocaleLowerCase().includes(term);
    });
  }, [brands, query, view]);
  const stockedCount = brands.filter((brand) => brand.product_count > 0).length;
  const pagination = useListPagination(filteredBrands, PAGE_SIZE);

  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Brands
      </nav>
      <div className="mt-5 max-w-3xl">
        <div className="eyebrow text-primary">The brand directory</div>
        <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Shop tyres by brand</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Browse {brands.length} established tyre brands. Product cards and prices appear only where we have verified catalogue listings.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-border py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tyre brands" aria-label="Search tyre brands" className="h-11 pl-9" />
        </div>
        <div className="flex gap-2" aria-label="Filter brands">
          <Button type="button" size="sm" variant={view === "all" ? "default" : "outline"} onClick={() => setView("all")}>All brands ({brands.length})</Button>
          <Button type="button" size="sm" variant={view === "stocked" ? "default" : "outline"} onClick={() => setView("stocked")}>In catalogue ({stockedCount})</Button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {pagination.visible.map((brand) => (
          <Link
            key={brand.slug}
            to="/brands/$brand"
            params={{ brand: brand.slug }}
            className="group flex min-h-44 flex-col rounded-lg border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
          >
            <div className="flex h-16 items-center justify-center border-b border-border pb-4">
              <BrandLogo name={brand.name} slug={brand.slug} className="h-9 w-full max-w-40" />
            </div>
             <div className="mt-4 flex min-w-0 flex-wrap items-start justify-between gap-2">
               <span className="min-w-0 font-display text-sm font-bold group-hover:text-primary">{brand.name} tyres</span>
               {brand.tier ? <TierBadge tier={brand.tier} className="max-w-full whitespace-normal break-words" /> : null}
            </div>
            {brand.origin ? (
              <div className="mt-1 text-xs text-muted-foreground">Origin: {brand.origin}</div>
            ) : null}
            <div className="mt-2 text-xs text-muted-foreground">
              {brand.product_count > 0 ? `${brand.product_count} tyre options` : "Range coming soon"}
            </div>
            <span className="mt-auto pt-4 text-xs font-bold text-primary">{brand.product_count > 0 ? "Shop tyres" : "View brand"} →</span>
          </Link>
        ))}
      </div>
      {filteredBrands.length === 0 ? <div className="mt-7 rounded-lg border border-border bg-muted/40 p-10 text-center text-sm text-muted-foreground">No tyre brands match your search.</div> : null}
      <ListPagination {...pagination} total={filteredBrands.length} pageSize={PAGE_SIZE} label="Tyre brands" onPageChange={pagination.goToPage} />
    </div>
  );
}
