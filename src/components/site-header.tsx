import { Link } from "@tanstack/react-router";
import { Menu, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/tyres", label: "Shop tyres" },
  { to: "/brands", label: "Brands" },
  { to: "/find/budget", label: "Shop by budget" },
  { to: "/fitment", label: "Will it fit?" },
  { to: "/assistant", label: "Ask the assistant" },
];

export function SiteHeader() {
  const { cartCount, vehicle, hydrated } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/30 bg-ink text-ink-foreground">
      <div className="container-page flex h-[4.5rem] items-center gap-4">
        <Link to="/" className="flex items-center font-display text-xl uppercase sm:text-2xl">
          <span className="text-primary">Car</span>Tyres<span className="text-primary">.ng</span>
        </Link>

        <nav className="ml-8 hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-xs font-bold uppercase text-ink-foreground/60 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {hydrated && vehicle ? (
            <Link
              to="/$vehicle"
              params={{ vehicle: `${vehicle.makeSlug}-${vehicle.modelSlug}-tyres` }}
              className="hidden border border-ink-foreground/20 px-3 py-1.5 text-xs font-semibold text-ink-foreground/70 transition-colors hover:border-primary hover:text-primary sm:block"
            >
              My car: {vehicle.makeName} {vehicle.modelName}
            </Link>
          ) : null}

          <Link
            to="/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center border border-ink-foreground/20 transition-colors hover:border-primary hover:text-primary"
            aria-label="Cart"
          >
            <ShoppingCart className="h-4 w-4" />
            {hydrated && cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {cartCount}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center border border-ink-foreground/20 lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className={cn("border-t border-ink-foreground/10 lg:hidden", open ? "block" : "hidden")}>
        <nav className="container-page flex flex-col py-2">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="py-2.5 text-sm font-medium text-ink-foreground/65"
              activeProps={{ className: "text-primary" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
