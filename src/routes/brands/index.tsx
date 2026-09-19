import { createFileRoute, Link } from "@tanstack/react-router";
import { listBrands } from "@/lib/catalogue.functions";
import { TierBadge } from "@/components/tier-badge";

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
    ],
  }),
  component: BrandsIndex,
});

function BrandsIndex() {
  const brands = Route.useLoaderData();

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Brands
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Tyre brands</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <Link
            key={brand.slug}
            to="/brands/$brand"
            params={{ brand: brand.slug }}
            className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-lg font-bold">{brand.name}</span>
              {brand.tier ? <TierBadge tier={brand.tier} /> : null}
            </div>
            {brand.origin ? (
              <div className="mt-1 text-xs text-muted-foreground">Made in {brand.origin}</div>
            ) : null}
            {brand.description ? (
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{brand.description}</p>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
