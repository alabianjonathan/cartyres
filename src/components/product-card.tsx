import { Link } from "@tanstack/react-router";
import type { ProductRow } from "@/lib/catalogue.types";
import { productImage } from "@/lib/product-image";
import { TierBadge } from "@/components/tier-badge";
import { BuyBox, PriceText } from "@/components/product-price";
import { Car } from "lucide-react";
import { conditionLabel, isTokunbo } from "@/lib/product-ranking";

export function ProductCard({ product, note }: { product: ProductRow; note?: string }) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="relative flex aspect-[4/3] items-center justify-center bg-muted/40 p-3">
        <span className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-xs font-bold ${isTokunbo(product) ? "bg-warning/25 text-warning-foreground" : "bg-background text-foreground shadow-sm"}`}>
          {conditionLabel(product)}
        </span>
        <img
          src={productImage(product.image_url)}
          alt={`${product.brand.name} ${product.size.display_name} tyre`}
          loading="lazy"
          width={1024}
          height={1024}
          className="h-full w-full object-contain transition-transform group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-muted-foreground">{product.brand.name}</div>
            <Link to="/products/$slug" params={{ slug: product.slug }} className="mt-0.5 block font-display text-sm leading-snug hover:text-primary">{product.name}</Link>
          </div>
          <TierBadge tier={product.tier} />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Car className="h-3.5 w-3.5" /> Size {product.size.display_name}</div>
        <div className="mt-auto pt-2">
          <PriceText product={product} className="text-lg" />
          {note ? <p className="mt-2 text-xs text-accent-foreground">{note}</p> : null}
        </div>
        <div className="mt-1"><BuyBox product={product} compact /></div>
      </div>
    </article>
  );
}
