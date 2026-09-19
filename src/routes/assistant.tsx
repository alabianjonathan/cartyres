import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { recommendTyres } from "@/lib/ai.functions";
import { getFinderData } from "@/lib/catalogue.functions";
import { ProductCard } from "@/components/product-card";
import { VehiclePicker } from "@/components/vehicle-picker";
import { useStore } from "@/lib/store";

type Search = { q?: string };

const EXAMPLES = [
  "I drive a 2020 Toyota Camry and have \u20a6250,000. What tyres should I buy?",
  "My Corolla tyres are worn and I drive Lagos to Ibadan every week.",
  "I just bought a Lexus RX 350. What should I put on it?",
  "Cheapest safe tyres for a Honda Accord.",
];

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>): Search =>
    typeof search['q'] === "string" ? { q: search['q'] } : {},
  loader: () => getFinderData(),
  head: () => ({
    meta: [
      { title: "Ask the tyre assistant | CarTyres.ng" },
      {
        name: "description",
        content:
          "Describe your car, budget and driving, and get tyre recommendations drawn only from tyres we actually stock.",
      },
      { property: "og:title", content: "Ask the tyre assistant | CarTyres.ng" },
      { property: "og:description", content: "Tyre advice based only on real stock and real prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  const { makes } = Route.useLoaderData();
  const search = Route.useSearch();
  const { vehicle: saved } = useStore();
  const [prompt, setPrompt] = useState(search.q ?? "");
  const [vehicle, setVehicle] = useState({
    makeSlug: saved?.makeSlug ?? "",
    modelSlug: saved?.modelSlug ?? "",
  });

  const recommend = useServerFn(recommendTyres);
  const mutation = useMutation({
    mutationFn: (message: string) =>
      recommend({
        data: {
          prompt: message,
          makeSlug: vehicle.makeSlug || undefined,
          modelSlug: vehicle.modelSlug || undefined,
          quantity: 4,
        },
      }),
  });

  useEffect(() => {
    if (search.q) mutation.mutate(search.q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.q]);

  const result = mutation.data;

  return (
    <div className="container-page max-w-3xl py-12">
      <nav className="text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> / Assistant
      </nav>
      <h1 className="mt-2 flex items-center gap-2 font-display text-3xl font-extrabold">
        <Sparkles className="h-6 w-6 text-primary" /> Tyre assistant
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Tell us about your car, your budget and how you drive. Every recommendation comes from tyres
        we have in stock — nothing invented.
      </p>

      <div className="mt-6 rounded-2xl border border-border p-5">
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={3}
          placeholder={"I drive a 2020 Toyota Camry and have \u20a6250,000. What tyres should I buy?"}
          className="w-full resize-none rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <div className="mt-4 eyebrow">Your car (helps a lot)</div>
        <div className="mt-2">
          <VehiclePicker
            makes={makes}
            makeSlug={vehicle.makeSlug}
            modelSlug={vehicle.modelSlug}
            onChange={(next) => setVehicle({ makeSlug: next.makeSlug, modelSlug: next.modelSlug })}
            withYear={false}
          />
        </div>
        <button
          type="button"
          onClick={() => prompt.trim() && mutation.mutate(prompt.trim())}
          disabled={mutation.isPending}
          className="mt-4 h-12 w-full rounded-lg bg-primary text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {mutation.isPending ? "Looking through our stock…" : "Get recommendations"}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setPrompt(example);
              mutation.mutate(example);
            }}
            className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary hover:text-foreground"
          >
            {example}
          </button>
        ))}
      </div>

      {result ? (
        <div className="mt-8">
          <div className="rounded-xl border border-border bg-accent/40 p-5 text-sm">{result.answer}</div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
        </div>
      ) : null}
    </div>
  );
}
