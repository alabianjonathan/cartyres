import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ShieldCheck, Truck } from "lucide-react";
import { getProduct } from "@/lib/catalogue.functions";
import { productImage } from "@/lib/product-image";
import { naira, tagLabel } from "@/lib/format";
import { TierBadge } from "@/components/tier-badge";
import { ProductCard } from "@/components/product-card";
import { BuyBox, PriceText } from "@/components/product-price";
import { MIN_ORDER_QTY, priceLabel, publicPrice } from "@/lib/pricing";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const data = await getProduct({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    const title = product
      ? `${product.brand.name} ${product.size.display_name} Tyre Price in Nigeria | CarTyres.ng`
      : "Tyre | CarTyres.ng";
    const description = product
      ? `${product.brand.name} ${product.size.display_name} tyre: ${priceLabel(publicPrice(product))}. ${
          product.origin ? `Made in ${product.origin}. ` : ""
        }Check fitment for your car before you buy.`
      : "Tyre details";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, alternatives, vehicles } = Route.useLoaderData();
  const [quantity, setQuantity] = useState(4);
  const price = publicPrice(product);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand.name} ${product.size.display_name} tyre`,
    brand: { "@type": "Brand", name: product.brand.name },
    image: [
      productImage(product.image_url).startsWith("http")
        ? productImage(product.image_url)
        : `https://cartyres.ng${productImage(product.image_url)}`,
    ],
    description: product.description,
    ...(price.mode === "quote" ? {} : {
      offers: {
        "@type": price.mode === "variants" ? "AggregateOffer" : "Offer",
        priceCurrency: "NGN",
        ...(price.mode === "variants"
          ? { lowPrice: price.from, highPrice: price.variants[price.variants.length - 1]!.price, offerCount: price.variants.length }
          : { price: price.price }),
        url: `https://cartyres.ng/products/${product.slug}`,
        seller: { "@type": "Organization", name: "CarTyres.ng" },
        availability: product.stock_status === "in_stock" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    }),
  };

  return (
    <div className="container-page py-10 ">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
        <Link to="/tyres" className="hover:text-foreground">Tyres</Link> /{" "}
        <Link to="/brands/$brand" params={{ brand: product.brand.slug }} className="hover:text-foreground">
          {product.brand.name}
        </Link>{" "}
        /{" "}
        <Link to="/car-tyres/$size" params={{ size: product.size.slug }} className="hover:text-foreground">
          {product.size.display_name}
        </Link>
      </nav>

      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-muted/30 p-8">
          <img
            src={productImage(product.image_url)}
            alt={`${product.brand.name} ${product.size.display_name} tyre`}
            width={912}
            height={912}
            className="mx-auto h-72 w-72 object-contain sm:h-96 sm:w-96"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <TierBadge tier={product.tier} />
            {product.origin ? (
              <span className="text-xs font-medium text-muted-foreground">Origin: {product.origin}</span>
            ) : null}
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold">
            {product.brand.name} {product.size.display_name}
          </h1>

          <PriceText product={product} className="mt-4 text-2xl" />
          <p className="mt-1 text-xs text-muted-foreground">
            {price.mode === "quote"
              ? "We confirm today's price and the exact pattern on WhatsApp before you pay."
              : price.mode === "variants" ? "Choose the option you want; you're charged that option's price." : "Confirmed selling price."}
          </p>

          {product.tags.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                  {tagLabel(tag)}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-lg border border-border">
              <button type="button" className="px-4 text-lg" onClick={() => setQuantity((q) => Math.max(MIN_ORDER_QTY, q - 1))} aria-label="Decrease quantity">
                -
              </button>
              <span className="w-10 text-center text-sm font-bold">{quantity}</span>
              <button type="button" className="px-4 text-lg" onClick={() => setQuantity((q) => q + 1)} aria-label="Increase quantity">
                +
              </button>
            </div>
            <div className="min-w-[220px] flex-1"><BuyBox product={product} quantity={quantity} /></div>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            {price.mode === "fixed" ? `${quantity} tyres: ${naira(price.price * quantity)}` : price.mode === "variants" ? `${quantity} tyres from ${naira(price.from * quantity)}` : "Price confirmed on WhatsApp"}
          </div>

          <ul className="mt-6 space-y-2 text-sm">
            {product.warranty ? (
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> {product.warranty}
              </li>
            ) : null}
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" /> In stock in {product.size.display_name}
            </li>
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-primary" /> Nationwide delivery, payment on confirmation
            </li>
          </ul>

          <div className="mt-6 rounded-xl border border-border p-4">
            <div className="text-sm font-bold">Not sure it fits?</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Check this exact size against your car before you order.
            </p>
            <Link
              to="/fitment"
              search={{ product: product.slug }}
              className="mt-3 inline-flex h-10 items-center rounded-lg border border-ink px-4 text-sm font-semibold"
            >
              Check fitment
            </Link>
          </div>

          {product.description ? (
            <p className="mt-6 text-sm text-muted-foreground">{product.description}</p>
          ) : null}

          <div className="mt-6 rounded-xl bg-muted/40 p-4 text-xs text-muted-foreground">
            Load index and speed rating are not published for this listing. Confirm them against the
            markings on your current tyre before fitting.
          </div>
        </div>
      </div>

      {vehicles.length ? (
        <section className="mt-14">
          <h2 className="font-display text-xl font-bold">Cars this size is recorded for</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {vehicles.slice(0, 20).map((vehicle) => (
              <Link
                key={`${vehicle.makeSlug}-${vehicle.modelSlug}`}
                to="/tyres/$make/$model/{-$year}"
                params={{ make: vehicle.makeSlug, model: vehicle.modelSlug, year: undefined }}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
              >
                {vehicle.makeName} {vehicle.modelName}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {alternatives.length ? (
        <section className="mt-14">
          <h2 className="font-display text-xl font-bold">Other {product.size.display_name} options</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {alternatives.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

    </div>
  );
}
