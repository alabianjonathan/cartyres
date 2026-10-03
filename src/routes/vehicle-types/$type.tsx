import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Search } from "lucide-react";
import { getVehicleTypePage } from "@/lib/catalogue.functions";
import { ListPagination, useListPagination } from "@/components/list-pagination";

const PAGE_SIZE = 24;
const ORIGIN = "https://cartyres.ng";

export const Route = createFileRoute("/vehicle-types/$type")({
  loader: async ({ params }) => {
    const data = await getVehicleTypePage({ data: { typeSlug: params.type } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Vehicle type not found | CarTyres.ng" }, { name: "robots", content: "noindex" }] };
    }
    const { type } = loaderData;
    const title = `${type.name} Tyres in Nigeria | Sizes, Prices & Models | CarTyres.ng`;
    const description = `${type.description} Browse ${loaderData.models.length} ${type.plural.toLowerCase()} with recorded tyre sizes, prices and matching tyres in Nigeria.`;
    const canonical = `${ORIGIN}/vehicle-types/${type.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                name: `${type.name} Tyres in Nigeria`,
                description,
                url: canonical,
                inLanguage: "en-NG",
                isPartOf: { "@type": "WebSite", name: "CarTyres.ng", url: ORIGIN },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: ORIGIN },
                  { "@type": "ListItem", position: 2, name: "Vehicle types", item: `${ORIGIN}/vehicle-types` },
                  { "@type": "ListItem", position: 3, name: `${type.name} Tyres`, item: canonical },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  component: VehicleTypePage,
});

function VehicleTypePage() {
  const { type, models } = Route.useLoaderData();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return models;
    return models.filter(
      (model) =>
        model.modelName.toLowerCase().includes(needle) || model.makeName.toLowerCase().includes(needle),
    );
  }, [models, query]);

  const pagination = useListPagination(filtered, PAGE_SIZE);
  useEffect(() => pagination.goToPage(1), [query]);

  const verifiedCount = models.filter((model) => model.sizes.length > 0).length;

  return (
    <div>
      <section className="border-b border-border bg-card py-10 sm:py-14">
        <div className="container-page">
          <nav className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
            <Link to="/vehicle-types" className="hover:text-foreground">Vehicle types</Link> / {type.name}
          </nav>
          <div className="eyebrow mt-6 text-primary">Shop by vehicle type</div>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-extrabold sm:text-4xl">
            {type.name} Tyres in Nigeria
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{type.description}</p>

          <div className="mt-6 grid max-w-xl grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="font-display text-2xl font-extrabold">{models.length}</div>
              <div className="text-xs text-muted-foreground">{type.plural} listed</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="font-display text-2xl font-extrabold">{verifiedCount}</div>
              <div className="text-xs text-muted-foreground">with verified sizes</div>
            </div>
          </div>

          <label className="relative mt-6 block max-w-xl">
            <span className="sr-only">Search {type.plural}</span>
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${type.plural.toLowerCase()} by make or model…`}
              className="h-12 w-full rounded-lg border border-input bg-background pl-12 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-sm text-muted-foreground">
          <span>{filtered.length.toLocaleString()} {type.plural.toLowerCase()}</span>
          <span>Page {pagination.page} of {pagination.pageCount}</span>
        </div>

        {filtered.length ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pagination.visible.map((model) => (
              <Link
                key={`${model.makeSlug}-${model.modelSlug}`}
                to="/tyres/$make/$model/{-$year}"
                params={{ make: model.makeSlug, model: model.modelSlug, year: undefined }}
                className="group flex min-h-24 items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:shadow-md"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base">
                    {model.makeName} {model.modelName}
                  </span>
                  {model.sizes.length ? (
                    <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-success">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {model.sizes.length} recorded size{model.sizes.length === 1 ? "" : "s"} —{" "}
                      {model.sizes.slice(0, 2).map((size) => size.displayName).join(", ")}
                      {model.sizes.length > 2 ? "…" : ""}
                    </span>
                  ) : (
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Check the size on your tyre sidewall
                    </span>
                  )}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No {type.name.toLowerCase()} matches “{query}”.
          </div>
        )}

        <ListPagination
          {...pagination}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          label={`${type.name} directory`}
          onPageChange={pagination.goToPage}
        />

        <div className="mt-10 rounded-xl border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
          Only fit the tyre size recorded for your exact model and year. If your {type.name.toLowerCase()} has no
          recorded sizes yet, check the tyre sidewall or the sticker inside the driver's door, then{" "}
          <Link to="/tyre-sizes" className="font-semibold text-primary hover:underline">
            shop by tyre size
          </Link>
          .
        </div>
      </section>
    </div>
  );
}
