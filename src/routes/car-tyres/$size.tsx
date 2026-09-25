import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { getSizePage } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { naira } from "@/lib/format";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 24;

export const Route = createFileRoute("/car-tyres/$size")({
  loader: async ({ params }) => {
    const data = await getSizePage({ data: { slug: params.size } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, params }) => {
    const size = loaderData?.size.display_name ?? "Tyre size";
    const from = loaderData?.products?.[0]?.price_min;
    const description = from
      ? `Shop ${size} tyres in Nigeria from ${naira(from)} per tyre. Compare available brands, prices and recorded fitting vehicles.`
      : `Explore ${size} tyres in Nigeria, check current stock and see recorded fitting vehicles. Confirm your tyre size before ordering.`;
    return {
      links: [{ rel: "canonical", href: `https://cartyres.ng/car-tyres/${encodeURIComponent(params.size)}` }],
      meta: [
        { title: `${size} Tyres in Nigeria | Prices & Brands | CarTyres.ng` },
        { name: "description", content: description },
        { property: "og:title", content: `${size} tyres in Nigeria` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: SizePage,
});

function SizePage() {
  const { size, products, offers, vehicles } = Route.useLoaderData();
  const cheapest = products[0];
  const pagination = useListPagination(products, PAGE_SIZE);

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
        <Link to="/tyre-sizes" className="hover:text-foreground">Sizes</Link> / {size.display_name}
      </nav>

      <h1 className="mt-2 font-display text-3xl font-extrabold">
        {size.display_name} tyres
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
         {products.length ? `${products.length} tyre listings in this size` : "No tyres currently listed in this size"}
         {cheapest ? `, from ${naira(cheapest.price_min)} per tyre` : ""}. Width {size.width}mm,
        profile {size.aspect_ratio}, rim {size.rim_diameter} inches.
      </p>

      {products.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pagination.visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-xl border border-border bg-muted/40 p-6 text-sm">
          We don't currently list this size for purchase on CarTyres.ng.
        </p>
      )}
      <ListPagination {...pagination} total={products.length} pageSize={PAGE_SIZE} label={`${size.display_name} tyres`} onPageChange={pagination.goToPage} />

      {products.length === 0 && offers.length === 0 && (
        <div className="mt-5 text-sm text-muted-foreground">
          No exact-size retailer offer has been verified yet. <a href={`https://www.google.com/search?q=${encodeURIComponent(`${size.display_name} tyre buy Nigeria`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">Search the web for {size.display_name}<ExternalLink size={14} aria-hidden="true" /></a>
        </div>
      )}

      {offers.length > 0 && (
        <section className="mt-12 border-t border-border pt-9" aria-label="Other retailers">
          <h2 className="font-display text-xl font-bold">Also found at other retailers</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">These are independent retailer listings, not CarTyres.ng stock. Check the seller’s page for the latest price and availability before buying.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article key={offer.id} className="flex min-w-0 flex-col rounded-md border border-border bg-card p-4">
                <span className="text-xs font-semibold text-muted-foreground">{offer.seller_name} · External listing</span>
                <h3 className="mt-2 font-display text-base font-bold">{offer.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{offer.brand_name} · {size.display_name}</p>
                {offer.price_ngn != null && <p className="mt-3 text-lg font-bold">{naira(offer.price_ngn)} <span className="text-xs font-normal text-muted-foreground">shown when checked</span></p>}
                <p className="mt-1 text-xs text-muted-foreground">{offer.availability === "available" ? "Seller listed as available" : offer.availability === "out_of_stock" ? "Seller listed as out of stock" : "Availability unconfirmed"} · Checked {new Date(offer.checked_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</p>
                <a href={offer.source_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">View at {offer.seller_name}<ExternalLink size={15} aria-hidden="true" /></a>
              </article>
            ))}
          </div>
        </section>
      )}

      {vehicles.length ? (
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold">Cars that use {size.display_name}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {vehicles.map((vehicle) => (
              <Link
                key={`${vehicle.makeSlug}-${vehicle.modelSlug}`}
                to="/$vehicle"
                params={{ vehicle: `${vehicle.makeSlug}-${vehicle.modelSlug}-tyres` }}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
              >
                {vehicle.makeName} {vehicle.modelName}
                {vehicle.isStandard ? " (standard)" : ""}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12 rounded-xl border border-border bg-muted/30 p-6">
        <h2 className="font-display text-lg font-bold">Reading the size {size.display_name}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {size.width} is the tread width in millimetres. {size.aspect_ratio} is the sidewall height
          as a percentage of that width. R{size.rim_diameter} means it fits a {size.rim_diameter}
          -inch rim. Your car's correct size is printed on the tyre sidewall and usually on a sticker
          inside the driver's door frame.
        </p>
      </section>
    </div>
  );
}
