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
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-black text-primary-foreground">
            CT
          </span>
          CarTyres<span className="text-primary">.ng</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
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
              className="hidden rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              My car: {vehicle.makeName} {vehicle.modelName}
            </Link>
          ) : null}

          <Link
            to="/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-border"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border md:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className={cn("border-t border-border md:hidden", open ? "block" : "hidden")}>
        <nav className="container-page flex flex-col py-2">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="py-2.5 text-sm font-medium text-muted-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
