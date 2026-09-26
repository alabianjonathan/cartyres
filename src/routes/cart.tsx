import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { naira, priceRange } from "@/lib/format";
import { productImage } from "@/lib/product-image";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your tyre cart | CarTyres.ng" },
      { name: "description", content: "Review the tyres you picked and see the estimated total in naira." },
      { property: "og:title", content: "Your tyre cart | CarTyres.ng" },
      { property: "og:description", content: "Review your selected tyres before ordering." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { cart, cartTotalMin, cartTotalMax, setQuantity, removeFromCart, hydrated } = useStore();

  if (!hydrated) return <div className="container-page py-16 text-sm text-muted-foreground">Loading your cart…</div>;

  if (!cart.length) {
    return (
      <div className="container-page py-16">
        <h1 className="font-display text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Start with your car or your tyre size.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/tyres" className="h-11 rounded-lg bg-primary px-5 text-sm font-bold leading-[2.75rem] text-primary-foreground">
            Shop tyres
          </Link>
          <Link to="/find/vehicle" className="h-11 rounded-lg border border-ink px-5 text-sm font-bold leading-[2.75rem]">
            Find tyres for my car
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-extrabold">Your cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {cart.map((item) => (
            <div key={item.slug} className="flex gap-4 rounded-xl border border-border p-4">
              <img
                src={productImage(item.imageUrl)}
                alt={item.name}
                loading="lazy"
                width={912}
                height={912}
                className="h-20 w-20 shrink-0 object-contain"
              />
              <div className="flex-1">
                <Link to="/products/$slug" params={{ slug: item.slug }} className="font-semibold hover:text-primary">
                  {item.brand} {item.size}
                </Link>
                <div className="mt-1 text-sm text-muted-foreground">
                  {priceRange(item.priceMin, item.priceMax)} per tyre
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-9 items-center rounded-lg border border-border">
                    <button type="button" className="px-3" onClick={() => setQuantity(item.slug, item.quantity - 1)} aria-label="Decrease">
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button type="button" className="px-3" onClick={() => setQuantity(item.slug, item.quantity + 1)} aria-label="Increase">
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.slug)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-xl border border-border p-5">
          <h2 className="font-display text-lg font-bold">Estimated total</h2>
          <div className="mt-3 font-display text-2xl font-extrabold">
            {cartTotalMin === cartTotalMax ? naira(cartTotalMin) : priceRange(cartTotalMin, cartTotalMax)}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Prices are quoted as ranges because the exact pattern available in your size can vary. We
            confirm the final price with you before any payment.
          </p>
          <a
            href={`https://wa.me/2348167386753?text=${encodeURIComponent(
              `Hello CarTyres.ng, I'd like to order: ${cart
                .map((item) => `${item.quantity} x ${item.brand} ${item.size}`)
                .join(", ")}`,
            )}`}
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
          >
            Request this order
          </a>
          <Link to="/tyres" className="mt-3 block text-center text-sm font-semibold text-muted-foreground hover:text-foreground">
            Keep shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
