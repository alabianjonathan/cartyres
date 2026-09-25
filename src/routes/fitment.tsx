import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { checkFitment, getFinderData, listProducts } from "@/lib/catalogue.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { useStore } from "@/lib/store";

type Search = { product?: string };

export const Route = createFileRoute("/fitment")({
  validateSearch: (search: Record<string, unknown>): Search =>
    typeof search['product'] === "string" ? { product: search['product'] } : {},
  loader: async () => {
    const [finder, products] = await Promise.all([getFinderData(), listProducts({ data: {} })]);
    return { ...finder, products };
  },
  head: () => ({
    meta: [
      { title: "Will this tyre fit my car? | CarTyres.ng" },
      {
        name: "description",
        content:
          "Check a tyre size against your car before you buy. We answer from recorded fitment data only, never guesswork.",
      },
      { property: "og:title", content: "Will this tyre fit my car?" },
      { property: "og:description", content: "Check tyre fitment against your vehicle before buying." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FitmentPage,
});

function FitmentPage() {
  const { makes, products } = Route.useLoaderData();
  const search = Route.useSearch();
  const { vehicle: saved } = useStore();
  const [productSlug, setProductSlug] = useState(search.product ?? "");
  const [vehicle, setVehicle] = useState({
    makeSlug: saved?.makeSlug ?? "",
    modelSlug: saved?.modelSlug ?? "",
  });

  const check = useServerFn(checkFitment);
  const mutation = useMutation({
    mutationFn: () =>
      check({ data: { productSlug, makeSlug: vehicle.makeSlug, modelSlug: vehicle.modelSlug } }),
  });

  const result = mutation.data;
  const tone =
    result?.status === "fits"
      ? {
          Icon: CheckCircle2,
          className: "border-success/40 bg-success/10 text-foreground",
          heading: "Fits",
        }
      : result?.status === "not-compatible"
        ? { Icon: XCircle, className: "border-destructive/40 bg-destructive/10", heading: "Not compatible" }
        : { Icon: AlertTriangle, className: "border-warning/50 bg-warning/15", heading: "Confirmation required" };

  return (
    <div className="container-page max-w-2xl py-12">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Will it fit?
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Will this tyre fit my car?</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We answer from the fitment data we hold. Where we don't have data, we say so instead of
        guessing.
      </p>

      <div className="mt-8 rounded-2xl border border-border p-5">
        <div className="eyebrow">Tyre</div>
        <select
          value={productSlug}
          onChange={(event) => setProductSlug(event.target.value)}
          className="mt-2 h-12 w-full rounded-lg border border-border bg-background px-3 text-sm"
        >
          <option value="">Select a tyre</option>
          {products.map((product) => (
            <option key={product.slug} value={product.slug}>
              {product.brand.name} {product.size.display_name}
            </option>
          ))}
        </select>

        <div className="mt-5 eyebrow">Your car</div>
        <div className="mt-2">
          <VehiclePicker
            makes={makes}
            makeSlug={vehicle.makeSlug}
            modelSlug={vehicle.modelSlug}
            onChange={(next) => setVehicle({ makeSlug: next.makeSlug, modelSlug: next.modelSlug })}
            withYear={false}
          />
        </div>

        <button
          type="button"
          disabled={!productSlug || !vehicle.modelSlug || mutation.isPending}
          onClick={() => mutation.mutate()}
          className="mt-5 h-12 w-full rounded-lg bg-primary text-sm font-bold text-primary-foreground disabled:opacity-50"
        >
          {mutation.isPending ? "Checking…" : "Check fitment"}
        </button>
      </div>

      {result ? (
        <div className={`mt-6 rounded-xl border p-5 ${tone.className}`}>
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <tone.Icon className="h-5 w-5" /> {tone.heading}
          </div>
          <p className="mt-2 text-sm">{result.message}</p>
          {"recordedSizes" in result && result.recordedSizes?.length ? (
            <div className="mt-4">
              <div className="eyebrow">Sizes we have recorded for this car</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {result.recordedSizes.map((size) => (
                  <Link
                    key={size.slug}
                     to="/car-tyres/$size"
                    params={{ size: size.slug }}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold"
                  >
                    {size.display_name}
                    {size.isStandard ? " · standard" : ""}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
