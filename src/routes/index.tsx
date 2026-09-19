import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Car, Ruler, Wallet, ShieldCheck } from "lucide-react";
import { getHomeData, getFinderData } from "@/lib/catalogue.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { SizePicker } from "@/components/size-picker";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/lib/store";
import { naira } from "@/lib/format";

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
    ],
  }),
  component: Home,
});

function Home() {
  const { brands, sizes, cheapest, makes } = Route.useLoaderData();
  const navigate = useNavigate();
  const { saveVehicle } = useStore();
  const [mode, setMode] = useState<"car" | "size">("car");
  const [vehicle, setVehicle] = useState({ makeSlug: "", modelSlug: "", year: "" as string | undefined });
  const [size, setSize] = useState({ width: "", aspect: "", rim: "" });
  const [prompt, setPrompt] = useState("");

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

  const askAssistant = () => {
    if (!prompt.trim()) return;
    navigate({ to: "/assistant", search: { q: prompt.trim() } });
  };

  const popularSizes = sizes.slice(0, 12);

  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-accent/40 to-background">
        <div className="container-page py-14 sm:py-20">
          <div className="max-w-2xl">
            <div className="eyebrow">Tyre shopping, Nigeria</div>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              Tell us your car. We'll find the right tyres.
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Get smarter tyre recommendations based on your vehicle, tyre size, budget and driving
              needs.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="flex gap-2">
              {(
                [
                  ["car", "Search by car", Car],
                  ["size", "Search by tyre size", Ruler],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    mode === value
                      ? "bg-ink text-ink-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-4">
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

            <button
              type="button"
              onClick={findTyres}
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 sm:w-auto"
            >
              Find My Tyres <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-3 text-xs text-muted-foreground">
              Not sure of your size? It's printed on your tyre sidewall, like 205/55 R16.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-4 sm:p-5">
            <label htmlFor="assistant-prompt" className="text-sm font-semibold">
              Or just describe your situation
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="assistant-prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && askAssistant()}
                placeholder={"I drive a 2020 Toyota Camry and have \u20a6250,000. What tyres should I buy?"}
                className="h-12 flex-1 rounded-lg border border-border bg-background px-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={askAssistant}
                className="h-12 rounded-lg border border-ink bg-ink px-5 text-sm font-bold text-ink-foreground"
              >
                Ask
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Our assistant only recommends tyres we actually have in stock.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <h2 className="font-display text-2xl font-bold">What brings you here today?</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/find/vehicle" as const,
              title: "My tyres need replacing",
              body: "Match your current size and find a like-for-like or better option.",
              Icon: Car,
            },
            {
              to: "/find/budget" as const,
              title: "I have a set budget",
              body: "Tell us what you can spend and see what a full set really costs.",
              Icon: Wallet,
            },
            {
              to: "/fitment" as const,
              title: "Will this tyre fit?",
              body: "Check a tyre against your car before you pay for it.",
              Icon: ShieldCheck,
            },
            {
              to: "/sizes" as const,
              title: "I know my size",
              body: "Go straight to every tyre we stock in that size.",
              Icon: Ruler,
            },
          ].map(({ to, title, body, Icon }) => (
            <Link
              key={to}
              to={to}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary"
            >
              <Icon className="h-5 w-5 text-primary" />
              <div className="mt-3 font-display text-base font-bold">{title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Popular sizes</h2>
          <Link to="/sizes" className="text-sm font-semibold text-primary">
            All sizes
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {popularSizes.map((size) => (
            <Link
              key={size.slug}
              to="/tyres/$size"
              params={{ size: size.slug }}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
            >
              {size.display_name}
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold">Lowest prices in stock</h2>
            <p className="text-sm text-muted-foreground">
              Starting from {naira(Math.min(...cheapest.map((p) => p.price_min)))} per tyre.
            </p>
          </div>
          <Link to="/tyres" className="text-sm font-semibold text-primary">
            Shop all
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cheapest.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page pb-16">
        <h2 className="font-display text-2xl font-bold">Brands we stock</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => (
            <Link
              key={brand.slug}
              to="/brands/$brand"
              params={{ brand: brand.slug }}
              className="rounded-xl border border-border bg-card p-4 text-center text-sm font-semibold hover:border-primary"
            >
              {brand.name}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
