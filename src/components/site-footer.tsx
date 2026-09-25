import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/branding/cartyres-logo-dark.png.asset.json";
import { companyLinks } from "@/components/company-page";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-ink text-ink-foreground">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <Link to="/" aria-label="CarTyres.ng home" className="inline-block">
            <img
              src={logoAsset.url}
              alt="CarTyres.ng — Right Tyres. Safer Journeys."
              width={515}
              height={165}
              className="h-16 w-auto max-w-full object-contain object-left"
            />
          </Link>
          <p className="mt-3 max-w-xs text-sm text-ink-foreground/70">
            CarTyres.ng helps drivers in Nigeria find and compare the right replacement tyres for their vehicles.
          </p>
        </div>

        <div>
          <div className="eyebrow">Shop</div>
          <ul className="mt-3 space-y-2 text-sm text-ink-foreground/70">
            <li><Link to="/tyres" className="hover:text-foreground">All tyres</Link></li>
            <li><Link to="/tyre-sizes" className="hover:text-foreground">Shop by size</Link></li>
            <li><Link to="/brands" className="hover:text-foreground">Brands</Link></li>
            <li><Link to="/vehicles" className="hover:text-foreground">Tyres by car</Link></li>
          </ul>
        </div>

        <div>
          <div className="eyebrow">Help me choose</div>
          <ul className="mt-3 space-y-2 text-sm text-ink-foreground/70">
            <li><Link to="/find/vehicle" className="hover:text-foreground">Find tyres for my car</Link></li>
            <li><Link to="/find/budget" className="hover:text-foreground">Shop by budget</Link></li>
            <li><Link to="/fitment" className="hover:text-foreground">Will this tyre fit?</Link></li>
            <li><Link to="/assistant" className="hover:text-foreground">Ask the tyre assistant</Link></li>
          </ul>
        </div>

        <div>
          <div className="eyebrow">Company</div>
          <ul className="mt-3 space-y-2 text-sm text-ink-foreground/70">
            {companyLinks.map((item) => <li key={item.to}><Link to={item.to} className="hover:text-ink-foreground">{item.label}</Link></li>)}
          </ul>
        </div>

        <div>
          <div className="eyebrow">Good to know</div>
          <ul className="mt-3 space-y-2 text-sm text-ink-foreground/70">
            <li>Prices are in naira and shown as a range where fitting and size options vary.</li>
            <li>Independent retailer offers are shown separately from our catalogue.</li>
            <li>Always confirm your size on the tyre sidewall or door frame sticker.</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/15 py-5 text-center text-xs text-ink-foreground/60">
        &copy; {new Date().getFullYear()} CarTyres.ng
      </div>
    </footer>
  );
}
