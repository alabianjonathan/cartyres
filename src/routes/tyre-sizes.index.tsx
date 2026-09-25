import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { getSizeDirectory } from "@/lib/catalogue.functions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ListPagination, useListPagination } from "@/components/list-pagination";
import tyreImage from "@/assets/universal-tyre.png";

const PAGE_SIZE = 48;
const url = "https://cartyres.ng/tyre-sizes";
const title = "Tyre Sizes in Nigeria | Find Tyres by Size | CarTyres.ng";
const description = "Browse car tyre sizes by rim diameter or search the size on your tyre sidewall. See which sizes have tyre listings and compare available tyres in Nigeria.";

export const Route = createFileRoute("/tyre-sizes/")({
  loader: () => getSizeDirectory(),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "CollectionPage", name: "Tyre Sizes in Nigeria", description, url },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://cartyres.ng/" },
            { "@type": "ListItem", position: 2, name: "Tyre Sizes", item: url },
          ] },
        ],
      }),
    }],
  }),
  component: SizesIndex,
});

function SizesIndex() {
  const sizes = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const [rim, setRim] = useState<number | null>(null);
  const [stockOnly, setStockOnly] = useState(false);
  const rims = useMemo(() => [...new Set(sizes.map((size) => size.rim_diameter))].sort((a, b) => a - b), [sizes]);
  const normalized = search.toLowerCase().replace(/[^a-z0-9]/g, "");
  const matching = useMemo(() => sizes.filter((size) =>
    (rim === null || size.rim_diameter === rim) &&
    (!stockOnly || size.inStockCount > 0) &&
    size.display_name.toLowerCase().replace(/[^a-z0-9]/g, "").includes(normalized),
  ), [sizes, normalized, rim, stockOnly]);
  const pagination = useListPagination(matching, PAGE_SIZE);
  const byRim = pagination.visible.reduce<Record<number, typeof sizes>>((acc, size) => {
    (acc[size.rim_diameter] ??= []).push(size);
    return acc;
  }, {});

  return (
    <div>
      <section className="bg-ink text-ink-foreground">
        <div className="container-page relative min-h-[290px] overflow-hidden py-8 sm:py-11">
          <nav aria-label="Breadcrumb" className="relative z-10 flex items-center gap-2 text-xs text-ink-foreground/65">
            <Link to="/" className="hover:text-ink-foreground">Home</Link><ChevronRight size={13} /> <span className="text-ink-foreground">Tyre sizes</span>
          </nav>
          <div className="relative z-10 mt-9 max-w-2xl pb-7 sm:mt-11">
            <div className="mb-3 text-xs font-bold uppercase text-primary">Shop by size</div>
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">Find tyres by size</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-ink-foreground/75 sm:text-base">
              Know the numbers on your sidewall? Find the exact size here and see the tyres currently listed for it.
            </p>
          </div>
          <img src={tyreImage} alt="Car tyre showing its tread and sidewall" className="pointer-events-none absolute -bottom-24 -right-24 hidden h-[340px] w-[340px] object-contain opacity-75 lg:block" />
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="container-page py-7 sm:py-9">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-xl font-bold">Search your tyre size</h2>
              <p className="mt-1 text-sm text-muted-foreground">For example, 205/55 R16 means 205mm wide, 55 profile, 16-inch rim.</p>
            </div>
            <Link to="/find/vehicle" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Not sure of your size? Search by car <ArrowRight size={16} /></Link>
          </div>
          <div className="relative mt-5 max-w-xl">
            <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="size-search" aria-label="Search tyre sizes" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a size, e.g. 205/55 R16" autoComplete="off" className="h-12 pl-11 text-base" />
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} aria-hidden="true" /> Rim diameter</div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by rim diameter">
            <Button type="button" variant={rim === null ? "default" : "outline"} size="sm" aria-pressed={rim === null} onClick={() => setRim(null)}>All rims</Button>
            {rims.map((value) => <Button key={value} type="button" variant={rim === value ? "default" : "outline"} size="sm" aria-pressed={rim === value} onClick={() => setRim(value)}>R{value}</Button>)}
          </div>
          <label className="mt-5 inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={stockOnly} onChange={(event) => setStockOnly(event.target.checked)} className="h-4 w-4 accent-primary" />
            Show only sizes with tyre listings
          </label>
        </div>
      </section>

      <section className="container-page py-9 sm:py-12" aria-label="Tyre size directory">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-4">
          <div>
            <div className="text-xs font-bold uppercase text-primary">Size directory</div>
            <h2 className="mt-1 font-display text-2xl font-bold">{rim ? `R${rim} tyre sizes` : "Browse all tyre sizes"}</h2>
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">{matching.length} {matching.length === 1 ? "size" : "sizes"} found</p>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Sizes in the directory are not a guarantee of stock. Listings are marked below where available; check your vehicle's tyre or door label before buying.</p>
        <div className="mt-8 space-y-10">
          {Object.entries(byRim).map(([diameter, group]) => (
            <div key={diameter}>
              <div className="mb-4 flex items-baseline gap-3 border-b border-border pb-3">
                <h3 className="font-display text-lg font-bold">R{diameter}</h3>
                <span className="text-xs text-muted-foreground">{group.length} {group.length === 1 ? "size" : "sizes"} on this page</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.map((size) => (
                  <Link key={size.slug} to="/car-tyres/$size" params={{ size: size.slug }} className="group flex min-h-20 items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary hover:bg-muted/50">
                    <span className="min-w-0">
                      <span className="block font-display text-base font-bold text-foreground">{size.display_name}</span>
                      <span className={`mt-1 block text-xs ${size.inStockCount ? "text-success" : "text-muted-foreground"}`}>
                        {size.inStockCount ? `${size.inStockCount} tyre ${size.inStockCount === 1 ? "listing" : "listings"}` : "No CarTyres stock"}
                      </span>
                      {size.externalOfferCount > 0 && <span className="mt-0.5 block text-xs text-muted-foreground">{size.externalOfferCount} external retailer {size.externalOfferCount === 1 ? "offer" : "offers"}</span>}
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {matching.length === 0 && <div className="border-y border-border py-12 text-center"><h3 className="font-display text-lg font-bold">No matching sizes</h3><p className="mt-2 text-sm text-muted-foreground">Try another size or rim diameter. Check the numbers on your tyre sidewall if you're unsure.</p><Button type="button" variant="outline" className="mt-5" onClick={() => { setSearch(""); setRim(null); setStockOnly(false); }}>Clear filters</Button></div>}
        </div>
        <ListPagination {...pagination} total={matching.length} pageSize={PAGE_SIZE} label="Tyre sizes" onPageChange={pagination.goToPage} />
      </section>
      <section className="border-t border-border bg-muted/50">
        <div className="container-page grid gap-8 py-11 md:grid-cols-2">
          <div><h2 className="font-display text-xl font-bold">How to read your tyre size</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">On a tyre marked <strong className="text-foreground">205/55 R16</strong>, 205 is its width in millimetres, 55 is the sidewall height as a percentage of its width, and R16 means it fits a 16-inch rim. The full marking may also include load and speed ratings.</p></div>
          <div><h2 className="font-display text-xl font-bold">Choose the exact fit</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Always confirm the recommended size on your vehicle's door label or owner's manual. Some cars use different front and rear sizes, or vary by trim and year. Browse <Link to="/vehicles" className="font-semibold text-primary hover:underline">tyres by car</Link> if you need a starting point, then verify the size before ordering.</p></div>
        </div>
      </section>
    </div>
  );
}
