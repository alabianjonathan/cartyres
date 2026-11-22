import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lowestPrice } from "@/lib/product-ranking";
import { getSizePage, getVehicleMakePage } from "@/lib/catalogue.functions";
import { VehicleMakePage } from "@/components/vehicle-make-page";
import { ProductCard } from "@/components/product-card";
import { naira } from "@/lib/format";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 24;

export const Route = createFileRoute("/car-tyres/$size")({
  loader: async ({ params }) => {
    if (!/^\d/.test(params.size)) {
      const makePage = await getVehicleMakePage({ data: { makeSlug: params.size } });
      if (!makePage) throw notFound();
      return { kind: "make" as const, ...makePage };
    }
    const data = await getSizePage({ data: { slug: params.size } });
    if (!data) throw notFound();
    return { kind: "size" as const, ...data };
  },
  head: ({ loaderData, params }) => {
    if (loaderData?.kind === "make") {
      const name = loaderData.make.name;
      const description = `Browse ${name} models in Nigeria, check recorded tyre sizes and compare tyres listed for your car.`;
      return {
        links: [{ rel: "canonical", href: `https://cartyres.ng/car-tyres/${encodeURIComponent(params.size)}` }],
        meta: [
          { title: `${name} Tyres in Nigeria | Models, Sizes & Prices | CarTyres.ng` },
          { name: "description", content: description },
          { property: "og:title", content: `${name} Tyres in Nigeria | CarTyres.ng` },
          { property: "og:description", content: description },
          { property: "og:url", content: `https://cartyres.ng/car-tyres/${encodeURIComponent(params.size)}` },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
        ],
        scripts: [{ type: "application/ld+json", children: JSON.stringify({
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://cartyres.ng/" },
            { "@type": "ListItem", position: 2, name: "Tyres", item: "https://cartyres.ng/tyres" },
            { "@type": "ListItem", position: 3, name, item: `https://cartyres.ng/car-tyres/${encodeURIComponent(params.size)}` },
          ],
        }) }],
      };
    }
    const size = loaderData?.size.display_name ?? "Tyre size";
    const from = lowestPrice(loaderData?.products ?? []);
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
  const data = Route.useLoaderData();
  if (data.kind === "make") return <VehicleMakePage make={data.make} models={data.models} />;
  const { size, products, offers, vehicles, relatedSizes, relatedProducts } = data;
  const pagination = useListPagination(products, PAGE_SIZE);

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
        <Link to="/tyre-sizes" className="hover:text-foreground">Sizes</Link> / {size.display_name}
      </nav>

      <h1 className="mt-2 font-display text-3xl font-extrabold">
        {size.display_name} tyres in Nigeria
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
         {products.length ? `${products.length} tyre listings in this size` : "No tyres currently listed in this size"}
         {lowestPrice(products) ? `, confirmed prices from ${naira(lowestPrice(products)!)} per tyre` : ""}. Width {size.width}mm,
        profile {size.aspect_ratio}, rim {size.rim_diameter} inches.
      </p>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">Compare {size.display_name} tyre prices by brand and condition where listings are available. Match the full sidewall size, load rating and speed rating to your vehicle before ordering.</p>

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

      {relatedSizes.length > 0 && (
        <section className="mt-10" aria-label="Related sizes">
          <h2 className="font-display text-xl font-bold">Related sizes with tyres listed</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Only fit a different size if your vehicle manual, door-jamb placard or a tyre technician confirms it is approved for your car.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {relatedSizes.map((s) => (
              <Link key={s.slug} to="/car-tyres/$size" params={{ size: s.slug }} className="rounded-md border border-border bg-card px-3 py-2 text-sm font-semibold hover:border-primary">
                {s.display_name} <span className="text-xs font-normal text-muted-foreground">· {s.listings} {s.listings === 1 ? "listing" : "listings"}</span>
              </Link>
            ))}
          </div>
          {relatedProducts.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </section>
      )}


      {offers.length > 0 && (
        <section className="mt-12 border-t border-border pt-9" aria-label="Other retailers">
          <h2 className="font-display text-xl font-bold">Also found at other retailers</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">These are independent retailer listings, not CarTyres.ng stock. Prices and availability were correct when checked and may have changed.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article key={offer.id} className="flex min-w-0 flex-col rounded-md border border-border bg-card p-4">
                <span className="text-xs font-semibold text-muted-foreground">{offer.seller_name} · External listing</span>
                <h3 className="mt-2 font-display text-base font-bold">{offer.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{offer.brand_name} · {size.display_name}</p>
                {offer.price_ngn != null && <p className="mt-3 text-lg font-bold">{naira(offer.price_ngn)} <span className="text-xs font-normal text-muted-foreground">shown when checked</span></p>}
                <p className="mt-1 text-xs text-muted-foreground">{offer.availability === "available" ? "Seller listed as available" : offer.availability === "out_of_stock" ? "Seller listed as out of stock" : "Availability unconfirmed"} · Checked {new Date(offer.checked_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</p>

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
                to="/tyres/$make/$model/{-$year}"
                params={{ make: vehicle.makeSlug, model: vehicle.modelSlug, year: undefined }}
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
