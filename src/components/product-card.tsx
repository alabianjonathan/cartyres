import { Link } from "@tanstack/react-router";
import type { ProductRow } from "@/lib/catalogue.types";
import { priceRange } from "@/lib/format";
import { productImage } from "@/lib/product-image";
import { TierBadge } from "@/components/tier-badge";

export function ProductCard({ product, note }: { product: ProductRow; note?: string }) {
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group flex flex-col overflow-hidden rounded-sm border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg"
    >
      <div className="relative flex items-center justify-center bg-muted/50 p-4 after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform group-hover:after:scale-x-100">
        <img
          src={productImage(product.image_key, product.tier)}
          alt={`${product.brand.name} ${product.size.display_name} tyre`}
          loading="lazy"
          width={912}
          height={912}
          className="h-36 w-36 object-contain transition-transform group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-sm font-semibold">{product.brand.name}</div>
            <div className="font-display text-lg uppercase">{product.size.display_name}</div>
          </div>
          <TierBadge tier={product.tier} />
        </div>
        <div className="mt-auto pt-2">
          <div className="font-display text-base font-bold text-foreground">
            {priceRange(product.price_min, product.price_max)}
          </div>
          <div className="text-xs text-muted-foreground">per tyre</div>
          {note ? <p className="mt-2 text-xs text-accent-foreground">{note}</p> : null}
        </div>
      </div>
    </Link>
  );
}
