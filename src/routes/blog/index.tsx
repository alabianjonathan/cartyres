import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/data/blog-posts";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Tyre Guides for Popular Cars in Nigeria | CarTyres.ng Blog" },
      { name: "description", content: "Model-by-model tyre guides for Nigeria's most popular cars and SUVs: factory sizes for every generation, the 5 best brands and live naira prices." },
      { property: "og:title", content: "Tyre Guides for Popular Cars in Nigeria" },
      { property: "og:description", content: "Best tyre brands, sizes by generation and live prices for Camry, Corolla, Accord, RX 350, RAV4 and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://cartyres.ng/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <div>
      <section className="border-b border-border bg-card py-10 sm:py-14">
        <div className="container-page">
          <nav className="text-xs text-muted-foreground"><Link to="/" className="hover:text-foreground">Home</Link> / Blog</nav>
          <div className="eyebrow mt-6 text-primary">Tyre guides</div>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-extrabold sm:text-4xl">Best tyres for Nigeria's most popular cars</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Factory tyre sizes for every generation, the five brands we recommend, and live prices from our catalogue.</p>
        </div>
      </section>
      <section className="container-page grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {BLOG_POSTS.map((p) => (
          <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary">
            <img src={p.image.url} alt={p.image.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <div className="p-5">
              <div className="eyebrow text-primary">{p.bodyType === "suv" ? "SUV" : "Sedan"} guide</div>
              <h2 className="mt-1 font-display text-lg font-bold">Top 5 best tyres for the {p.make} {p.model}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.intro}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Read guide <ArrowRight className="h-4 w-4" /></span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
