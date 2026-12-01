import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, MessageCircle } from "lucide-react";
import type { ProductRow } from "@/lib/catalogue.types";
import { naira } from "@/lib/format";
import { MIN_ORDER_QTY, chargePrice, priceLabel, publicPrice, quoteWhatsAppUrl } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";

export function PriceText({ product, className = "" }: { product: ProductRow; className?: string }) {
  const price = publicPrice(product);
  if (price.mode === "quote") return <div className={`font-display font-bold text-muted-foreground ${className}`}>Request current price</div>;
  return <div className={`font-display font-bold text-foreground ${className}`}>{priceLabel(price)}</div>;
}

export function BuyBox({ product, quantity = 1, compact = false }: { product: ProductRow; quantity?: number; compact?: boolean }) {
  const { addToCart } = useStore();
  const price = publicPrice(product);
  const [variantId, setVariantId] = useState<string>("");
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  if (price.mode === "quote") {
    return (
      <div className="space-y-2">
        <a href={quoteWhatsAppUrl(product)} target="_blank" rel="noopener noreferrer"
          className={`inline-flex w-full items-center justify-center gap-2 rounded-md bg-success font-semibold text-success-foreground ${compact ? "h-10 text-sm" : "h-12"}`}>
          <MessageCircle className="h-4 w-4" /> Ask price on WhatsApp
        </a>
        {compact ? null : <p className="text-xs text-muted-foreground">Minimum {MIN_ORDER_QTY} tyres per order.</p>}
      </div>
    );
  }
  const add = () => {
    const unit = chargePrice(price, variantId || null);
    if (unit === null) { toast.error("Choose a tyre option first"); return; }
    const variant = price.mode === "variants" ? price.variants.find((v) => v.id === variantId) : undefined;
    addToCart({ slug: product.slug, name: product.name, brand: product.brand.name, size: product.size.display_name,
      variantId: variant?.id ?? null, variantLabel: variant?.label ?? null, unitPrice: unit, imageUrl: product.image_url }, quantity);
    toast.success(`${quantity > 1 ? `${quantity} × ` : ""}${product.brand.name} ${product.size.display_name}${variant ? ` (${variant.label})` : ""} added to cart`);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-2">
      {price.mode === "variants" ? (
        <select aria-label="Choose tyre option" value={variantId} onChange={(e) => setVariantId(e.target.value)}
          className="h-10 w-full rounded-md border border-border bg-background px-2 text-sm">
          <option value="">Choose option…</option>
          {price.variants.map((v) => <option key={v.id} value={v.id}>{v.label} — {naira(v.price)}</option>)}
        </select>
      ) : null}
      <Button type="button" className={`w-full ${compact ? "" : "h-12"}`} variant={added ? "secondary" : "default"}
        disabled={price.mode === "variants" && !variantId} onClick={add}>
        {added ? <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" /> Added to cart</span> : "Add to cart"}
      </Button>
      {compact ? null : <p className="text-xs text-muted-foreground">Minimum {MIN_ORDER_QTY} tyres per order.</p>}
    </div>
  );
}
