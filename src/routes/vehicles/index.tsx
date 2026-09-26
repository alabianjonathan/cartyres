import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Car, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { listVehiclePages } from "@/lib/catalogue.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/vehicles/")({
  loader: () => listVehiclePages(),
  head: () => ({
    meta: [
      { title: "Tyres by car make in Nigeria | CarTyres.ng" },
      { name: "description", content: "Choose your car make, then select its model to find recorded tyre sizes and matching tyres in Nigeria." },
      { property: "og:title", content: "Shop tyres by car make in Nigeria" },
      { property: "og:description", content: "Choose a car make, then find your model and its recorded tyre sizes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VehiclesIndex,
});

const priorityMakes = ["toyota", "lexus", "mercedes-benz", "honda", "hyundai"];
const directoryFilters: Array<{ value: "all" | "verified" | "chinese"; label: string }> = [
  { value: "all", label: "All makes" },
  { value: "verified", label: "With verified sizes" },
  { value: "chinese", label: "Chinese makes" },
];
const chineseMakes = new Set([
  "baic", "baojun", "bestune", "brilliance", "byd", "changan", "chery", "dongfeng", "exeed", "faw",
  "foton", "gac", "geely", "great-wall", "haval", "hongqi", "jac", "jaecoo", "jetour", "leapmotor",
  "maxus", "mg", "nio", "omoda", "seres", "wuling", "xpeng", "zeekr", "zotye",
]);

function VehiclesIndex() {
  const pageSize = 24;
  const vehicles = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [directoryView, setDirectoryView] = useState<"all" | "verified" | "chinese">("all");
  const [page, setPage] = useState(1);

  const makes = useMemo(() => {
    const grouped = new Map<string, { slug: string; name: string; modelCount: number; verifiedModelCount: number; sizeCount: number }>();
    for (const vehicle of vehicles) {
      const current = grouped.get(vehicle.makeSlug) ?? {
        slug: vehicle.makeSlug,
        name: vehicle.makeName,
        modelCount: 0,
        verifiedModelCount: 0,
        sizeCount: 0,
      };
      current.modelCount += 1;
      if (vehicle.sizes.length) current.verifiedModelCount += 1;
      current.sizeCount += vehicle.sizes.length;
      grouped.set(vehicle.makeSlug, current);
    }
    return Array.from(grouped.values()).sort((a, b) => {
      const aPriority = priorityMakes.indexOf(a.slug);
      const bPriority = priorityMakes.indexOf(b.slug);
      const aRank = aPriority === -1 ? priorityMakes.length : aPriority;
      const bRank = bPriority === -1 ? priorityMakes.length : bPriority;
      return aRank !== bRank ? aRank - bRank : a.name.localeCompare(b.name);
    });
  }, [vehicles]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return makes.filter((make) => {
      const matchesSearch = !needle || make.name.toLowerCase().includes(needle);
      const matchesView = directoryView === "all"
        || (directoryView === "verified" && make.verifiedModelCount > 0)
        || (directoryView === "chinese" && chineseMakes.has(make.slug));
      return matchesSearch && matchesView;
    });
  }, [directoryView, makes, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => setPage(1), [directoryView, query]);

  const goToPage = (nextPage: number) => {
    setPage(Math.min(Math.max(nextPage, 1), pageCount));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <section className="border-b border-border bg-card py-10 sm:py-14">
        <div className="container-page">
          <nav className="text-xs text-muted-foreground"><Link to="/" className="hover:text-foreground">Home</Link> / Cars</nav>
          <div className="eyebrow mt-6 text-primary">Vehicle tyre guide</div>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-extrabold sm:text-4xl">Shop tyres by car make</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Choose your car brand first. You’ll see its models and recorded tyre sizes on the next page.</p>
          <label className="relative mt-6 block max-w-xl">
            <span className="sr-only">Search car makes</span>
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Toyota, Lexus, Honda…" className="h-12 w-full rounded-lg border border-input bg-background pl-12 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter car makes">
            {directoryFilters.map(({ value, label }) => (
              <Button key={value} type="button" size="sm" variant={directoryView === value ? "default" : "outline"} onClick={() => setDirectoryView(value)}>{label}</Button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-sm text-muted-foreground">
          <span>{filtered.length.toLocaleString()} vehicle makes</span>
          <span>Page {page} of {pageCount}</span>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {paginated.map((make) => (
            <Link key={make.slug} to="/car-tyres/$size" params={{ size: make.slug }} className="group flex min-h-28 items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:shadow-md">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted font-display text-xl text-foreground">{make.name.charAt(0)}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-base">{make.name} Tyres</span>
                <span className="mt-1 block text-xs text-muted-foreground">{make.modelCount} model{make.modelCount === 1 ? "" : "s"}</span>
                {make.verifiedModelCount ? <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-success"><BadgeCheck className="h-3.5 w-3.5" />{make.verifiedModelCount} with verified sizes</span> : null}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
        {!filtered.length ? <div className="mt-6 rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">No car make matches “{query}”.</div> : null}
        {filtered.length > pageSize ? (
          <nav className="mt-8 flex items-center justify-center gap-2 border-t border-border pt-8" aria-label="Car make directory pages">
            <Button type="button" variant="outline" size="icon" onClick={() => goToPage(page - 1)} disabled={page === 1} aria-label="Previous page"><ChevronLeft /></Button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).filter((number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1).map((number, index, visible) => (
              <span key={number} className="flex items-center gap-2">
                {index > 0 && number - (visible[index - 1] ?? number) > 1 ? <span className="px-1 text-muted-foreground">…</span> : null}
                <Button type="button" variant={page === number ? "default" : "outline"} size="icon" onClick={() => goToPage(number)} aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined}>{number}</Button>
              </span>
            ))}
            <Button type="button" variant="outline" size="icon" onClick={() => goToPage(page + 1)} disabled={page === pageCount} aria-label="Next page"><ChevronRight /></Button>
          </nav>
        ) : null}
      </section>
    </div>
  );
}