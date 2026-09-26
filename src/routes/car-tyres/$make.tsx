import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Car, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { getVehicleMakePage } from "@/lib/catalogue.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/car-tyres/$make")({
  loader: async ({ params }) => {
    const data = await getVehicleMakePage({ data: { makeSlug: params.make } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const name = loaderData?.make.name ?? "Car";
    return { meta: [
      { title: `${name} tyre sizes and models in Nigeria | CarTyres.ng` },
      { name: "description", content: `Browse ${name} models, check recorded tyre sizes, and shop matching tyres in Nigeria.` },
      { property: "og:title", content: `${name} tyres by model | CarTyres.ng` },
      { property: "og:description", content: `Choose your ${name} model to see verified tyre sizes and available tyres.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  component: VehicleMakePage,
});

function VehicleMakePage() {
  const { make, models } = Route.useLoaderData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 48;
  const filtered = useMemo(() => models.filter((model) => model.name.toLowerCase().includes(query.trim().toLowerCase())), [models, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const verifiedModels = models.filter((model) => model.sizes.length > 0);
  const uniqueSizes = new Set(models.flatMap((model) => model.sizes.map((size) => size.slug))).size;

  useEffect(() => setPage(1), [query]);

  const openModel = () => {
    if (!selectedModel) return;
    navigate({ to: "/car-tyres/$make/$model/{-$year}", params: { make: make.slug, model: selectedModel, year: undefined } });
  };

  const goToPage = (nextPage: number) => {
    setPage(Math.min(Math.max(nextPage, 1), pageCount));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <section className="border-b border-border bg-card py-8 sm:py-12">
        <div className="container-page">
          <nav className="text-xs text-muted-foreground"><Link to="/">Home</Link> / <Link to="/vehicles">Tyres by car</Link> / {make.name}</nav>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-start">
            <div>
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-3xl text-ink-foreground">{make.name.charAt(0)}</div>
                <div><div className="eyebrow text-primary">Vehicle tyre guide</div><h1 className="mt-1 font-display text-4xl sm:text-5xl">{make.name} Tyres</h1></div>
              </div>
              <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">Choose your {make.name} model to see tyre sizes recorded in our database and matching tyres currently listed.</p>
              <div className="mt-7 grid grid-cols-3 gap-3">
                <div className="border-t-2 border-primary bg-muted/60 p-4"><div className="text-xs font-bold uppercase text-muted-foreground">Models</div><div className="mt-2 font-display text-2xl">{models.length}</div></div>
                <div className="border-t-2 border-primary bg-muted/60 p-4"><div className="text-xs font-bold uppercase text-muted-foreground">Verified</div><div className="mt-2 font-display text-2xl">{verifiedModels.length}</div></div>
                <div className="border-t-2 border-primary bg-muted/60 p-4"><div className="text-xs font-bold uppercase text-muted-foreground">Tyre sizes</div><div className="mt-2 font-display text-2xl">{uniqueSizes}</div></div>
              </div>
            </div>
            <div className="border border-border bg-background p-5 sm:p-7">
              <div className="eyebrow text-primary">Vehicle finder</div>
              <h2 className="mt-2 font-display text-xl">Find your {make.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Select a model to see its recorded tyre sizes.</p>
              <label className="mt-5 block text-xs font-bold uppercase text-muted-foreground" htmlFor="make-model">Model</label>
              <select id="make-model" value={selectedModel} onChange={(event) => setSelectedModel(event.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                <option value="">Select model</option>
                {models.map((model) => <option key={model.slug} value={model.slug}>{model.name}{model.sizes.length ? ` — ${model.sizes.length} verified size${model.sizes.length === 1 ? "" : "s"}` : ""}</option>)}
              </select>
              <Button type="button" className="mt-4 h-11 w-full" disabled={!selectedModel} onClick={openModel}>View model tyre sizes <ArrowRight /></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><div className="eyebrow text-primary">{models.length} models</div><h2 className="mt-2 font-display text-2xl">{make.name} models and tyre sizes</h2></div>
          <label className="relative block w-full sm:max-w-sm"><span className="sr-only">Search {make.name} models</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${make.name} models`} className="h-11 w-full rounded-md border border-input bg-card pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {paginated.map((model) => (
            <Link key={model.slug} to="/car-tyres/$make/$model/{-$year}" params={{ make: make.slug, model: model.slug, year: undefined }} className="group flex min-h-28 items-center justify-between rounded-lg border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:shadow-md">
              <span><span className="block font-display text-sm">{make.name} {model.name}</span>{model.sizes.length ? <><span className="mt-2 flex items-center gap-1 text-xs font-semibold text-success"><BadgeCheck className="h-3.5 w-3.5" />{model.sizes.length} verified size{model.sizes.length === 1 ? "" : "s"}</span><span className="mt-1 block text-xs text-muted-foreground">{model.sizes.slice(0, 2).map((size) => size.displayName).join(" · ")}</span></> : <span className="mt-2 block text-xs text-muted-foreground">Check size on your vehicle</span>}</span>
              <Car className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:text-primary" />
            </Link>
          ))}
        </div>
        {!filtered.length ? <div className="mt-6 border border-border bg-card p-8 text-center text-sm text-muted-foreground">No {make.name} model matches “{query}”.</div> : null}
        {filtered.length > pageSize ? <nav className="mt-8 flex items-center justify-center gap-2 border-t border-border pt-8" aria-label={`${make.name} model pages`}><Button type="button" variant="outline" size="icon" disabled={page === 1} onClick={() => goToPage(page - 1)} aria-label="Previous page"><ChevronLeft /></Button><span className="px-3 text-sm text-muted-foreground">Page {page} of {pageCount}</span><Button type="button" variant="outline" size="icon" disabled={page === pageCount} onClick={() => goToPage(page + 1)} aria-label="Next page"><ChevronRight /></Button></nav> : null}
      </section>
    </div>
  );
}