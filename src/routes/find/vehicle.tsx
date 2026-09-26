import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { getFinderData, getMakeModels } from "@/lib/catalogue.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";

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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    const make = makes.find((row) => row.slug === vehicle.makeSlug);
    if (!make || !vehicle.modelSlug) { setError("Select your car make and model first."); return; }
    setError("");
    setSubmitting(true);
    try {
      const { models } = await getMakeModels({ data: { makeSlug: make.slug } });
      const model = models.find((row) => row.slug === vehicle.modelSlug);
      if (!model) { setError("Select a model from this make first."); return; }
      saveVehicle({ makeSlug: make.slug, makeName: make.name, modelSlug: model.slug, modelName: model.name, ...(vehicle.year ? { year: vehicle.year } : {}) });
      await navigate({ to: "/tyres/$make/$model/{-$year}", params: { make: make.slug, model: model.slug, year: vehicle.year || undefined } });
    } catch {
      setError("We couldn’t load this car right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
        <Button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="mt-4 h-12 w-full text-sm font-bold"
        >
          {submitting ? "Finding tyres…" : "Show my tyres"}
        </Button>
        {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
        <p className="mt-3 text-xs text-muted-foreground">
          Can't find your model? Use your tyre size instead —{" "}
          <Link to="/tyre-sizes" className="font-semibold text-primary">browse sizes</Link>.
        </p>
      </div>
    </div>
  );
}
