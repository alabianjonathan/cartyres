import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Car, Truck, Users, Sparkles, Package, Gauge } from "lucide-react";
import { getVehicleTypeDirectory } from "@/lib/catalogue.functions";

const TYPE_ICONS: Record<string, typeof Car> = {
  suv: Car,
  sedan: Gauge,
  truck: Truck,
  hatchback: Sparkles,
  van: Users,
  coupe: Package,
};

export const Route = createFileRoute("/vehicle-types/")({
  loader: () => getVehicleTypeDirectory(),
  head: () => ({
    meta: [
      { title: "Tyres by vehicle type in Nigeria — SUV, Sedan, Truck & more | CarTyres.ng" },
      {
        name: "description",
        content:
          "Shop tyres by vehicle type: SUVs, sedans, pickups and trucks, hatchbacks, vans and coupes. Pick your vehicle type, find your model, and see its recorded tyre sizes and prices.",
      },
      { property: "og:title", content: "Tyres by vehicle type in Nigeria — SUV, Sedan, Truck & more" },
      {
        property: "og:description",
        content: "Browse SUVs, sedans, trucks, hatchbacks, vans and coupes to find recorded tyre sizes and matching tyres.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VehicleTypesIndex,
});

function VehicleTypesIndex() {
  const types = Route.useLoaderData();

  return (
    <div>
      <section className="border-b border-border bg-card py-10 sm:py-14">
        <div className="container-page">
          <nav className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link> / Vehicle types
          </nav>
          <div className="eyebrow mt-6 text-primary">Shop by vehicle type</div>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-extrabold sm:text-4xl">
            Tyres for every kind of vehicle
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Whether you drive an SUV, a sedan, a pickup truck or a van, choose your vehicle type below,
            find your exact model, and see its recorded tyre sizes with matching tyres and prices.
          </p>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {types.map((type) => {
            const Icon = TYPE_ICONS[type.slug] ?? Car;
            return (
              <Link
                key={type.slug}
                to="/vehicle-types/$type"
                params={{ type: type.slug }}
                className="group flex flex-col rounded-xl border border-border bg-card p-6 shadow-sm transition hover:border-primary/50 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-foreground">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="mt-4 font-display text-xl font-bold">{type.name} Tyres</span>
                <span className="mt-1 text-sm text-muted-foreground">
                  {type.modelCount} model{type.modelCount === 1 ? "" : "s"} in our directory
                </span>
                {type.verifiedCount ? (
                  <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-success">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {type.verifiedCount} with verified sizes
                  </span>
                ) : null}
                <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary">
                  Browse {type.plural.toLowerCase()}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 rounded-xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
          Not sure which type your car is? Use the{" "}
          <Link to="/find/vehicle" className="font-semibold text-primary hover:underline">
            find tyres for my car
          </Link>{" "}
          tool, or browse{" "}
          <Link to="/vehicles" className="font-semibold text-primary hover:underline">
            all car makes
          </Link>
          .
        </div>
      </section>
    </div>
  );
}
