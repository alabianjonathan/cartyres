import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AlertTriangle, ExternalLink, ShoppingCart } from "lucide-react";
import { BLOG_POSTS, brandsFor, getBlogPost, sizeSlug } from "@/data/blog-posts";
import { getBlogPrices } from "@/lib/catalogue.functions";
import { naira } from "@/lib/format";
import { priceLabel, publicPrice } from "@/lib/pricing";
import { lowestPrice } from "@/lib/product-ranking";

const ORIGIN = "https://cartyres.ng";
const REVIEWED = "2026-11-22";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = getBlogPost(params.slug);
    if (!post) throw notFound();
    const sizes = [...new Set(post.generations.flatMap((g) => g.sizes))].map(sizeSlug);
    const prices = await getBlogPrices({ data: { sizes, brands: brandsFor(post).map((b) => b.slug) } });
    return { slug: post.slug, prices };
  },
  head: ({ params }) => {
    const post = getBlogPost(params.slug);
    if (!post) return { meta: [{ title: "Guide not found | CarTyres.ng" }, { name: "robots", content: "noindex" }] };
    const name = `${post.make} ${post.model}`;
    const title = `Top 5 Best Tyres for ${name} in Nigeria (2026) | Sizes & Prices`;
    const description = `The 5 best tyre brands for the ${name}, factory tyre sizes for every generation, live naira prices and where to buy in Nigeria.`;
    const url = `${ORIGIN}/blog/${post.slug}`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Article", headline: title, description, image: [post.image.url], datePublished: REVIEWED, dateModified: REVIEWED,
          author: { "@type": "Organization", name: "CarTyres.ng Editorial Team", url: `${ORIGIN}/about` },
          publisher: { "@type": "Organization", name: "CarTyres.ng", url: ORIGIN }, mainEntityOfPage: url, inLanguage: "en-NG" },
        { "@type": "FAQPage", mainEntity: post.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: ORIGIN },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${ORIGIN}/blog` },
          { "@type": "ListItem", position: 3, name, item: url } ] },
      ],
    };
    return {
      meta: [
        { title }, { name: "description", content: description },
        { property: "og:title", content: title }, { property: "og:description", content: description },
        { property: "og:type", content: "article" }, { property: "og:image", content: post.image.url },
        { name: "twitter:card", content: "summary_large_image" }, { name: "twitter:image", content: post.image.url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
    };
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug, prices } = Route.useLoaderData();
  const post = getBlogPost(slug)!;
  const brands = brandsFor(post);
  const name = `${post.make} ${post.model}`;
  const stocked = new Set(prices.sizes.map((s) => s.slug));
  const byBrand = (b: string) => prices.products.filter((p) => p.brand.slug === b);
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);

  return (
    <article className="container-page max-w-3xl py-8 sm:py-12">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / <Link to="/blog" className="hover:text-foreground">Blog</Link> / {name}
      </nav>
      <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">Top 5 best tyres for the {name} in Nigeria</h1>
      <p className="mt-3 text-sm text-muted-foreground">By the CarTyres.ng Editorial Team · Reviewed {new Date(REVIEWED).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })} · Prices update live from our catalogue</p>

      <figure className="mt-6">
        <img src={post.image.url} alt={post.image.alt} className="w-full rounded-xl object-cover" />
        <figcaption className="mt-2 text-xs text-muted-foreground">{post.image.alt}. Photo: <a href={post.image.page} target="_blank" rel="noopener noreferrer" className="underline">Wikimedia Commons</a> (free licence).</figcaption>
      </figure>

      <div className="prose-blog mt-8 space-y-5 leading-relaxed">
        <p>{post.intro}</p>
        <p>In this guide we cover the factory tyre sizes for each {name} generation, our five recommended brands and why, current prices in naira, and practical tips for Nigerian roads and weather. {post.driving}</p>

        <div className="rounded-xl border border-border bg-muted p-5">
          <h2 className="font-display text-lg font-bold">Quick answer</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {brands.map((b) => <li key={b.slug}><strong>{b.name}</strong> — {b.bestFor}</li>)}
          </ol>
        </div>

        <h2 className="pt-4 font-display text-2xl font-bold">{name} tyre sizes by generation</h2>
        <p>Tyre sizes depend on the generation, trim and wheel size. The table shows the most common factory sizes. Tap a size to see tyres and prices.</p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted"><tr><th className="p-3">Generation</th><th className="p-3">Years</th><th className="p-3">Common sizes</th></tr></thead>
            <tbody>
              {post.generations.map((g) => (
                <tr key={g.name} className="border-t border-border align-top">
                  <td className="p-3 font-semibold">{g.name}</td>
                  <td className="p-3">{g.years}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      {g.sizes.map((s) => stocked.has(sizeSlug(s))
                        ? <Link key={s} to="/car-tyres/$size" params={{ size: sizeSlug(s) }} className="rounded-md border border-border px-2 py-0.5 font-medium text-primary hover:border-primary">{s}</Link>
                        : <span key={s} className="rounded-md border border-border px-2 py-0.5">{s}</span>)}
                    </div>
                    {g.note && <p className="mt-1 text-xs text-muted-foreground">{g.note}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex gap-2 rounded-lg border border-border p-3 text-sm"><AlertTriangle className="h-5 w-5 shrink-0 text-primary" />Sizes vary by trim and market (US, GCC and Japanese imports differ). Always confirm the size printed on the sticker inside the driver's door or on your current tyres before buying.</p>

        <h2 className="pt-4 font-display text-2xl font-bold">The 5 best tyre brands for the {name}</h2>
        {brands.map((b, i) => {
          const items = byBrand(b.slug);
          const low = items[0];
          const lowest = lowestPrice(items);
          return (
            <section key={b.slug} className="rounded-xl border border-border p-5">
              <h3 className="font-display text-xl font-bold">{i + 1}. {b.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">Popular ranges: {b.lines}</p>
              <p className="mt-3">{b.why}</p>
              <p className="mt-2"><strong>Best for:</strong> {b.bestFor}</p>
              <p className="mt-1"><strong>Watch out:</strong> {b.watch}</p>
              {low ? (
                <div className="mt-4">
                  <p className="font-semibold">{b.name} options for {name} sizes{lowest ? ` — confirmed prices from ${naira(lowest)}` : ""}</p>
                  <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
                    {items.slice(0, 4).map((p) => (
                      <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                        <span>{p.name} <span className="text-muted-foreground">({p.size.display_name})</span></span>
                        <Link to="/products/$slug" params={{ slug: p.slug }} className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 font-semibold text-primary-foreground">
                          <ShoppingCart className="h-4 w-4" />{publicPrice(p).mode === "quote" ? "Request price" : `${priceLabel(publicPrice(p))} · Buy`}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">We don't currently list {b.name} in {name} sizes. <Link to="/brands/$brand" params={{ brand: b.slug }} className="text-primary underline">See all {b.name} tyres</Link>.</p>
              )}
            </section>
          );
        })}

        <h2 className="pt-4 font-display text-2xl font-bold">How to choose the right tyre for your {name}</h2>
        <h3 className="font-display text-lg font-bold">1. Read your tyre size correctly</h3>
        <p>A size such as 215/55 R17 means the tyre is 215 mm wide, its sidewall height is 55% of that width, and it fits a 17-inch rim. Next to it you'll see the load index and speed rating (for example 94V). Your new tyres should match or exceed both.</p>
        <h3 className="font-display text-lg font-bold">2. Check the manufacture date</h3>
        <p>Every tyre has a four-digit DOT code: "2425" means week 24 of 2025. Rubber ages even in storage, especially in Nigerian heat. Avoid tyres more than about two years old at purchase, and replace any tyre older than six years.</p>
        <h3 className="font-display text-lg font-bold">3. Why brand-new tyres</h3>
        <p>Used tyres may look cheaper, but you can't know how they were stored, repaired or aged. CarTyres.ng sells brand-new tyres only — for a {post.bodyType === "suv" ? "heavy SUV" : "family car"}, brand-new tyres are the safer choice — especially on the front axle.</p>
        <h3 className="font-display text-lg font-bold">4. Pressure and alignment</h3>
        <p>Use the pressure on the door placard, checked when tyres are cold. Low pressure causes heat build-up and blowouts on hot expressways. Get wheel alignment and balancing done whenever you fit new tyres — potholes knock alignment out quickly.</p>
        <h3 className="font-display text-lg font-bold">5. When to replace</h3>
        <p>Replace tyres at 3 mm of tread for good wet grip (the legal minimum in many countries is 1.6 mm), or sooner if you see cracks, bulges or uneven wear. Replace tyres in pairs on the same axle.</p>

        <h2 className="pt-4 font-display text-2xl font-bold">Frequently asked questions</h2>
        {post.faqs.map((f) => (
          <div key={f.q}><h3 className="font-display text-lg font-bold">{f.q}</h3><p className="mt-1">{f.a}</p></div>
        ))}

        <div className="rounded-xl bg-muted p-5">
          <h2 className="font-display text-lg font-bold">Find exact tyres for your {name}</h2>
          <p className="mt-1">See every recorded size and matching tyre for your model and year.</p>
          <Link to="/tyres/$make/$model/{-$year}" params={{ make: post.makeSlug, model: post.modelSlug }} className="mt-3 inline-flex rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Shop {name} tyres</Link>
        </div>

        <h2 className="pt-4 font-display text-xl font-bold">About this guide</h2>
        <p className="text-sm text-muted-foreground">Written by the CarTyres.ng editorial team. Generation years and sizes are drawn from manufacturer specifications and public model histories (see <a className="underline" href={`https://en.wikipedia.org/wiki/${encodeURIComponent(`${post.make}_${post.model.replace(" 350", "")}`.replace(/ /g, "_"))}`} target="_blank" rel="noopener noreferrer">{name} on Wikipedia <ExternalLink className="inline h-3 w-3" /></a>). Brand assessments reflect published independent tyre tests and common factory fitments. Prices are pulled live from our catalogue and may change. We don't accept payment from tyre brands for rankings.</p>

        <h2 className="pt-4 font-display text-xl font-bold">More tyre guides</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {others.map((o) => <li key={o.slug}><Link to="/blog/$slug" params={{ slug: o.slug }} className="text-primary underline">Best tyres for the {o.make} {o.model}</Link></li>)}
        </ul>
      </div>
    </article>
  );
}
