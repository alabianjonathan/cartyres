import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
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
      { to: "/blog", label: "Tyre guides" },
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
            <img src={logoAsset.url} alt="CarTyres.ng — Right Tyres. Safer Journeys." width={1390} height={364} className="h-10 w-auto max-w-full object-contain object-left" />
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

      <div className="border-t-2 border-primary bg-card text-card-foreground">
        <div className="container-page py-8 text-center sm:py-10">
          <p className="text-base font-semibold">&copy; {new Date().getFullYear()} CarTyres.ng</p>
          <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">All rights reserved</p>
          <span className="mx-auto my-5 block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          <p className="text-sm leading-6"><span className="font-semibold">CarTyres.ng</span><span className="text-muted-foreground"> is a brand of </span><span className="font-semibold">Carfanzy Accessories.</span></p>
          <div className="mx-auto mt-4 max-w-md">
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs font-semibold uppercase text-primary">Location</span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <address className="mt-3 text-sm not-italic leading-6 text-muted-foreground">
              Visit us at 98 Awolowo Way, Ikeja<br />
              (Opposite MAN House, Adjacent SLOT HQ), Lagos,<br />
              Nigeria.
            </address>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Mon–Sat, 9am–6pm WAT · Sunday closed</p>
            <p className="mt-3 text-base font-medium leading-6 text-primary">
              <a href="tel:+2348167386753" className="hover:underline">Call</a>{" or "}
              <a href="https://wa.me/2348167386753" target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp: 0816 738 6753</a>
            </p>
          </div>
          <p className="mx-auto mt-6 flex max-w-2xl items-start justify-center gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Always confirm your tyre size before ordering. Independent retailer offers are not CarTyres.ng stock.</p>
        </div>
      </div>
      <a href="https://wa.me/2348167386753" target="_blank" rel="noopener noreferrer" className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-success px-5 py-3 text-sm font-bold text-success-foreground shadow-lg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:bottom-8 sm:right-8 sm:px-6 sm:py-4" aria-label="Chat on WhatsApp with CarTyres.ng">
        <MessageCircle className="h-5 w-5" aria-hidden="true" />Chat on WhatsApp
      </a>
    </footer>
  );
}
