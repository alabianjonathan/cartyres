import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ProductRow } from "@/lib/catalogue.types";
import { priceRange } from "@/lib/format";
import { productImage } from "@/lib/product-image";
import { TierBadge } from "@/components/tier-badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { Car, Check } from "lucide-react";
import { conditionLabel, isTokunbo } from "@/lib/product-ranking";

export function ProductCard({ product, note }: { product: ProductRow; note?: string }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const add = () => {
    addToCart({ slug: product.slug, name: product.name, brand: product.brand.name, size: product.size.display_name, priceMin: product.price_min, priceMax: product.price_max, imageUrl: product.image_url }, 1);
    toast.success(`${product.brand.name} ${product.size.display_name} added to cart`);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  };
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
          <div className="font-display text-lg font-bold text-foreground">
            {priceRange(product.price_min, product.price_max)}
          </div>
          <div className="text-xs text-muted-foreground">per tyre</div>
          {note ? <p className="mt-2 text-xs text-accent-foreground">{note}</p> : null}
        </div>
        <Button
          type="button"
          className="mt-1 w-full"
          variant={added ? "secondary" : "default"}
          onClick={add}
        >
          {added ? (
            <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" /> Added to cart</span>
          ) : (
            "Add to cart"
          )}
        </Button>
      </div>
    </article>
  );
}
