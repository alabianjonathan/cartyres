import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";

export const companyLinks = [
  { to: "/about", label: "About us" },
  { to: "/contact", label: "Contact us" },
  { to: "/faq", label: "FAQ" },
  { to: "/shipping-delivery", label: "Shipping & delivery" },
  { to: "/returns", label: "Return policy" },
  { to: "/terms", label: "Terms of service" },
  { to: "/privacy", label: "Privacy policy" },
] as const;

export function companyHead(title: string, description: string, path: string) {
  const fullTitle = `${title} | CarTyres.ng`;
  const url = `https://cartyres.ng${path}`;
  const pageType = path === "/about" ? "AboutPage" : path === "/contact" ? "ContactPage" : "WebPage";
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": pageType,
            "@id": `${url}#webpage`,
            url,
            name: fullTitle,
            description,
            inLanguage: "en-NG",
            isPartOf: { "@type": "WebSite", "@id": "https://cartyres.ng/#website", name: "CarTyres.ng", url: "https://cartyres.ng/" },
            breadcrumb: { "@id": `${url}#breadcrumb` },
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${url}#breadcrumb`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://cartyres.ng/" },
              { "@type": "ListItem", position: 2, name: title, item: url },
            ],
          },
        ],
      }),
    }],
  };
}

export function CompanyPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <div className="border-b border-border bg-muted/40">
        <div className="container-page py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary">Home</Link><ChevronRight className="h-3 w-3" /><span>Company</span><ChevronRight className="h-3 w-3" /><span className="text-foreground">{title}</span>
          </nav>
          <div className="eyebrow mt-9 text-primary">CarTyres.ng / Company</div>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">{intro}</p>
        </div>
      </div>
      <div className="container-page grid gap-12 py-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <nav aria-label="Company pages" className="lg:sticky lg:top-28 lg:h-fit">
          <div className="eyebrow mb-3">Company</div>
          <div className="flex flex-wrap gap-1 lg:flex-col">
            {companyLinks.map((item) => (
              <Link key={item.to} to={item.to} activeProps={{ className: "bg-accent text-accent-foreground font-bold" }} className="rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground">{item.label}</Link>
            ))}
          </div>
        </nav>
        <article className="min-w-0 max-w-3xl space-y-12 text-sm leading-7 text-foreground sm:text-base sm:leading-8">{children}</article>
      </div>
    </>
  );
}

export function CompanySection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-b border-border pb-10 last:border-0"><h2 className="mb-4 font-display text-xl font-bold sm:text-2xl">{title}</h2><div className="space-y-4 text-muted-foreground">{children}</div></section>;
}

export function CompanyNext({ to, children }: { to: (typeof companyLinks)[number]["to"] | "/tyres" | "/tyre-sizes" | "/fitment" | "/find/vehicle" | "/assistant"; children: ReactNode }) {
  return <Link to={to} className="inline-flex items-center gap-2 font-bold text-primary hover:underline">{children}<ArrowRight className="h-4 w-4" /></Link>;
}