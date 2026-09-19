import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getBrandPage } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { TierBadge } from "@/components/tier-badge";
import { naira } from "@/lib/format";

export const Route = createFileRoute("/brands/$brand")({
  loader: async ({ params }) => {
    const data = await getBrandPage({ data: { slug: params.brand } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const name = loaderData?.brand.name ?? "Tyre brand";
    const from = loaderData?.products?.[0]?.price_min;
    const description = `${name} tyre prices in Nigeria${
      from ? ` from ${naira(from)} per tyre` : ""
    }. See every ${name} size we stock.`;
    return {
      meta: [
        { title: `${name} Tyres Price in Nigeria | CarTyres.ng` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} tyres in Nigeria` },
        { property: "og:description", content: description },
      ],
    };
  },
  component: BrandPage,
});

function BrandPage() {
  const { brand, products } = Route.useLoaderData();
  const sizes = [...new Set(products.map((product) => product.size.display_name))];

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
        <Link to="/brands" className="hover:text-foreground">Brands</Link> / {brand.name}
      </nav>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold">{brand.name} tyres</h1>
        {brand.tier ? <TierBadge tier={brand.tier} /> : null}
      </div>
      {brand.origin ? (
        <div className="mt-1 text-sm text-muted-foreground">Made in {brand.origin}</div>
      ) : null}
      {brand.description ? (
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground">{brand.description}</p>
      ) : null}

      <p className="mt-4 text-sm text-muted-foreground">
        {products.length} {brand.name} listings in {sizes.length} sizes
        {products[0] ? `, from ${naira(products[0].price_min)} per tyre` : ""}.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
