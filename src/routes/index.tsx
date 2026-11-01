import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight, BadgeCheck, Car, ChevronRight, CircleDollarSign, Gauge, Headphones,
  MapPin, Mountain, ShieldCheck, Sparkles, Truck, Volume2, Waypoints,
} from "lucide-react";
import { getHomeData, getFinderData, getMakeModels } from "@/lib/catalogue.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { SizePicker } from "@/components/size-picker";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import type { ProductRow } from "@/lib/catalogue.types";
import { BrandLogo } from "@/components/brand-logo";
import heroImage from "@/assets/car-tyres-hero.jpg";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [home, finder] = await Promise.all([getHomeData(), getFinderData()]);
    return { ...home, ...finder };
  },
  head: () => ({
    meta: [
      { title: "Car Tyre Prices in Nigeria | New & Tokunbo | CarTyres.ng" },
      { name: "description", content: "Find brand-new and Tokunbo car tyres in Nigeria by vehicle, tyre size or budget. Compare real naira prices from tyres currently listed." },
      { property: "og:title", content: "Car Tyre Prices in Nigeria | New & Tokunbo | CarTyres.ng" },
      { property: "og:description", content: "Compare brand-new and Tokunbo car tyre prices in Nigeria. Find replacement tyres by vehicle, exact tyre size or budget." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://cartyres.ng/" }],
  }),
  component: Home,
});

type NeedLink = { label: string; Icon: typeof Car; to: string; params?: { type: string } };

const NEEDS: NeedLink[] = [
  { label: "Find tyres for my car", Icon: Car, to: "/find/vehicle" as const },
  { label: "Shop by tyre size", Icon: Waypoints, to: "/tyre-sizes" as const },
  { label: "Shop by budget", Icon: CircleDollarSign, to: "/find/budget" as const },
  { label: "Highway driving", Icon: Mountain, to: "/assistant" as const },
  { label: "Wet-road driving", Icon: Sparkles, to: "/assistant" as const },
  { label: "Premium tyres", Icon: BadgeCheck, to: "/tyres" as const },
  { label: "City driving", Icon: Car, to: "/assistant" as const },
  { label: "Long-distance driving", Icon: MapPin, to: "/assistant" as const },
  { label: "4x4 & SUV tyres", Icon: Truck, to: "/vehicle-types/$type" as const, params: { type: "suv" } },
  { label: "Performance tyres", Icon: Gauge, to: "/assistant" as const },
  { label: "Comfort & quiet ride", Icon: Volume2, to: "/assistant" as const },
  { label: "Replace all four tyres", Icon: Waypoints, to: "/find/budget" as const },
];

const VEHICLE_TYPE_LINKS = [
  { label: "SUV tyres", type: "suv" },
  { label: "Sedan tyres", type: "sedan" },
  { label: "Pickup & truck tyres", type: "truck" },
  { label: "Hatchback tyres", type: "hatchback" },
  { label: "Van & minivan tyres", type: "van" },
  { label: "Coupe & sports tyres", type: "coupe" },
];

