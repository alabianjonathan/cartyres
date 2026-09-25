import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listSizes } from "@/lib/catalogue.functions";
import { Input } from "@/components/ui/input";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 60;

export const Route = createFileRoute("/tyre-sizes/")({
  loader: () => listSizes(),
  head: () => ({
    meta: [
      { title: "Shop tyres by size | CarTyres.ng" },
      {
        name: "description",
        content:
          "Browse tyre sizes by rim diameter, from 13-inch to 24-inch rims. Check each size for current catalogue availability.",
      },
      { property: "og:title", content: "Shop tyres by size | CarTyres.ng" },
      { property: "og:description", content: "Pick your tyre size and compare real naira prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SizesIndex,
});

function SizesIndex() {
  const sizes = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const normalized = search.toLowerCase().replace(/[^a-z0-9]/g, "");
  const matching = useMemo(() => sizes.filter((size) =>
    size.display_name.toLowerCase().replace(/[^a-z0-9]/g, "").includes(normalized),
  ), [sizes, normalized]);
  const pagination = useListPagination(matching, PAGE_SIZE);
  const byRim = pagination.visible.reduce<Record<number, typeof sizes>>((acc, size) => {
    (acc[size.rim_diameter] ??= []).push(size);
    return acc;
  }, {});

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Sizes
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Shop by tyre size</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Your size is printed on the tyre sidewall, for example 205/55 R16. Sizes listed here do not necessarily have tyres in stock.
      </p>
      <div className="mt-6 max-w-sm">
        <label htmlFor="size-search" className="mb-2 block text-sm font-semibold">Find a tyre size</label>
        <Input
          id="size-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="e.g. 225/70 R17"
          autoComplete="off"
        />
      </div>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {matching.length} {matching.length === 1 ? "size" : "sizes"}{search ? " matching your search" : " listed"}
      </p>

      <div className="mt-8 space-y-8">
        {Object.entries(byRim).map(([rim, group]) => (
          <div key={rim}>
            <h2 className="font-display text-lg font-bold">R{rim} rims</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {group.map((size) => (
                <Link
                  key={size.slug}
                  to="/car-tyres/$size"
                  params={{ size: size.slug }}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
                >
                  {size.display_name}
                </Link>
              ))}
            </div>
          </div>
        ))}
        {matching.length === 0 && (
          <p className="text-sm text-muted-foreground">No matching size found. Check the numbers on your tyre sidewall.</p>
        )}
      </div>
      <ListPagination {...pagination} total={matching.length} pageSize={PAGE_SIZE} label="Tyre sizes" onPageChange={pagination.goToPage} />
    </div>
  );
}
