import { createFileRoute, Link } from "@tanstack/react-router";
import { listBrands } from "@/lib/catalogue.functions";
import { TierBadge } from "@/components/tier-badge";
import { BrandLogo } from "@/components/brand-logo";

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

  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Brands
      </nav>
      <div className="mt-5 max-w-2xl">
        <div className="eyebrow text-primary">Shop trusted names</div>
        <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Tyre brands</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Compare every brand in our current catalogue, see available sizes and shop real listed prices.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {brands.map((brand) => (
          <Link
            key={brand.slug}
            to="/brands/$brand"
            params={{ brand: brand.slug }}
            className="group flex min-h-56 flex-col rounded-lg border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md sm:p-5"
          >
            <div className="flex h-16 items-center justify-center border-b border-border pb-4">
              <BrandLogo name={brand.name} slug={brand.slug} className="h-9 w-full max-w-40" />
            </div>
            <div className="mt-4 flex items-start justify-between gap-2">
              <span className="font-display text-sm font-bold group-hover:text-primary">{brand.name} tyres</span>
              {brand.tier ? <TierBadge tier={brand.tier} /> : null}
            </div>
            {brand.origin ? (
              <div className="mt-1 text-xs text-muted-foreground">Origin: {brand.origin}</div>
            ) : null}
            {brand.description ? (
              <p className="mt-3 line-clamp-3 text-xs leading-5 text-muted-foreground">{brand.description}</p>
            ) : null}
            <span className="mt-auto pt-4 text-xs font-bold text-primary">View brand range →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
