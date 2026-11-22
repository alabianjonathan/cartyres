import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lowestPrice } from "@/lib/product-ranking";
import { getCarTyreVehiclePage } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { naira } from "@/lib/format";
import { ArrowRight, BadgeCheck, Calendar, Car, Headphones, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/car-tyres-hero.jpg";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 24;
const ORIGIN = "https://cartyres.ng";

/**
 * SEO landing pages for /car-tyres/{make}/{model} and
 * /car-tyres/{make}/{model}/{year}. Sizes come only from recorded fitment —
 * unknown vehicles 404 rather than render a guess.
 */
export const Route = createFileRoute("/tyres/$make/$model/{-$year}")({
  loader: async ({ params }) => {
    const year = params.year ? Number.parseInt(params.year, 10) : undefined;
    if (params.year && (!/^\d{4}$/.test(params.year) || Number.isNaN(year))) throw notFound();
    const data = await getCarTyreVehiclePage({
      data: { makeSlug: params.make, modelSlug: params.model, ...(year ? { year } : {}) },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return { meta: [{ title: "Car tyres | CarTyres.ng" }, { name: "robots", content: "noindex" }] };
    }
    const { make, model, year, products } = loaderData;
    const name = year ? `${year} ${make.name} ${model.name}` : `${make.name} ${model.name}`;
    const from = lowestPrice(products ?? []);
    const description = `Tyres for the ${name} in Nigeria${from ? ` from ${naira(from)} per tyre` : ""}. See the sizes recorded for this model and compare brands.`;
    const canonical = `${ORIGIN}/tyres/${params.make}/${params.model}${params.year ? `/${params.year}` : ""}`;
    return {
      meta: [
        { title: `${name} Tyres in Nigeria | Sizes, Prices & Brands` },
        { name: "description", content: description },
        { property: "og:url", content: canonical },
        { property: "og:title", content: `${name} tyres in Nigeria` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
              { "@type": "ListItem", position: 2, name: "Tyres", item: `${ORIGIN}/tyres` },
              { "@type": "ListItem", position: 3, name: make.name, item: `${ORIGIN}/car-tyres/${make.slug}` },
              { "@type": "ListItem", position: 4, name: year ? `${model.name} ${year}` : model.name, item: canonical },
            ],
          }),
        },
      ],
    };
  },
  component: CarTyreVehiclePage,
});

