import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Car, Ruler, ShieldCheck, BadgeCheck, Truck, Sparkles } from "lucide-react";
import { getHomeData, getFinderData } from "@/lib/catalogue.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { SizePicker } from "@/components/size-picker";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/lib/store";
import { naira } from "@/lib/format";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/tyre-workshop-hero.jpg";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [home, finder] = await Promise.all([getHomeData(), getFinderData()]);
    return { ...home, ...finder };
  },
  head: () => ({
    meta: [
      { title: "CarTyres.ng | Tell us your car, we'll find the right tyres" },
      {
        name: "description",
        content:
          "Find car tyres in Nigeria by vehicle, tyre size or budget. Compare real naira prices across Michelin, Bridgestone, Dunlop, Maxxis and more.",
      },
      { property: "og:title", content: "CarTyres.ng | Find the right tyres for your car" },
      {
        property: "og:description",
        content: "Search by car or tyre size, compare real naira prices, and buy with confidence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { brands, sizes, newProducts, tokunboProducts, makes } = Route.useLoaderData();
  const navigate = useNavigate();
  const { saveVehicle } = useStore();
  const [mode, setMode] = useState<"car" | "size">("car");
  const [vehicle, setVehicle] = useState({ makeSlug: "", modelSlug: "", year: "" as string | undefined });
  const [size, setSize] = useState({ width: "", aspect: "", rim: "" });

  const findTyres = () => {
    if (mode === "car") {
      if (!vehicle.makeSlug || !vehicle.modelSlug) return;
      const make = makes.find((m) => m.slug === vehicle.makeSlug);
      const model = make?.models.find((m) => m.slug === vehicle.modelSlug);
      if (make && model) {
        saveVehicle({
          makeSlug: make.slug,
          makeName: make.name,
          modelSlug: model.slug,
          modelName: model.name,
          ...(vehicle.year ? { year: vehicle.year } : {}),
        });
      }
      navigate({ to: "/$vehicle", params: { vehicle: `${vehicle.makeSlug}-${vehicle.modelSlug}-tyres` } });
      return;
    }
    const match = sizes.find(
      (row) =>
        String(row.width) === size.width &&
        String(row.aspect_ratio) === size.aspect &&
        String(row.rim_diameter) === size.rim,
    );
    if (match) navigate({ to: "/tyres/$size", params: { size: match.slug } });
  };

  const popularSizes = sizes.slice(0, 12);

  return (
    <>
      <section className="relative min-h-[660px] overflow-hidden bg-ink text-ink-foreground">
        <img src={heroImage} alt="Performance car tyre in a professional workshop" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover object-[68%_center]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-ink)_0%,color-mix(in_oklab,var(--color-ink)_95%,transparent)_42%,color-mix(in_oklab,var(--color-ink)_42%,transparent)_75%,color-mix(in_oklab,var(--color-ink)_20%,transparent)_100%)]" />
        <div className="container-page relative grid min-h-[660px] items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 border border-primary/50 bg-primary/10 px-3 py-1 text-xs font-bold uppercase text-primary">
              <span className="h-1.5 w-1.5 bg-primary" /> Built for Nigerian roads
            </div>
            <h1 className="max-w-3xl font-display text-5xl uppercase leading-[0.96] sm:text-6xl lg:text-7xl">
              Grip every road.<br /><span className="text-primary">Drive with confidence.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-foreground/65">
              Shop brand-new and quality Tokunbo tyres from trusted brands, matched to your car and budget.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-sm px-7 font-bold uppercase">
                <Link to="/tyres">Browse all tyres <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-sm border-ink-foreground/30 bg-transparent px-7 font-bold uppercase text-ink-foreground hover:bg-ink-foreground hover:text-ink">
                <Link to="/fitment">Check fitment</Link>
              </Button>
            </div>
          </div>

          <div className="border border-ink-foreground/15 bg-ink/85 p-5 shadow-2xl backdrop-blur-md lg:col-span-5 sm:p-7">
            <div className="flex items-center gap-3 border-b border-ink-foreground/15 pb-5">
              <span className="h-7 w-1 bg-primary" />
              <h2 className="font-display text-xl uppercase">Find the right tyre</h2>
            </div>
            <div className="mt-5 grid grid-cols-2 border-b border-ink-foreground/15">
              {(
                [
                  ["car", "By vehicle", Car],
                  ["size", "By tyre size", Ruler],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`inline-flex items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-bold uppercase transition-colors ${
                    mode === value
                      ? "border-primary text-primary"
                      : "border-transparent text-ink-foreground/45 hover:text-ink-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6 [&_select]:border-ink-foreground/15 [&_select]:bg-ink [&_select]:text-ink-foreground">
              {mode === "car" ? (
                <VehiclePicker
                  makes={makes}
                  makeSlug={vehicle.makeSlug}
                  modelSlug={vehicle.modelSlug}
                  year={vehicle.year}
                  onChange={(next) => setVehicle({ ...next, year: next.year ?? "" })}
                />
              ) : (
                <SizePicker sizes={sizes} {...size} onChange={setSize} />
              )}
            </div>

            <Button
              type="button"
              onClick={findTyres}
              className="mt-5 h-12 w-full rounded-sm font-bold uppercase"
            >
              Search available tyres <ArrowRight />
            </Button>

            <p className="mt-3 text-xs text-ink-foreground/45">
              Your tyre size is printed on the sidewall, for example 205/55 R16.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="container-page grid grid-cols-2 divide-x divide-border md:grid-cols-4">
          {[
            ["Verified fitment", "Matched to your vehicle", ShieldCheck],
            ["Real stock", "Only listed tyres shown", BadgeCheck],
            ["Nationwide orders", "Request delivery anywhere", Truck],
            ["Smart guidance", "Recommendations from stock", Sparkles],
          ].map(([title, body, Icon]) => (
            <div key={String(title)} className="flex min-h-28 items-center gap-3 px-4 py-5 sm:px-6">
              <Icon className="h-5 w-5 text-primary" />
              <div><div className="font-display text-xs uppercase sm:text-sm">{title}</div><p className="text-xs text-muted-foreground">{body}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="grid overflow-hidden border border-border bg-ink text-ink-foreground md:grid-cols-2">
          <Link to="/tyres" search={{ tiers: "Premium,Mid-range,Budget" }} className="group relative min-h-72 overflow-hidden border-b border-ink-foreground/15 p-7 md:border-b-0 md:border-r">
            <div className="relative z-10 max-w-sm"><div className="text-xs font-bold uppercase text-primary">Factory fresh</div><h2 className="mt-3 font-display text-3xl uppercase sm:text-4xl">Brand-new tyres</h2><p className="mt-3 text-ink-foreground/60">Fresh tread, full service life and options across premium, mid-range and budget tiers.</p><div className="mt-8 inline-flex items-center gap-2 text-sm font-bold uppercase text-primary">Shop brand new <ArrowRight className="h-4 w-4" /></div></div>
            <div className="absolute -bottom-14 -right-10 h-56 w-56 rounded-full border-[44px] border-ink-foreground/10 transition-transform group-hover:-rotate-12" />
          </Link>
          <Link to="/tyres" search={{ tiers: "Tokunbo" }} className="group relative min-h-72 overflow-hidden p-7">
            <div className="relative z-10 max-w-sm"><div className="text-xs font-bold uppercase text-primary">Quality inspected</div><h2 className="mt-3 font-display text-3xl uppercase sm:text-4xl">Tokunbo tyres</h2><p className="mt-3 text-ink-foreground/60">Lower-cost tyre options for drivers who need practical value from available stock.</p><div className="mt-8 inline-flex items-center gap-2 text-sm font-bold uppercase text-primary">Shop Tokunbo <ArrowRight className="h-4 w-4" /></div></div>
            <div className="absolute -bottom-14 -right-10 h-56 w-56 rounded-full border-[44px] border-primary/25 transition-transform group-hover:rotate-12" />
          </Link>
        </div>
      </section>

      <section className="border-y border-border bg-muted/55 py-14 industrial-grid">
        <div className="container-page">
        <div className="flex items-end justify-between gap-4">
          <div><div className="eyebrow text-primary">Quick shop</div><h2 className="mt-2 font-display text-2xl uppercase sm:text-3xl">Popular tyre sizes</h2></div>
          <Link to="/sizes" className="text-sm font-bold uppercase text-primary">
            All sizes
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {popularSizes.map((size) => (
            <Link
              key={size.slug}
              to="/tyres/$size"
              params={{ size: size.slug }}
              className="border border-border bg-card px-4 py-3 text-center font-display text-sm uppercase transition-colors hover:border-primary hover:text-primary"
            >
              {size.display_name}
            </Link>
          ))}
        </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow text-primary">Unused tread. Full value.</div>
            <h2 className="mt-2 font-display text-2xl uppercase sm:text-3xl">Brand-new tyres</h2>
            <p className="text-sm text-muted-foreground">
              Starting from {naira(Math.min(...newProducts.map((p) => p.price_min)))} per tyre.
            </p>
          </div>
          <Link to="/tyres" className="text-sm font-semibold text-primary">
            Shop all
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {newProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="bg-ink py-14 text-ink-foreground sm:py-20">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4"><div><div className="eyebrow text-primary">Inspected value</div><h2 className="mt-2 font-display text-2xl uppercase sm:text-3xl">Tokunbo tyres</h2></div><Link to="/tyres" search={{ tiers: "Tokunbo" }} className="text-sm font-bold uppercase text-primary">View all</Link></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tokunboProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="flex items-end justify-between"><div><div className="eyebrow text-primary">Trusted names</div><h2 className="mt-2 font-display text-2xl uppercase sm:text-3xl">Brands we stock</h2></div><Link to="/brands" className="text-sm font-bold uppercase text-primary">All brands</Link></div>
        <div className="mt-6 grid grid-cols-2 border-l border-t border-border sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => (
            <Link
              key={brand.slug}
              to="/brands/$brand"
              params={{ brand: brand.slug }}
              className="border-b border-r border-border bg-card p-5 text-center font-display text-xs uppercase transition-colors hover:bg-ink hover:text-ink-foreground"
            >
              {brand.name}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
