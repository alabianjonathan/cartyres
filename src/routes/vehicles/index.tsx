import { createFileRoute, Link } from "@tanstack/react-router";
import { listVehiclePages } from "@/lib/catalogue.functions";

export const Route = createFileRoute("/vehicles/")({
  loader: () => listVehiclePages(),
  head: () => ({
    meta: [
      { title: "Tyres by car model in Nigeria | CarTyres.ng" },
      {
        name: "description",
        content:
          "Find the right tyre size and price for popular cars in Nigeria, from Toyota Corolla to Lexus RX.",
      },
      { property: "og:title", content: "Tyres by car model in Nigeria" },
      { property: "og:description", content: "Pick your car and see the tyre sizes that fit it." },
    ],
  }),
  component: VehiclesIndex,
});

function VehiclesIndex() {
  const vehicles = Route.useLoaderData();
  const byMake = vehicles.reduce<Record<string, typeof vehicles>>((acc, vehicle) => {
    (acc[vehicle.makeName] ??= []).push(vehicle);
    return acc;
  }, {});

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Cars
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Tyres by car</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Fitment data for {vehicles.length} models commonly driven in Nigeria.
      </p>

      <div className="mt-8 space-y-8">
        {Object.entries(byMake).map(([make, models]) => (
          <div key={make}>
            <h2 className="font-display text-lg font-bold">{make}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {models.map((model) => (
                <Link
                  key={`${model.makeSlug}-${model.modelSlug}`}
                  to="/$vehicle"
                  params={{ vehicle: `${model.makeSlug}-${model.modelSlug}-tyres` }}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
                >
                  {model.modelName}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