function CarTyreVehiclePage() {
  const { make, model, year, years, hasYearData, yearMatched, sizes, products } = Route.useLoaderData();
  const standard = sizes.find((size) => size.isStandard);
  const hasVerifiedFitment = sizes.length > 0;
  const pagination = useListPagination(products, PAGE_SIZE);
  const name = year ? `${year} ${make.name} ${model.name}` : `${make.name} ${model.name}`;

  return (
    <div>
      <section className="overflow-hidden border-b border-border bg-card">
        <div className="container-page pt-6">
          <nav className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
            <Link to="/tyres" className="hover:text-foreground">Tyres</Link> /{" "}
            <Link to="/car-tyres/$size" params={{ size: make.slug }} className="hover:text-foreground">{make.name}</Link> /{" "}
            {year ? (
              <Link to="/tyres/$make/$model/{-$year}" params={{ make: make.slug, model: model.slug, year: undefined }} className="hover:text-foreground">{model.name}</Link>
            ) : null}
            {year ? ` / ${year}` : model.name}
          </nav>
        </div>
        <div className="container-page grid min-h-[390px] items-center gap-6 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-10">
          <div className="relative z-10">
            <div className="eyebrow text-primary">Tyres by car</div>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">{name} Tyres in Nigeria</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              {year && hasYearData && yearMatched
                ? `For the ${year} ${make.name} ${model.name}, we have ${sizes.length} tyre size${sizes.length === 1 ? "" : "s"} recorded for that production year.`
                : year && hasYearData && !yearMatched
                  ? `We have no tyre size recorded for the ${year} ${make.name} ${model.name}. Sizes may be listed for other years of this model.`
                  : standard
                    ? `The standard size we have recorded for the ${make.name} ${model.name} is ${standard.display_name}.`
                    : hasVerifiedFitment
                      ? `We have ${sizes.length} tyre size${sizes.length === 1 ? "" : "s"} recorded for the ${make.name} ${model.name}.`
                      : `This model is in our car directory, but we do not have a verified tyre size for it yet.`}{" "}
              Always confirm against your own sidewall or door frame sticker, since trims differ.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              {[{ Icon: Car, label: hasVerifiedFitment ? "Verified fitment" : "Model directory" }, { Icon: ShieldCheck, label: "Trusted brands" }, { Icon: Truck, label: "Delivery request" }, { Icon: Headphones, label: "Expert support" }].map(({ Icon, label }) => <div key={label} className="flex items-center gap-2 font-semibold"><Icon className="h-5 w-5 shrink-0 text-primary" />{label}</div>)}
            </div>
          </div>
          <div className="relative min-h-64 self-stretch lg:min-h-[340px]"><img src={heroImage} alt="Modern car beside a set of tyres" width={1536} height={1024} className="absolute inset-0 h-full w-full object-contain" /></div>
        </div>
      </section>

      {years.length > 0 ? (
        <section className="border-b border-border bg-muted/35 py-6">
          <div className="container-page">
            <div className="flex items-center gap-2 text-sm font-bold"><Calendar className="h-4 w-4 text-primary" /> Select your {model.name} year</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/tyres/$make/$model/{-$year}"
                params={{ make: make.slug, model: model.slug, year: undefined }}
                className={`rounded-md border px-3 py-1.5 text-xs font-bold transition hover:border-primary ${!year ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
              >
                All years
              </Link>
              {years.map((y) => (
                <Link
                  key={y}
                  to="/tyres/$make/$model/{-$year}"
                  params={{ make: make.slug, model: model.slug, year: String(y) }}
                  className={`rounded-md border px-3 py-1.5 text-xs font-bold transition hover:border-primary ${year === y ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
                >
                  {y}
                </Link>
              ))}
            </div>
            {!hasYearData ? <p className="mt-3 text-xs text-muted-foreground">Year range is from the model's production years. Sizes shown are recorded for the model overall, not per year.</p> : null}
          </div>
        </section>
      ) : null}

      <section className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_1.05fr] lg:py-14">
        <div>
          <div className="eyebrow text-primary">Fitment overview</div>
          <h2 className="mt-2 font-display text-2xl">About {name} tyre sizes</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{hasVerifiedFitment ? `Our catalogue currently records ${sizes.length} tyre size${sizes.length === 1 ? "" : "s"} for this ${year ? "model year" : "model"}.` : "We have not attached a tyre size here because we only publish fitment details from verified records."} Different trims and production years may use different wheels, so check the markings on your fitted tyre before buying.</p>
          <div className="mt-6 flex items-center gap-3 text-sm font-semibold"><BadgeCheck className="h-5 w-5 text-primary" />{hasVerifiedFitment ? "Matched only from recorded catalogue fitment" : "No size has been guessed or inferred"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6">
          <h3 className="font-display text-lg">Recorded tyre sizes{year ? ` — ${year}` : ""}</h3>
          {hasVerifiedFitment ? <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {sizes.map((size) => <Link key={size.slug} to="/car-tyres/$size" params={{ size: size.slug }} className={`flex min-h-12 items-center justify-center rounded-md border px-3 text-center text-sm font-bold transition hover:border-primary ${size.isStandard ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>{size.display_name}</Link>)}
          </div> : <div className="mt-4 rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">Find the code on your tyre sidewall, such as 205/55 R16, then browse our catalogue by that exact size.</div>}
          <p className="mt-4 text-xs text-muted-foreground">{hasVerifiedFitment ? "Highlighted size is recorded as standard. Confirm your exact trim before ordering." : "Never order using the model name alone. Confirm the exact size on the vehicle."}</p>
        </div>
      </section>

      <section className="border-y border-border bg-muted/35 py-10 sm:py-14">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><div className="eyebrow text-primary">{hasVerifiedFitment ? "Available catalogue" : "Shop safely by size"}</div><h2 className="mt-2 font-display text-2xl">{hasVerifiedFitment ? `${name} tyre prices by size` : "Use the size on your tyre"}</h2><p className="mt-1 text-sm text-muted-foreground">{hasVerifiedFitment ? `Compare ${products.length} listed tyre option${products.length === 1 ? "" : "s"} across the recorded sizes, with prices per tyre in naira.` : "Once you have the exact sidewall size, compare only matching catalogue tyres."}</p></div><Button asChild variant="outline"><Link to={hasVerifiedFitment ? "/fitment" : "/tyres"}>{hasVerifiedFitment ? "Check another tyre" : "Shop by tyre size"} <ArrowRight /></Link></Button></div>

          {products.length ? (
            <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {pagination.visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-lg border border-border bg-card p-6 text-sm">
              {hasVerifiedFitment ? "We don't have tyres in stock for the recorded sizes right now." : "Verified fitment for this model is still being added. Use the exact size on your vehicle to shop without guessing."}
            </p>
          )}
          <ListPagination {...pagination} total={products.length} pageSize={PAGE_SIZE} label={`${name} tyres`} onPageChange={pagination.goToPage} />
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="rounded-lg bg-ink p-6 text-ink-foreground sm:flex sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-display text-lg font-bold">Not sure which tyre is right for your {model.name}?</h2>
             <p className="mt-2 max-w-2xl text-sm text-ink-foreground/85">Tell our tyre assistant your budget and driving needs. Recommendations stay within our listed catalogue.</p>
          </div>
          <Button asChild className="mt-5 shrink-0 sm:mt-0"><Link to="/assistant">Find my tyres <ArrowRight /></Link></Button>
        </div>
      </section>
    </div>
  );
}
