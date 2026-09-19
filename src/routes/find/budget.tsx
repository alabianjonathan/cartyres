import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getFinderData } from "@/lib/catalogue.functions";
import { recommendTyres } from "@/lib/ai.functions";
import { VehiclePicker } from "@/components/vehicle-picker";
import { ProductCard } from "@/components/product-card";
import { naira } from "@/lib/format";
import { useStore } from "@/lib/store";

const PRIORITIES = [
  "Longest life",
  "Wet weather grip",
  "Quiet and comfortable",
  "Rough roads and potholes",
  "Highway driving",
  "Lowest price",
];

export const Route = createFileRoute("/find/budget")({
  loader: () => getFinderData(),
  head: () => ({
    meta: [
      { title: "Shop tyres by budget in Nigeria | CarTyres.ng" },
      {
        name: "description",
        content:
          "Tell us your total budget and how many tyres you need. We'll show what a full set really costs from our stock.",
      },
      { property: "og:title", content: "Shop tyres by budget | CarTyres.ng" },
      { property: "og:description", content: "See what your naira budget actually buys." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BudgetFinder,
});

function BudgetFinder() {
  const { makes, sizes } = Route.useLoaderData();
  const { vehicle: saved } = useStore();
  const [vehicle, setVehicle] = useState({
    makeSlug: saved?.makeSlug ?? "",
    modelSlug: saved?.modelSlug ?? "",
  });
  const [sizeSlug, setSizeSlug] = useState("");
  const [budget, setBudget] = useState(300000);
  const [quantity, setQuantity] = useState(4);
  const [priorities, setPriorities] = useState<string[]>([]);

  const recommend = useServerFn(recommendTyres);
  const mutation = useMutation({
    mutationFn: () =>
      recommend({
        data: {
          prompt: `I have a total budget of NGN ${budget} for ${quantity} tyres.`,
          makeSlug: vehicle.makeSlug || undefined,
          modelSlug: vehicle.modelSlug || undefined,
          sizeSlug: sizeSlug || undefined,
          budgetTotal: budget,
          quantity,
          priorities,
        },
      }),
  });

  const result = mutation.data;

  return (
    <div className="container-page py-12">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Shop by budget
      </nav>
      <h1 className="mt-2 font-display text-3xl font-extrabold">What can my budget buy?</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        We only ever show tyres we have in stock. If your budget doesn't reach, we'll say so.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="h-fit rounded-2xl border border-border p-5">
          <div className="eyebrow">Your car (optional)</div>
          <div className="mt-2">
            <VehiclePicker
              makes={makes}
              makeSlug={vehicle.makeSlug}
              modelSlug={vehicle.modelSlug}
              onChange={(next) => setVehicle({ makeSlug: next.makeSlug, modelSlug: next.modelSlug })}
              withYear={false}
            />
          </div>

          <div className="mt-5 eyebrow">Or your tyre size</div>
          <select
            value={sizeSlug}
            onChange={(event) => setSizeSlug(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border border-border bg-background px-3 text-sm"
          >
            <option value="">Any size</option>
            {sizes.map((size) => (
              <option key={size.slug} value={size.slug}>
                {size.display_name}
              </option>
            ))}
          </select>

          <div className="mt-5 eyebrow">Total budget</div>
          <input
            type="range"
            min={40000}
            max={1500000}
            step={10000}
            value={budget}
            onChange={(event) => setBudget(Number(event.target.value))}
            className="mt-3 w-full accent-primary"
          />
          <div className="font-display text-xl font-bold">{naira(budget)}</div>

          <div className="mt-5 eyebrow">How many tyres</div>
          <div className="mt-2 flex gap-2">
            {[1, 2, 4].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setQuantity(value)}
                className={`h-10 flex-1 rounded-lg border text-sm font-bold ${
                  quantity === value ? "border-primary bg-primary text-primary-foreground" : "border-border"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            That's {naira(Math.round(budget / quantity))} per tyre.
          </div>

          <div className="mt-5 eyebrow">What matters most</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRIORITIES.map((priority) => (
              <button
                key={priority}
                type="button"
                onClick={() =>
                  setPriorities((current) =>
                    current.includes(priority)
                      ? current.filter((item) => item !== priority)
                      : [...current, priority],
                  )
                }
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  priorities.includes(priority) ? "border-primary bg-accent text-accent-foreground" : "border-border"
                }`}
              >
                {priority}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="mt-6 h-12 w-full rounded-lg bg-primary text-sm font-bold text-primary-foreground disabled:opacity-60"
          >
            {mutation.isPending ? "Checking stock…" : "Show what fits my budget"}
          </button>
        </div>

        <div>
          {!result && !mutation.isPending ? (
            <p className="rounded-xl border border-dashed border-border p-8 text-sm text-muted-foreground">
              Set your budget on the left and we'll show what it actually buys.
            </p>
          ) : null}

          {result ? (
            <>
              <div className="rounded-xl border border-border bg-accent/40 p-5 text-sm">{result.answer}</div>
              {result.picks.length ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {result.products.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      {...(result.picks[index]
                        ? { note: `${result.picks[index]!.label}: ${result.picks[index]!.reason}` }
                        : {})}
                    />
                  ))}
                </div>
              ) : result.products.length ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {result.products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
