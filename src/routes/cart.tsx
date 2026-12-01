import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AlertTriangle, MessageCircle, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { naira } from "@/lib/format";
import { productImage } from "@/lib/product-image";
import { validateCart } from "@/lib/catalogue.functions";
import { MIN_ORDER_QTY, WHATSAPP_NUMBER, minOrderShortfall } from "@/lib/pricing";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your tyre cart | CarTyres.ng" },
      { name: "description", content: "Review the tyres you picked and see the current total in naira." },
      { property: "og:title", content: "Your tyre cart | CarTyres.ng" },
      { property: "og:description", content: "Review your selected tyres before ordering." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { cart, setQuantity, removeFromCart, updateUnitPrice, hydrated } = useStore();
  const lines = cart.map((i) => ({ slug: i.slug, variantId: i.variantId }));
  const check = useQuery({
    queryKey: ["cart-check", lines],
    queryFn: () => validateCart({ data: { lines } }),
    enabled: hydrated && cart.length > 0,
  });
  const results = check.data ?? [];
  const resultFor = (i: number) => results[i];

  // Notices for lines whose price changed or that moved to quote mode.
  const notices = cart.flatMap((item, i) => {
    const r = resultFor(i);
    if (!r) return [];
    const label = `${item.brand} ${item.size}${item.variantLabel ? ` (${item.variantLabel})` : ""}`;
    if (r.status === "quote") return [`${label} now needs a price check — we'll confirm it on WhatsApp.`];
    if (r.status === "missing") return [`${label} is no longer available.`];
    if (r.status === "needs_variant") return [`${label}: please remove it and choose a tyre option on the product page.`];
    if (item.unitPrice !== r.price) return [item.unitPrice === null
      ? `${label} now has a confirmed price of ${naira(r.price!)} per tyre.`
      : `${label} changed from ${naira(item.unitPrice)} to ${naira(r.price!)} per tyre.`];
    return [];
  });

  const noticeKey = notices.join("|");
  const [ack, setAck] = useState("");
  const pending = noticeKey !== "" && ack !== noticeKey;
  const ready = check.isSuccess && results.length === cart.length;
  const priced = cart.map((item, i) => ({ item, r: resultFor(i) }));
  const total = priced.reduce((s, { item, r }) => s + (r?.status === "ok" ? r.price! * item.quantity : 0), 0);
  const quoteLines = priced.filter(({ r }) => r && r.status !== "ok");
  const tyreCount = cart.reduce((s, item) => s + item.quantity, 0);
  const short = minOrderShortfall(tyreCount);
  const canOrder = ready && !pending && short === 0;

  const acceptChanges = () => {
    priced.forEach(({ item, r }) => { if (r?.status === "ok") updateUnitPrice(item.key, r.price); });
    setAck(noticesAfterAccept());
  };
  // Quote/missing notices remain true after accepting; remember they were seen.
  const noticesAfterAccept = () => notices.filter((n) => !/ changed from | now has a confirmed price /.test(n)).join("|");

  useEffect(() => {
    if (check.isError) console.error("Cart price check failed", check.error);
  }, [check.isError, check.error]);

  if (!hydrated) return <div className="container-page py-16 text-sm text-muted-foreground">Loading your cart…</div>;

  if (!cart.length) {
    return (
      <div className="container-page py-16">
        <h1 className="font-display text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Start with your car or your tyre size.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/tyres" className="h-11 rounded-lg bg-primary px-5 text-sm font-bold leading-[2.75rem] text-primary-foreground">Shop tyres</Link>
          <Link to="/find/vehicle" className="h-11 rounded-lg border border-ink px-5 text-sm font-bold leading-[2.75rem]">Find tyres for my car</Link>
        </div>
      </div>
    );
  }

  const message = `Hello CarTyres.ng, I'd like to order: ${priced.map(({ item, r }) =>
    `${item.quantity} x ${item.brand} ${item.size}${item.variantLabel ? ` (${item.variantLabel})` : ""}${r?.status === "ok" ? ` @ ${naira(r.price!)}` : " (please confirm price)"}`).join(", ")}${total ? `. Total for priced items: ${naira(total)}` : ""}`;

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-extrabold">Your cart</h1>

      {pending ? (
        <div role="status" className="mt-6 rounded-xl border border-warning bg-warning/15 p-4 text-sm">
          <div className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4" /> Prices in your cart have changed</div>
          <ul className="mt-2 list-disc space-y-1 pl-5">{notices.map((n) => <li key={n}>{n}</li>)}</ul>
          <button type="button" onClick={acceptChanges} className="mt-3 rounded-md border border-ink px-3 py-1.5 text-sm font-semibold">OK, use current prices</button>
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {priced.map(({ item, r }) => (
            <div key={item.key} className="flex gap-4 rounded-xl border border-border p-4">
              <img src={productImage(item.imageUrl)} alt={item.name} loading="lazy" width={912} height={912} className="h-20 w-20 shrink-0 object-contain" />
              <div className="flex-1">
                <Link to="/products/$slug" params={{ slug: item.slug }} className="font-semibold hover:text-primary">
                  {item.brand} {item.size}{item.variantLabel ? ` · ${item.variantLabel}` : ""}
                </Link>
                <div className="mt-1 text-sm text-muted-foreground">
                  {!r ? "Checking current price…" : r.status === "ok" ? `${naira(r.price!)} per tyre` : r.status === "missing" ? "No longer available" : "Price confirmed on WhatsApp"}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-9 items-center rounded-lg border border-border">
                    <button type="button" className="px-3" onClick={() => setQuantity(item.key, item.quantity - 1)} aria-label="Decrease">-</button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button type="button" className="px-3" onClick={() => setQuantity(item.key, item.quantity + 1)} aria-label="Increase">+</button>
                  </div>
                  <button type="button" onClick={() => removeFromCart(item.key)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-xl border border-border p-5">
          <h2 className="font-display text-lg font-bold">Total</h2>
          <div className="mt-3 font-display text-2xl font-extrabold" data-testid="cart-total">{ready ? naira(total) : "…"}</div>
          <p className="mt-1 text-xs text-muted-foreground">{tyreCount} tyre{tyreCount === 1 ? "" : "s"} in your cart · minimum {MIN_ORDER_QTY} per order.</p>
          {quoteLines.length ? <p className="mt-2 text-xs text-muted-foreground">Plus {quoteLines.length} item{quoteLines.length > 1 ? "s" : ""} we'll price for you on WhatsApp.</p> : null}
          {check.isError ? <p className="mt-2 text-xs text-destructive">We couldn't check current prices. Please try again.</p> : null}
          <a
            href={canOrder ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : undefined}
            aria-disabled={!canOrder}
            className={`mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold ${canOrder ? "bg-primary text-primary-foreground" : "pointer-events-none bg-muted text-muted-foreground"}`}
          >
            <MessageCircle className="h-4 w-4" /> Request this order
          </a>
          {short > 0 ? <p className="mt-2 text-xs font-semibold text-foreground">Minimum {MIN_ORDER_QTY} tyres per order — add {short} more to continue.</p> : null}
          {pending ? <p className="mt-2 text-xs text-muted-foreground">Review the price changes above to continue.</p> : null}
          <Link to="/tyres" className="mt-3 block text-center text-sm font-semibold text-muted-foreground hover:text-foreground">Keep shopping</Link>
        </aside>
      </div>
    </div>
  );
}
