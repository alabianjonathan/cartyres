import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getVehiclePage, listVehiclePages } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { naira } from "@/lib/format";

/**
 * SEO landing page for /{make}-{model}-tyres. The slug is resolved against
 * recorded vehicle data — unknown vehicles 404 rather than render a guess.
 */
export const Route = createFileRoute("/$vehicle")({
  loader: async ({ params }) => {
    const slug = params.vehicle;
    if (!slug.endsWith("-tyres")) throw notFound();
    const base = slug.replace(/-tyres$/, "");

    const known = await listVehiclePages();
    const match = known.find((row) => `${row.makeSlug}-${row.modelSlug}` === base);
    if (!match) throw notFound();

    const data = await getVehiclePage({
      data: { makeSlug: match.makeSlug, modelSlug: match.modelSlug },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const name = loaderData ? `${loaderData.make.name} ${loaderData.model.name}` : "Car";
    const from = loaderData?.products?.[0]?.price_min;
    const description = `Tyres for the ${name} in Nigeria${
      from ? ` from ${naira(from)} per tyre` : ""
    }. See the sizes recorded for this model and compare brands.`;
    return {
      meta: [
        { title: `${name} Tyres Price in Nigeria | CarTyres.ng` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} tyres in Nigeria` },
        { property: "og:description", content: description },
      ],
    };
  },
  component: VehiclePage,
});

function VehiclePage() {
  const { make, model, sizes, products } = Route.useLoaderData();
  const standard = sizes.find((size) => size.isStandard);

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
        <Link to="/vehicles" className="hover:text-foreground">Cars</Link> / {make.name} {model.name}
      </nav>

      <h1 className="mt-2 font-display text-3xl font-extrabold">
        {make.name} {model.name} tyres
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {standard
          ? `The standard size we have recorded for the ${make.name} ${model.name} is ${standard.display_name}.`
          : `We have ${sizes.length} tyre size${sizes.length === 1 ? "" : "s"} recorded for the ${make.name} ${model.name}.`}{" "}
        Always confirm against your own sidewall or door frame sticker, since trims differ.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {sizes.map((size) => (
          <Link
            key={size.slug}
            to="/tyres/$size"
            params={{ size: size.slug }}
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
          >
            {size.display_name}
            {size.isStandard ? " \u00b7 standard" : ""}
          </Link>
        ))}
      </div>

      {products.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-xl border border-border bg-muted/40 p-6 text-sm">
          We don't have tyres in stock for the recorded sizes right now.
        </p>
      )}

      <section className="mt-12 rounded-xl border border-border bg-muted/30 p-6">
        <h2 className="font-display text-lg font-bold">
          How many tyres does a {make.name} {model.name} need?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A full set is four. Replacing in pairs on the same axle is acceptable; mixing a new tyre
          with a badly worn one on the same axle is not.
        </p>
      </section>
    </div>
  );
}
