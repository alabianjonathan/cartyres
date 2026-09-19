import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Car, Search } from "lucide-react";
import { listVehiclePages } from "@/lib/catalogue.functions";

export const Route = createFileRoute("/vehicles/")({
  loader: () => listVehiclePages(),
  head: () => ({
    meta: [
      { title: "Tyres by car model in Nigeria | CarTyres.ng" },
      {
        name: "description",
        content:
           "Browse tyres by car make and model in Nigeria, including popular Japanese, Korean, European, American and Chinese cars.",
      },
      { property: "og:title", content: "Tyres by car model in Nigeria" },
      { property: "og:description", content: "Pick your car and see the tyre sizes that fit it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VehiclesIndex,
});

function VehiclesIndex() {
  const vehicles = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [directoryView, setDirectoryView] = useState<"all" | "verified" | "chinese">("all");
  const chineseMakes = new Set([
    "baic", "baojun", "bestune", "brilliance", "byd", "changan", "chery", "dongfeng", "exeed", "faw",
    "foton", "gac", "geely", "great-wall", "haval", "hongqi", "jac", "jaecoo", "jetour", "leapmotor",
    "maxus", "mg", "nio", "omoda", "seres", "wuling", "xpeng", "zeekr", "zotye",
  ]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      const matchesSearch = !needle || `${vehicle.makeName} ${vehicle.modelName}`.toLowerCase().includes(needle);
      const matchesView = directoryView === "all"
        || (directoryView === "verified" && vehicle.sizes.length > 0)
        || (directoryView === "chinese" && chineseMakes.has(vehicle.makeSlug));
      return matchesSearch && matchesView;
    });
  }, [directoryView, query, vehicles]);
  const byMake = filtered.reduce<Record<string, typeof vehicles>>((acc, vehicle) => {
    (acc[vehicle.makeName] ??= []).push(vehicle);
    return acc;
  }, {});

  return (
    <div>
      <section className="border-b border-border bg-card py-10 sm:py-14">
      <div className="container-page">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Cars
      </nav>
       <div className="eyebrow mt-6 text-primary">Vehicle fitment directory</div>
       <h1 className="mt-2 max-w-2xl font-display text-3xl font-extrabold sm:text-4xl">Shop tyres by car</h1>
       <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Browse {vehicles.length.toLocaleString()} models across global car brands, including a wide range of Chinese cars. Verified tyre sizes are clearly marked.
      </p>
       <label className="relative mt-6 block max-w-xl">
         <span className="sr-only">Search car makes and models</span>
         <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
         <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Toyota Camry, Lexus RX350…" className="h-12 w-full rounded-lg border border-input bg-background pl-12 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
       </label>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter car directory">
          {([
            ["all", "All cars"],
            ["verified", "Verified sizes"],
            ["chinese", "Chinese cars"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDirectoryView(value)}
              className={`rounded-md border px-4 py-2 text-xs font-bold transition ${directoryView === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/50"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      </section>

       <div className="container-page space-y-10 py-10 sm:py-14">
        {Object.entries(byMake).map(([make, models]) => (
          <div key={make}>
             <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-primary"><Car className="h-5 w-5" /></div><h2 className="font-display text-lg font-bold">{make}</h2></div>
             <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {models.map((model) => (
                <Link
                  key={`${model.makeSlug}-${model.modelSlug}`}
                  to="/$vehicle"
                  params={{ vehicle: `${model.makeSlug}-${model.modelSlug}-tyres` }}
                   className="group flex min-h-24 items-center justify-between rounded-lg border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:shadow-md"
                >
                    <span>
                      <span className="block font-display text-sm">{model.makeName} {model.modelName}</span>
                      {model.sizes.length ? (
                        <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-success"><BadgeCheck className="h-3.5 w-3.5" />{model.sizes.length} verified size{model.sizes.length === 1 ? "" : "s"}</span>
                      ) : (
                        <span className="mt-1 block text-xs text-muted-foreground">Check size on your vehicle</span>
                      )}
                    </span>
                   <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              ))}
            </div>
           </div>
        ))}
         {!filtered.length ? <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">No car model matches “{query}”. Try another make or model.</div> : null}
      </div>
    </div>
  );
}
