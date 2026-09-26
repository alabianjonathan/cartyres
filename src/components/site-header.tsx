import { Link } from "@tanstack/react-router";
import { CircleUserRound, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import logoAsset from "@/assets/branding/cartyres-logo-primary.png.asset.json";
import { GuidedTyreFinder } from "@/components/guided-tyre-finder";
import type { MakeRow, SizeRow } from "@/lib/catalogue.types";

const NAV = [
  { to: "/tyres", label: "Shop tyres" },
  { to: "/brands", label: "Brands" },
  { to: "/find/vehicle", label: "Vehicle guide" },
  { to: "/assistant", label: "Help" },
];

export function SiteHeader({ finderData }: { finderData: { makes: MakeRow[]; sizes: SizeRow[] } }) {
  const { cartCount, vehicle, hydrated } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xl">
      <div className="container-page flex h-[4.5rem] items-center gap-4">
        <Link to="/" className="shrink-0" aria-label="CarTyres.ng home">
          <img
            src={logoAsset.url}
            alt="CarTyres.ng — Right Tyres. Safer Journeys."
            width={1390}
            height={310}
            className="h-10 w-auto sm:h-11"
          />
        </Link>

        <nav className="ml-8 hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {hydrated && vehicle ? (
            <Link
              to="/car-tyres/$make/$model/{-$year}"
              params={{ make: vehicle.makeSlug, model: vehicle.modelSlug, year: undefined }}
              className="hidden rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:block"
            >
              My car: {vehicle.makeName} {vehicle.modelName}
            </Link>
          ) : null}

          <GuidedTyreFinder data={finderData} />

          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link to="/assistant" aria-label="Search with the tyre assistant"><Search /></Link>
          </Button>
          <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="Account"><CircleUserRound /></Button>
          <Button asChild variant="ghost" size="icon" className="relative">
            <Link to="/cart" aria-label="Cart"><ShoppingCart />
            {hydrated && cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {cartCount}
              </span>
            ) : null}
            </Link>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setOpen((value) => !value)}
            className="lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      <div className={cn("border-t border-border bg-card lg:hidden", open ? "block" : "hidden")}>
        <nav className="container-page flex flex-col py-2">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-semibold text-muted-foreground"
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
