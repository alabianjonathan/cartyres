import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getBrandPage } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { TierBadge } from "@/components/tier-badge";
import { naira } from "@/lib/format";
import { BrandLogo } from "@/components/brand-logo";
import { BadgeCheck, CircleDollarSign, Ruler, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/brands/$brand")({
  loader: async ({ params }) => {
    const data = await getBrandPage({ data: { slug: params.brand } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const name = loaderData?.brand.name ?? "Tyre brand";
    const from = loaderData?.products?.[0]?.price_min;
    const description = `${name} tyres in Nigeria${
      from ? ` from ${naira(from)} per tyre` : ""
    }. See verified ${name} listings, available sizes and fitment guidance.`;
    return {
      meta: [
        { title: `${name} Tyres Price in Nigeria | CarTyres.ng` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} tyres in Nigeria` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: BrandPage,
});

function BrandPage() {
  const { brand, products } = Route.useLoaderData();
  const sizes = [...new Set(products.map((product) => product.size.display_name))];
  const lowestPrice = products.length ? Math.min(...products.map((product) => product.price_min)) : null;
  const highestPrice = products.length ? Math.max(...products.map((product) => product.price_max)) : null;
  const categories = [...new Set(products.map((product) => product.tier))];

  return (
    <>
      <section className="border-b border-border bg-card">
        <div className="container-page py-8 sm:py-12">
          <nav className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
            <Link to="/brands" className="hover:text-foreground">Brands</Link> / {brand.name}
          </nav>

          <div className="mt-6 grid items-center gap-8 md:grid-cols-[15rem_1fr]">
            <div className="flex h-36 items-center justify-center rounded-lg border border-border bg-background p-7 shadow-sm">
              <BrandLogo name={brand.name} slug={brand.slug} className="h-16 w-full" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{brand.name} tyres</h1>
                {brand.tier ? <TierBadge tier={brand.tier} /> : null}
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                {brand.description ?? (products.length ? `Explore the ${brand.name} tyres currently listed in our catalogue.` : `${brand.name} is part of our tyre brand directory. Verified products will appear here when available.`)}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {brand.origin ? <span><strong className="text-foreground">Origin:</strong> {brand.origin}</span> : null}
                <span><strong className="text-foreground">Available:</strong> {products.length ? `${products.length} listings` : "No current listings"}</span>
                <span><strong className="text-foreground">Sizes:</strong> {sizes.length}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_19rem]">
          <div>
            <div className="eyebrow text-primary">About the brand</div>
            <h2 className="mt-2 font-display text-2xl">{products.length || brand.description ? `Why choose ${brand.name}?` : `About ${brand.name}`}</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
              {brand.description ?? `${brand.name} is included in our tyre brand directory.`} {products.length ? "Every option shown below comes directly from our verified catalogue, so you can compare sizes and current price ranges without guesswork." : "We do not have a verified product listing for this brand yet. We will show sizes and prices here when confirmed stock is added."}
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <BrandStat Icon={Ruler} label="Size range" value={`${sizes.length} ${sizes.length === 1 ? "size" : "sizes"}`} />
               <BrandStat Icon={CircleDollarSign} label="Listed prices" value={lowestPrice !== null && highestPrice !== null ? `${naira(lowestPrice)} – ${naira(highestPrice)}` : "Not listed yet"} />
               <BrandStat Icon={BadgeCheck} label="Available category" value={categories.join(", ") || brand.tier || "Awaiting stock"} />
            </div>
          </div>

          <aside className="rounded-lg bg-ink p-6 text-ink-foreground">
            <ShieldCheck className="h-7 w-7 text-primary" />
            <h2 className="mt-4 font-display text-lg">Buy with the right fit</h2>
            <p className="mt-2 text-sm leading-6 text-ink-foreground/65">Tyre fit can vary by vehicle version. Check your sidewall size or use our recorded vehicle fitment before ordering.</p>
            <Link to="/fitment" className="mt-5 inline-flex text-sm font-bold text-primary">Check tyre fitment →</Link>
          </aside>
        </div>

        {sizes.length ? (
          <div className="mt-10 border-y border-border py-6">
            <div className="text-xs font-bold uppercase text-muted-foreground">Available {brand.name} sizes</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((size) => <span key={size} className="rounded-md bg-secondary px-3 py-2 text-xs font-bold">{size}</span>)}
            </div>
          </div>
        ) : null}

        <div className="mt-10 flex items-end justify-between gap-4">
          <div><div className="eyebrow text-primary">Current catalogue</div><h2 className="mt-2 font-display text-2xl">Shop {brand.name} tyres</h2></div>
          <span className="text-sm text-muted-foreground">{products.length} options</span>
        </div>
        {products.length ? <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"><>{products.map((product) => <ProductCard key={product.id} product={product} />)}</></div> : <div className="mt-6 rounded-lg border border-border bg-muted/40 p-8 text-center"><div className="font-display text-lg">No verified {brand.name} tyres yet</div><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">We only publish products, sizes and prices confirmed in our catalogue. Browse all available tyres while this brand range is being prepared.</p><Link to="/tyres" className="mt-4 inline-flex text-sm font-bold text-primary">Shop available tyres →</Link></div>}
      </section>
    </>
  );
}

function BrandStat({ Icon, label, value }: { Icon: typeof Ruler; label: string; value: string }) {
  return <div className="rounded-lg border border-border bg-card p-4"><Icon className="h-5 w-5 text-primary" /><div className="mt-3 text-xs text-muted-foreground">{label}</div><div className="mt-1 text-sm font-bold leading-5">{value}</div></div>;
}
