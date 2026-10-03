import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import logoAsset from "@/assets/branding/cartyres-logo-primary.png.asset.json";
import { companyLinks } from "@/components/company-page";

const footerGroups = [
  {
    title: "Shop tyres",
    links: [
      { to: "/tyres", label: "All tyres" },
      { to: "/tyre-sizes", label: "Shop by tyre size" },
      { to: "/brands", label: "Shop by tyre brand" },
      { to: "/vehicles", label: "Shop by car" },
      { to: "/vehicle-types", label: "Shop by vehicle type" },
      { to: "/cart", label: "Your basket" },
    ],
  },
  {
    title: "Find the right fit",
    links: [
      { to: "/find/vehicle", label: "Find tyres for my car" },
      { to: "/find/budget", label: "Shop by budget" },
      { to: "/fitment", label: "Check tyre fitment" },
      { to: "/assistant", label: "Ask the tyre assistant" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink text-ink-foreground">
      <div className="border-b border-ink-foreground/15">
        <div className="container-page flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-display text-lg font-bold sm:text-xl">Not sure which tyre fits your car?</p>
             <p className="mt-1 text-sm text-ink-foreground/85">Start with your vehicle or check the size on your current tyres.</p>
          </div>
          <Link to="/find/vehicle" className="inline-flex shrink-0 items-center gap-2 self-start border-b-2 border-primary pb-1 text-sm font-bold text-ink-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:self-auto">
            Find tyres for my car <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="container-page grid gap-x-8 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-x-10 lg:py-16">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" aria-label="CarTyres.ng home" className="inline-flex bg-card px-3 py-2">
            <img src={logoAsset.url} alt="CarTyres.ng — Right Tyres. Safer Journeys." width={1390} height={310} className="h-10 w-auto max-w-full object-contain object-left" />
          </Link>
           <p className="mt-4 max-w-sm text-sm leading-7 text-ink-foreground/85">
            CarTyres.ng helps drivers in Nigeria find and compare the right replacement tyres for their vehicles.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-ink-foreground/80"><MapPin className="h-4 w-4 text-primary" aria-hidden="true" />Made for drivers in Nigeria</p>
        </div>

        {footerGroups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
             <p className="font-display text-sm font-bold text-ink-foreground">{group.title}</p>
             <ul className="mt-5 space-y-3 text-sm text-ink-foreground/85">
              {group.links.map((item) => <li key={item.to}><Link to={item.to} className="transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{item.label}</Link></li>)}
            </ul>
          </nav>
        ))}

        <nav aria-label="Company and support">
           <p className="font-display text-sm font-bold text-ink-foreground">Company &amp; support</p>
           <ul className="mt-5 space-y-3 text-sm text-ink-foreground/85">
            {companyLinks.map((item) => <li key={item.to}><Link to={item.to} className="transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{item.label}</Link></li>)}
          </ul>
        </nav>
      </div>

      <div className="border-t border-ink-foreground/15">
         <div className="container-page flex flex-col gap-4 py-6 text-xs leading-6 text-ink-foreground/80 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} CarTyres.ng. All rights reserved.</span>
          <span className="inline-flex max-w-xl items-start gap-2 sm:text-right"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Always confirm your tyre size before ordering. Independent retailer offers are not CarTyres.ng stock.</span>
        </div>
      </div>
    </footer>
  );
}
