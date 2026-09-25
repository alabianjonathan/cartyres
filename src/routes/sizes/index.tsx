import { createFileRoute, Link } from "@tanstack/react-router";
import { listSizes } from "@/lib/catalogue.functions";

export const Route = createFileRoute("/sizes/")({
  loader: () => listSizes(),
  head: () => ({
    meta: [
      { title: "Shop tyres by size | CarTyres.ng" },
      {
        name: "description",
        content:
          "Every tyre size we stock in Nigeria, from 13-inch to 20-inch rims. Pick your size and compare prices.",
      },
      { property: "og:title", content: "Shop tyres by size | CarTyres.ng" },
      { property: "og:description", content: "Pick your tyre size and compare real naira prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SizesIndex,
});

function SizesIndex() {
  const sizes = Route.useLoaderData();
  const byRim = sizes.reduce<Record<number, typeof sizes>>((acc, size) => {
    (acc[size.rim_diameter] ??= []).push(size);
    return acc;
  }, {});

  return (
    <div className="container-page py-10">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Sizes
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">Shop by tyre size</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Your size is printed on the tyre sidewall, for example 205/55 R16.
      </p>

      <div className="mt-8 space-y-8">
        {Object.entries(byRim).map(([rim, group]) => (
          <div key={rim}>
            <h2 className="font-display text-lg font-bold">R{rim} rims</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {group.map((size) => (
                <Link
                  key={size.slug}
                  to="/car-tyres/$size"
                  params={{ size: size.slug }}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
                >
                  {size.display_name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
