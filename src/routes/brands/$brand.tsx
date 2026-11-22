import { lowestPrice as lowestConfirmed, sortPrice } from "@/lib/product-ranking";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  BadgeCheck,
  Car,
  Check,
  CircleDollarSign,
  Globe2,
  History,
  Info,
  Ruler,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getBrandPage } from "@/lib/catalogue.functions";
import { getBrandProfile, brandProfiles } from "@/data/brand-profiles";
import { ProductCard } from "@/components/product-card";
import { TierBadge } from "@/components/tier-badge";
import { BrandLogo } from "@/components/brand-logo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { naira } from "@/lib/format";
import { productImage } from "@/lib/product-image";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 24;

export const Route = createFileRoute("/brands/$brand")({
  loader: async ({ params }) => {
    const data = await getBrandPage({ data: { slug: params.brand } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, params }) => {
    const name = loaderData?.brand.name ?? "Tyre brand";
    const description = `Compare ${name} tyre prices in Nigeria by size. Check listed naira prices and available tyres, learn about the brand, and confirm fitment before ordering.`;
    const canonical = `https://cartyres.ng/brands/${encodeURIComponent(params.brand)}`;
    return { meta: [
      { title: `${name} Tyre Prices in Nigeria | Sizes & Listings | CarTyres.ng` },
      { name: "description", content: description },
      { property: "og:title", content: `${name} Tyre Prices in Nigeria | CarTyres.ng` },
      { property: "og:description", content: description },
      { property: "og:url", content: canonical },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ], links: [{ rel: "canonical", href: canonical }] };
  },
  component: BrandPage,
});

function BrandPage() {
  const { brand, products } = Route.useLoaderData();
  const pagination = useListPagination(products, PAGE_SIZE);
  const profile = getBrandProfile(brand.slug, brand.name);
  const sizes = [...new Set(products.map((product) => product.size.display_name))];
  const lowestPrice = lowestConfirmed(products);
  const confirmedPrices = products.map(sortPrice).filter(Number.isFinite);
  const highestPrice = confirmedPrices.length ? Math.max(...confirmedPrices) : null;
  const categories = [...new Set(products.map((product) => product.tier))];
  const relatedBrands = Object.entries(brandProfiles)
    .filter(([slug, item]) => slug !== brand.slug && item.specialties.some((specialty) => profile.specialties.includes(specialty)))
    .slice(0, 4);
  const heroImage = productImage(products[0]?.image_url);

  return (
    <>
      <section className="border-b border-border bg-[linear-gradient(115deg,#fff_0%,#fff_58%,hsl(var(--muted))_58%,hsl(var(--muted))_100%)]">
        <div className="container-page py-6 sm:py-10">
          <nav className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link> / <Link to="/brands" className="hover:text-foreground">Brands</Link> / {brand.name}
          </nav>
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr]">
            <div className="max-w-2xl">
              <div className="flex h-20 w-56 items-center justify-start rounded-lg border border-border bg-white p-5 shadow-sm">
                <BrandLogo name={brand.name} slug={brand.slug} className="h-11 w-full" />
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl font-extrabold sm:text-5xl">{brand.name} tyres in Nigeria</h1>
                {brand.tier ? <TierBadge tier={brand.tier} /> : null}
              </div>
              <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">{profile.story}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#available-tyres" className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground">{products.length ? `Shop ${products.length} verified listings` : "See available alternatives"}</a>
                <Link to="/fitment" className="inline-flex h-11 items-center rounded-md border border-border bg-white px-5 text-sm font-bold">Check fitment</Link>
              </div>
            </div>
            <div className="relative hidden min-h-80 items-center justify-center overflow-hidden lg:flex">
              <div className="absolute right-10 h-64 w-64 rounded-full bg-primary/10" />
              <img src={heroImage} alt={`${brand.name} tyre range`} width={1024} height={1024} className="relative h-80 w-80 object-contain drop-shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="container-page grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
          <QuickFact Icon={Globe2} label="Brand origin" value={profile.country} />
          <QuickFact Icon={Sparkles} label="Known for" value={profile.specialties[0] ?? "Tyre manufacturing"} />
          <QuickFact Icon={BadgeCheck} label="Live catalogue" value={products.length ? `${products.length} verified listings` : "Awaiting stock"} />
          <QuickFact Icon={Ruler} label="Available sizes" value={sizes.length ? `${sizes.length} listed sizes` : "Not listed yet"} />
        </div>
      </section>

      <main>
        <section className="container-page py-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_21rem]">
            <div>
              <div className="eyebrow text-primary">About {brand.name}</div>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl">The brand story</h2>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">{profile.story}</p>
              {brand.description && brand.description !== profile.story ? <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">{brand.description}</p> : null}
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {profile.specialties.length ? profile.specialties.map((specialty, index) => <BrandStrength key={specialty} index={index} text={specialty} />) : <div className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">More specialty information will be added when verified.</div>}
              </div>
            </div>
            <aside className="rounded-xl bg-ink p-6 text-ink-foreground">
              <ShieldCheck className="h-7 w-7 text-primary" />
              <h2 className="mt-4 font-display text-lg">Choose the right fit</h2>
              <p className="mt-2 text-sm leading-7 text-ink-foreground/85">A familiar brand name does not guarantee fitment. Match the full size on your sidewall or check our recorded vehicle data.</p>
              <Link to="/fitment" className="mt-5 inline-flex text-sm font-bold text-primary">Check tyre fitment →</Link>
            </aside>
          </div>
        </section>

        {profile.popularModels.length ? (
          <section className="border-y border-border bg-muted/40">
            <div className="container-page py-12">
              <div className="eyebrow text-primary">Brand range guide</div>
              <h2 className="mt-2 font-display text-2xl">Popular {brand.name} model families</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">These are well-known model families from the brand. They are informational and do not indicate current CarTyres.ng stock.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {profile.popularModels.map((model) => <div key={model} className="rounded-lg border border-border bg-card p-5"><div className="flex items-center gap-2"><Info className="h-4 w-4 text-primary" /><span className="font-display text-sm font-bold">{model}</span></div><div className="mt-2 text-xs text-muted-foreground">Brand model family · availability not implied</div></div>)}
              </div>
            </div>
          </section>
        ) : null}

        <section id="available-tyres" className="container-page scroll-mt-24 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><div className="eyebrow text-primary">Verified current catalogue</div><h2 className="mt-2 font-display text-2xl sm:text-3xl">{brand.name} tyre prices by size</h2></div>
            <span className="text-sm text-muted-foreground">{products.length} options</span>
          </div>
          {sizes.length ? <div className="mt-5 flex flex-wrap gap-2">{sizes.map((size) => <span key={size} className="rounded-md bg-secondary px-3 py-2 text-xs font-bold">{size}</span>)}</div> : null}
          {products.length ? (
            <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{pagination.visible.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : (
            <div className="mt-7 rounded-xl border border-border bg-muted/40 p-8 text-center"><div className="font-display text-lg">No verified {brand.name} tyres yet</div><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">We only publish products, sizes and prices confirmed in our catalogue. No model family above is being presented as available stock.</p><Link to="/tyres" className="mt-4 inline-flex text-sm font-bold text-primary">Shop available tyres →</Link></div>
          )}
          <ListPagination {...pagination} total={products.length} pageSize={PAGE_SIZE} label={`${brand.name} tyres`} onPageChange={pagination.goToPage} />
          {products.length && lowestPrice !== null && highestPrice !== null ? <div className="mt-7 grid gap-3 sm:grid-cols-3"><BrandStat Icon={CircleDollarSign} label="Confirmed price range" value={lowestPrice === highestPrice ? naira(lowestPrice) : `${naira(lowestPrice)} – ${naira(highestPrice)}`} /><BrandStat Icon={Ruler} label="Listed size range" value={`${sizes.length} ${sizes.length === 1 ? "size" : "sizes"}`} /><BrandStat Icon={BadgeCheck} label="Catalogue categories" value={categories.join(", ")} /></div> : null}
        </section>

        <section className="border-y border-border bg-card">
          <div className="container-page grid gap-10 py-12 lg:grid-cols-2">
            <div>
              <div className="eyebrow text-primary">Before you order</div><h2 className="mt-2 font-display text-2xl">Vehicle fitment guidance</h2>
              <div className="mt-5 space-y-3">{["Read the complete size from your current tyre sidewall.", "Confirm the same size on your door-frame label or vehicle handbook.", "Use our checker only where recorded fitment data is available."].map((text) => <div key={text} className="flex gap-3 text-sm text-muted-foreground"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10"><Check className="h-3 w-3 text-primary" /></span>{text}</div>)}</div>
              <Link to="/find/vehicle" className="mt-6 inline-flex text-sm font-bold text-primary">Find tyres by vehicle →</Link>
            </div>
            <div><div className="eyebrow text-primary">Useful answers</div><h2 className="mt-2 font-display text-2xl">{brand.name} tyre FAQs</h2><Accordion type="single" collapsible className="mt-3"><AccordionItem value="origin"><AccordionTrigger>Where does {brand.name} come from?</AccordionTrigger><AccordionContent className="leading-6 text-muted-foreground">{profile.country}. {profile.story}</AccordionContent></AccordionItem><AccordionItem value="models"><AccordionTrigger>Are all the named models available here?</AccordionTrigger><AccordionContent className="leading-6 text-muted-foreground">No. Model families are brand information only. Current products are limited to the verified catalogue cards with prices shown above.</AccordionContent></AccordionItem><AccordionItem value="fit"><AccordionTrigger>Will a {brand.name} tyre fit my car?</AccordionTrigger><AccordionContent className="leading-6 text-muted-foreground">Fit depends on the exact tyre size and your vehicle version, not the brand alone. Confirm the full sidewall size before ordering.</AccordionContent></AccordionItem></Accordion></div>
          </div>
        </section>

        {relatedBrands.length ? <section className="container-page py-12"><div className="eyebrow text-primary">Keep comparing</div><h2 className="mt-2 font-display text-2xl">Related tyre brands</h2><div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{relatedBrands.map(([slug]) => <Link key={slug} to="/brands/$brand" params={{ brand: slug }} className="flex h-24 items-center rounded-lg border border-border bg-card p-5 transition hover:border-primary/50"><BrandLogo name={brandName(slug)} slug={slug} className="h-9 w-full" /></Link>)}</div></section> : null}
      </main>
    </>
  );
}

function QuickFact({ Icon, label, value }: { Icon: typeof Globe2; label: string; value: string }) {
  return <div className="flex min-h-28 gap-3 bg-card p-4 sm:p-6"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><div className="text-xs font-bold uppercase text-muted-foreground">{label}</div><div className="mt-1 text-sm font-bold leading-6">{value}</div></div></div>;
}

function BrandStrength({ index, text }: { index: number; text: string }) {
  const icons = [ShieldCheck, Car, History];
  const Icon = icons[index % icons.length] ?? ShieldCheck;
  return <div className="rounded-lg border border-border bg-card p-5"><Icon className="h-6 w-6 text-primary" /><div className="mt-4 font-display text-sm font-bold">{text}</div><p className="mt-2 text-xs leading-5 text-muted-foreground">A recognised area of focus within the wider {text.toLowerCase()} category.</p></div>;
}

function BrandStat({ Icon, label, value }: { Icon: typeof Ruler; label: string; value: string }) {
  return <div className="rounded-lg border border-border bg-card p-4"><Icon className="h-5 w-5 text-primary" /><div className="mt-3 text-xs text-muted-foreground">{label}</div><div className="mt-1 text-sm font-bold leading-6">{value}</div></div>;
}

function brandName(slug: string) {
  return slug.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ").replace("Bfgoodrich", "BFGoodrich").replace("Gt Radial", "GT Radial").replace("Zc Rubber", "ZC Rubber");
}