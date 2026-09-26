import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { getFinderData } from "@/lib/catalogue.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/find/vehicle")({
  loader: () => getFinderData(),
  head: () => ({
    meta: [
      { title: "Find tyres for my car | CarTyres.ng" },
      {
        name: "description",
        content:
          "Pick your make and model and we'll show the tyre sizes recorded for it, plus every tyre we stock in those sizes.",
      },
      { property: "og:title", content: "Find tyres for my car | CarTyres.ng" },
      { property: "og:description", content: "Pick your car and see the tyres that fit it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FindByVehicle,
});

function FindByVehicle() {
  const { makes } = Route.useLoaderData();
  const navigate = useNavigate();
  const { saveVehicle, vehicle: saved } = useStore();
  const [vehicle, setVehicle] = useState({
    makeSlug: saved?.makeSlug ?? "",
    modelSlug: saved?.modelSlug ?? "",
    year: saved?.year ?? "",
  });

  const submit = () => {
    const make = makes.find((row) => row.slug === vehicle.makeSlug);
    const model = make?.models.find((row) => row.slug === vehicle.modelSlug);
    if (!make || !model) return;
    saveVehicle({
      makeSlug: make.slug,
      makeName: make.name,
      modelSlug: model.slug,
      modelName: model.name,
      ...(vehicle.year ? { year: vehicle.year } : {}),
    });
    navigate({ to: "/car-tyres/$make/$model/{-$year}", params: { make: make.slug, model: model.slug, year: vehicle.year || undefined } });
  };

  return (
    <div className="container-page max-w-2xl py-12">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Find tyres for my car
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Find tyres for my car</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We'll match your model against the tyre sizes we have recorded and show what's in stock.
      </p>

      <div className="mt-8 rounded-2xl border border-border p-5">
        <VehiclePicker
          makes={makes}
          makeSlug={vehicle.makeSlug}
          modelSlug={vehicle.modelSlug}
          year={vehicle.year}
          onChange={(next) => setVehicle({ ...next, year: next.year ?? "" })}
        />
        <button
          type="button"
          onClick={submit}
          className="mt-4 h-12 w-full rounded-lg bg-primary text-sm font-bold text-primary-foreground"
        >
          Show my tyres
        </button>
        <p className="mt-3 text-xs text-muted-foreground">
          Can't find your model? Use your tyre size instead —{" "}
          <Link to="/tyre-sizes" className="font-semibold text-primary">browse sizes</Link>.
        </p>
      </div>
    </div>
  );
}
