import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { listVehiclePages } from "@/lib/catalogue.functions";

/**
 * Legacy /{make}-{model}-tyres URLs permanently redirect to the canonical
 * /car-tyres/{make}/{model} pages so indexed and shared links keep working.
 */
export const Route = createFileRoute("/$vehicle")({
  loader: async ({ params }) => {
    const slug = params.vehicle;
    if (!slug.endsWith("-tyres")) throw notFound();
    const base = slug.replace(/-tyres$/, "");

    const known = await listVehiclePages();
    const match = known.find((row) => `${row.makeSlug}-${row.modelSlug}` === base);
    if (!match) throw notFound();

    throw redirect({
      to: "/car-tyres/$make/$model/{-$year}",
      params: { make: match.makeSlug, model: match.modelSlug, year: undefined },
      statusCode: 301,
    });
  },
});
