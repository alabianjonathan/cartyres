import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-muted/40">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="font-display text-lg font-extrabold">
            CarTyres<span className="text-primary">.ng</span>
          </div>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Tyre shopping for Nigerian drivers. Real prices, real sizes, honest
            recommendations from our own stock list.
          </p>
        </div>

        <div>
          <div className="eyebrow">Shop</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/tyres" className="hover:text-foreground">All tyres</Link></li>
            <li><Link to="/sizes" className="hover:text-foreground">Shop by size</Link></li>
            <li><Link to="/brands" className="hover:text-foreground">Brands</Link></li>
            <li><Link to="/vehicles" className="hover:text-foreground">Tyres by car</Link></li>
          </ul>
        </div>

        <div>
          <div className="eyebrow">Help me choose</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/find/vehicle" className="hover:text-foreground">Find tyres for my car</Link></li>
            <li><Link to="/find/budget" className="hover:text-foreground">Shop by budget</Link></li>
            <li><Link to="/fitment" className="hover:text-foreground">Will this tyre fit?</Link></li>
            <li><Link to="/assistant" className="hover:text-foreground">Ask the tyre assistant</Link></li>
          </ul>
        </div>

        <div>
          <div className="eyebrow">Good to know</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Prices are in naira and shown as a range where fitting and size options vary.</li>
            <li>We only list tyres we actually stock.</li>
            <li>Always confirm your size on the tyre sidewall or door frame sticker.</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} CarTyres.ng
      </div>
    </footer>
  );
}