function Home() {
  const data = Route.useLoaderData();
  const brands = data.brands ?? [];
  const sizes = data.sizes ?? [];
  const newProducts = data.newProducts ?? [];
  const tokunboProducts = data.tokunboProducts ?? [];
  const makes = data.makes ?? [];
  const popularVehicles = data.popularVehicles ?? [];
  const navigate = useNavigate();
  const { saveVehicle } = useStore();
  const [mode, setMode] = useState<"car" | "size">("car");
  const [vehicle, setVehicle] = useState({ makeSlug: "", modelSlug: "", year: "" as string | undefined });
  const [size, setSize] = useState({ width: "", aspect: "", rim: "" });
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [findingCar, setFindingCar] = useState(false);
  const [carError, setCarError] = useState("");

  const findTyres = async () => {
    if (mode === "car") {
      if (findingCar) return;
      if (!vehicle.makeSlug || !vehicle.modelSlug) { setCarError("Select a car make and model first."); return; }
      const make = makes.find((item) => item.slug === vehicle.makeSlug);
      if (!make) return;
      setCarError("");
      setFindingCar(true);
      try {
        const { models } = await getMakeModels({ data: { makeSlug: make.slug } });
        const model = models.find((item) => item.slug === vehicle.modelSlug);
        if (!model) { setCarError("Select a model from this make first."); return; }
        saveVehicle({ makeSlug: make.slug, makeName: make.name, modelSlug: model.slug, modelName: model.name, ...(vehicle.year ? { year: vehicle.year } : {}) });
        await navigate({ to: "/tyres/$make/$model/{-$year}", params: { make: make.slug, model: model.slug, year: vehicle.year || undefined } });
      } catch {
        setCarError("We couldn’t load this car right now. Please try again.");
      } finally {
        setFindingCar(false);
      }
      return;
    }
    const match = sizes.find((row) => String(row.width) === size.width && String(row.aspect_ratio) === size.aspect && String(row.rim_diameter) === size.rim);
    if (match) navigate({ to: "/car-tyres/$size", params: { size: match.slug } });
  };

  return (
    <>
      <section className="relative overflow-hidden bg-card soft-panel">
        <div className="container-page grid min-h-[600px] items-center gap-6 py-12 lg:grid-cols-2 lg:py-16">
          <div className="relative z-10 max-w-xl">
            <div className="eyebrow text-primary">Nigeria's smart tyre shop</div>
            <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl lg:text-[3.4rem]">
              Tell us your car.<br /><span className="text-primary">We'll find the right tyres.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
              Compare brand-new and Tokunbo car tyre prices in Nigeria. Find replacement tyres by your vehicle, exact tyre size or budget.
            </p>

            <div className="mt-7 rounded-xl border border-border bg-card/95 p-3 shadow-lg sm:p-5">
              <div className="mb-4 flex gap-6 border-b border-border">
                <Button type="button" variant="ghost" onClick={() => setMode("car")} className={`rounded-none border-b-2 px-1 ${mode === "car" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>By vehicle</Button>
                <Button type="button" variant="ghost" onClick={() => setMode("size")} className={`rounded-none border-b-2 px-1 ${mode === "size" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>By tyre size</Button>
              </div>
              {mode === "car" ? (
                <VehiclePicker makes={makes} makeSlug={vehicle.makeSlug} modelSlug={vehicle.modelSlug} year={vehicle.year} onChange={(next) => { setVehicle({ ...next, year: next.year ?? "" }); setCarError(""); }} />
              ) : <SizePicker sizes={sizes} {...size} onChange={setSize} />}
              <Button type="button" onClick={findTyres} disabled={findingCar} className="mt-3 h-12 w-full sm:w-auto">{findingCar ? "Finding tyres…" : "Find my tyres"} <ArrowRight /></Button>
              {carError && mode === "car" ? <p role="alert" className="mt-2 text-sm text-destructive">{carError}</p> : null}
            </div>

            <form className="mt-4 flex gap-2 rounded-xl border border-border bg-card p-2 shadow-sm" onSubmit={(event) => { event.preventDefault(); if (assistantPrompt.trim()) navigate({ to: "/assistant", search: { q: assistantPrompt.trim() } }); }}>
              <Sparkles className="ml-2 mt-3 h-5 w-5 shrink-0 text-primary" />
              <input value={assistantPrompt} onChange={(event) => setAssistantPrompt(event.target.value)} className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none" placeholder="Ask our tyre assistant about your car and budget" aria-label="Ask our tyre assistant" />
              <Button type="submit" className="h-11 shrink-0">Ask <ArrowRight /></Button>
            </form>
          </div>

          <div className="relative min-h-80 self-stretch lg:min-h-[520px]">
            <img src={heroImage} alt="Modern car with a set of new tyres" width={1536} height={1024} className="absolute inset-0 h-full w-full object-contain object-center" />
            <div className="absolute right-2 top-4 hidden rotate-[-7deg] font-display text-sm leading-tight lg:block">Better tyres.<br />Smoother rides.</div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-background py-12 sm:py-16">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4"><div><h2 className="font-display text-2xl sm:text-3xl">Shop by your needs</h2><p className="mt-1 text-sm text-muted-foreground">Find the right tyres for your driving style and budget.</p></div><Link to="/tyres" className="hidden text-sm font-bold text-primary sm:flex">View all options <ArrowRight className="ml-1 h-4 w-4" /></Link></div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {NEEDS.map(({ label, Icon, to, params }) => <Link key={label} to={to} {...(params ? { params } : {})} className="flex min-h-28 flex-col items-center justify-center rounded-lg border border-border bg-card p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"><Icon className="h-6 w-6 text-primary" /><span className="mt-3 text-xs font-bold leading-normal">{label}</span></Link>)}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card py-12 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="eyebrow text-primary">Shop by car</div>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl">Popular cars, correctly matched tyres</h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Choose your car to see only the tyre sizes recorded for that model.</p>
            </div>
            <Link to="/vehicles" className="inline-flex items-center text-sm font-bold text-primary">Browse all cars <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
            {popularVehicles.map((car) => {
              const topSizes = car.sizes.slice(0, 3);
              return (
                <Link
                  key={car.key}
                  to="/tyres/$make/$model/{-$year}"
                  params={{ make: car.makeSlug, model: car.modelSlug, year: undefined }}
                  className="group relative min-h-40 overflow-hidden rounded-lg border border-border bg-background p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary"><Car className="h-6 w-6" /></div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <div className="mt-5 font-display text-base">{car.makeName} {car.modelName}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {topSizes.map((size) => (
                      <span key={size.slug} className="rounded border border-border bg-accent px-1.5 py-0.5 text-xs font-bold text-foreground">{size.displayName}</span>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">{car.sizes.length} recorded {car.sizes.length === 1 ? "size" : "sizes"}</div>
                </Link>
              );
            })}
          </div>

          <div className="mt-6">
            <div className="text-sm font-bold">Or shop by vehicle type</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {VEHICLE_TYPE_LINKS.map((item) => (
                <Link
                  key={item.type}
                  to="/vehicle-types/$type"
                  params={{ type: item.type }}
                  className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold transition hover:border-primary/50 hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-lg bg-ink p-5 text-ink-foreground sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div><div className="font-display text-lg">Can’t see your car?</div><p className="mt-1 text-sm text-ink-foreground/85">Select its make and model to check our recorded fitment data.</p></div>
            <Button asChild className="shrink-0"><Link to="/find/vehicle">Find tyres for my car <ArrowRight /></Link></Button>
          </div>
        </div>
      </section>

      <ProductSection title="Popular brand-new tyres" subtitle="Fresh tread, trusted brands and real listed prices." products={newProducts} />

      <section className="border-y border-border bg-muted/40">
        <div className="container-page grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {[
            { Icon: ShieldCheck, title: "Verified listings", body: "Only tyres from our catalogue" },
            { Icon: Truck, title: "Nationwide orders", body: "Request delivery across Nigeria" },
            { Icon: Headphones, title: "Expert support", body: "Guidance when you need it" },
            { Icon: BadgeCheck, title: "Fitment guidance", body: "Match tyres to your vehicle" },
          ].map(({ Icon, title, body }) => <div key={title} className="flex items-center gap-3 px-5 py-7"><Icon className="h-6 w-6 shrink-0 text-foreground" /><div><div className="text-sm font-bold">{title}</div><div className="text-xs text-muted-foreground">{body}</div></div></div>)}
        </div>
      </section>

      <ProductSection title="Quality Tokunbo tyres" subtitle="Inspected lower-cost options from available stock." products={tokunboProducts} />

      <section className="container-page py-12 sm:py-16">
        <div className="flex items-end justify-between"><div><h2 className="font-display text-2xl">Top brands</h2><p className="mt-1 text-sm text-muted-foreground">Shop trusted tyre names in our catalogue.</p></div><Link to="/brands" className="text-sm font-bold text-primary">View all brands <ArrowRight className="inline h-4 w-4" /></Link></div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{brands.slice(0, 12).map((brand) => <Link key={brand.slug} to="/brands/$brand" params={{ brand: brand.slug }} aria-label={`Shop ${brand.name} tyres`} className="group flex min-h-20 items-center justify-center rounded-lg border border-border bg-card px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"><BrandLogo name={brand.name} slug={brand.slug} className="h-8 w-full max-w-32 transition group-hover:scale-105" /></Link>)}</div>
        <div className="relative mt-10 overflow-hidden rounded-xl bg-ink px-6 py-8 text-ink-foreground sm:px-10"><div className="relative z-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div><div className="font-display text-xl">Not sure what you need?</div><p className="mt-1 text-sm text-ink-foreground/85">Let CarTyres.ng find the right option from our listed stock.</p></div><Button asChild><Link to="/assistant">Use tyre assistant <ArrowRight /></Link></Button></div><div className="absolute -right-8 -top-16 h-52 w-52 rounded-full border-[42px] border-ink-foreground/10" /></div>
      </section>
    </>
  );
}

function ProductSection({ title, subtitle, products }: { title: string; subtitle: string; products: ProductRow[] }) {
  return (
    <section className="container-page py-12 sm:py-16">
      <div className="flex items-end justify-between gap-4"><div><h2 className="font-display text-2xl sm:text-3xl">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{subtitle}</p></div><Link to="/tyres" className="text-sm font-bold text-primary">View all tyres <ArrowRight className="inline h-4 w-4" /></Link></div>
      {products.length ? <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5"><>{products.map((product) => <ProductCard key={product.id} product={product} />)}</></div> : <div className="mt-6 rounded-lg border border-border bg-muted/40 p-8 text-center text-sm text-muted-foreground">No tyres are currently listed in this section.</div>}
    </section>
  );
}