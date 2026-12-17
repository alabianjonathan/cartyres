import { createServerFn } from "@tanstack/react-start";
import { publicDb } from "./supabase-public.server";
import { PRODUCT_SELECT, type ProductRow } from "./catalogue.types";
import { isTokunbo, rankProducts, sortPrice } from "./product-ranking";
import { priceLabel, publicPrice } from "./pricing";

export type RecommendInput = {
  prompt: string;
  makeSlug?: string | undefined;
  modelSlug?: string | undefined;
  sizeSlug?: string | undefined;
  budgetTotal?: number | undefined;
  quantity?: number | undefined;
  priorities?: string[] | undefined;
};

export type Recommendation = {
  answer: string;
  picks: { slug: string; reason: string; label: string }[];
  products: ProductRow[];
  warning?: string;
};

const SYSTEM_PROMPT = `You are the tyre advisor for CarTyres.ng, a Nigerian tyre shop.

Hard rules:
- You may ONLY recommend tyres from the CANDIDATES list given to you. Never invent a brand, model, size, price, stock level, discount, review or specification.
- If no candidate suits the shopper, say so plainly and suggest what they could change (budget, size, brand).
- Prices are in Nigerian naira and are per single tyre, quoted as a range.
- Never claim a tyre fits a car unless the candidate data says so.
- CarTyres.ng sells brand-new tyres only. If the shopper asks for Tokunbo or used tyres, explain politely that only brand-new tyres are sold.
- Every order carries a minimum of 2 tyres. If a shopper wants a single tyre, explain the minimum politely and suggest pairing it with a second tyre on the same axle.
- Do not mention any other shop, supplier or website.
- Be brief, warm and practical. Nigerian road conditions matter: potholes, heat, long highway trips, heavy traffic.

Return ONLY JSON of this shape:
{"answer":"2-4 short sentences addressed to the shopper","picks":[{"slug":"candidate-slug","label":"Best value","reason":"one sentence"}]}
Use at most 3 picks, ordered best first. picks may be an empty array.`;

/**
 * Reads a vehicle, size and budget out of free text, matching only against
 * vehicles and sizes that exist in our data.
 */
async function enrichFromPrompt(input: RecommendInput): Promise<RecommendInput> {
  const text = input.prompt.toLowerCase();
  const enriched: RecommendInput = { ...input };
  const db = publicDb();

  if (!enriched.makeSlug || !enriched.modelSlug) {
    const { data: models } = await db
      .from("vehicle_models")
      .select("slug,name,vehicle_makes(slug,name)");
    for (const row of models ?? []) {
      const make = (row as unknown as { vehicle_makes: { slug: string; name: string } }).vehicle_makes;
      const modelName = (row as { name: string }).name.toLowerCase();
      if (text.includes(modelName) && modelName.length > 2) {
        enriched.makeSlug = make.slug;
        enriched.modelSlug = (row as { slug: string }).slug;
        break;
      }
    }
  }

  if (!enriched.sizeSlug) {
    const match = /(\d{3})\s*\/\s*(\d{2})\s*r\s*(\d{2})/.exec(text);
    if (match) enriched.sizeSlug = `${match[1]}-${match[2]}-r${match[3]}`;
  }

  if (!enriched.budgetTotal) {
    const money = /(?:\u20a6|ngn|naira|n)?\s*([\d][\d,\.]{2,})\s*(k|thousand)?/i.exec(input.prompt);
    if (money?.[1]) {
      let amount = Number(money[1].replace(/[,\s]/g, ""));
      if (money[2]) amount *= 1000;
      if (amount >= 10000 && amount <= 20000000) enriched.budgetTotal = amount;
    }
  }

  return enriched;
}

async function candidateProducts(input: RecommendInput) {
  const db = publicDb();
  let sizeSlugs: string[] = [];

  if (input.sizeSlug) sizeSlugs = [input.sizeSlug];
  else if (input.makeSlug && input.modelSlug) {
    const { data: make } = await db.from("vehicle_makes").select("id").eq("slug", input.makeSlug).maybeSingle();
    if (make) {
      const { data: model } = await db
        .from("vehicle_models")
        .select("id")
        .eq("make_id", make.id)
        .eq("slug", input.modelSlug)
        .maybeSingle();
      if (model) {
        const { data: fitment } = await db
          .from("vehicle_fitment")
          .select("tyre_sizes(slug)")
          .eq("model_id", model.id);
        sizeSlugs = (fitment ?? []).map(
          (row) => (row as unknown as { tyre_sizes: { slug: string } }).tyre_sizes.slug,
        );
      }
    }
  }

  let query = db.from("products").select(PRODUCT_SELECT).order("name");

  if (sizeSlugs.length) {
    const { data: sizes } = await db.from("tyre_sizes").select("id").in("slug", sizeSlugs);
    query = query.in("size_id", (sizes ?? []).map((size) => size.id));
  }

  const perTyreBudget =
    input.budgetTotal && input.quantity ? input.budgetTotal / input.quantity : undefined;
  const { data } = await query.limit(300);
  let rows = (data ?? []) as unknown as ProductRow[];
  if (perTyreBudget) rows = rows.filter((p) => sortPrice(p) <= perTyreBudget);
  return rankProducts(rows).slice(0, 40);
}

export const recommendTyres = createServerFn({ method: "POST" })
  .inputValidator((data: RecommendInput) => ({
    prompt: String(data?.prompt ?? "").slice(0, 600),
    makeSlug: data?.makeSlug,
    modelSlug: data?.modelSlug,
    sizeSlug: data?.sizeSlug,
    budgetTotal: data?.budgetTotal,
    quantity: data?.quantity ?? 4,
    priorities: data?.priorities ?? [],
  }))
  .handler(async ({ data }): Promise<Recommendation> => {
    const enriched = await enrichFromPrompt(data);
    const products = await candidateProducts(enriched);

    if (!products.length) {
      return {
        answer:
          "We don't have anything in stock that matches that. Try raising your budget, or tell us your tyre size so we can look again.",
        picks: [],
        products: [],
      };
    }

    const candidates = products.map((product) => ({
      slug: product.slug,
      brand: product.brand.name,
      size: product.size.display_name,
      tier: product.tier,
      condition: isTokunbo(product) ? "Tokunbo" : "Brand new",
      origin: product.origin,
      warranty: product.warranty,
      price: priceLabel(publicPrice(product)),
      strengths: product.tags,
    }));

    const context = [
      enriched.makeSlug && enriched.modelSlug
        ? `Vehicle: ${enriched.makeSlug} ${enriched.modelSlug} (the candidate sizes below are already filtered to sizes recorded for this car)`
        : "Vehicle: not identified. The candidates are not filtered to any car, so tell the shopper to confirm their tyre size.",
      enriched.sizeSlug ? `Tyre size: ${enriched.sizeSlug}` : null,
      enriched.budgetTotal
        ? `Total budget: NGN ${enriched.budgetTotal} for ${enriched.quantity} tyres`
        : null,
      enriched.priorities?.length ? `Priorities: ${enriched.priorities.join(", ")}` : null,
      `Shopper said: ${enriched.prompt || "(no message)"}`,
      `CANDIDATES: ${JSON.stringify(candidates)}`,
    ]
      .filter(Boolean)
      .join("\n");

    const response = await fetch(process.env["AI_ENDPOINT"] || "https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env["AI_ENDPOINT"] ? process.env["AI_API_KEY"] : process.env["LOVABLE_API_KEY"]}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env["AI_MODEL"] || "google/gemini-3.8-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: context },
        ],
      }),
    });

    if (!response.ok) {
      return {
        answer:
          "Our assistant is busy right now, but here are the closest matches we have in stock, cheapest first.",
        picks: [],
        products: products.slice(0, 6),
        warning: response.status === 429 ? "rate-limited" : "unavailable",
      };
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = payload.choices?.[0]?.message?.content ?? "";
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);

    let parsed: { answer?: string; picks?: { slug: string; reason: string; label?: string }[] } = {};
    try {
      parsed = JSON.parse(json);
    } catch {
      parsed = {};
    }

    const bySlug = new Map(products.map((product) => [product.slug, product]));
    // Anything the model names that is not a real listing is dropped.
    const modelPicks = (parsed.picks ?? [])
      .filter((pick) => bySlug.has(pick.slug))
      .sort((a, b) => {
        const productA = bySlug.get(a.slug);
        const productB = bySlug.get(b.slug);
        if (!productA || !productB) return 0;
        return Number(isTokunbo(productA)) - Number(isTokunbo(productB));
      })
      .slice(0, 3)
      .map((pick) => ({
        slug: pick.slug,
        reason: String(pick.reason ?? "").slice(0, 300),
        label: String(pick.label ?? "Recommended").slice(0, 40),
      }));

    const askedForTokunbo = /\b(tokunbo|used|second[ -]?hand)\b/i.test(enriched.prompt);
    const newProducts = products.filter((product) => !isTokunbo(product));
    let picks = modelPicks;

    if (!askedForTokunbo && newProducts.length) {
      const newPicks = modelPicks.filter((pick) => {
        const product = bySlug.get(pick.slug);
        return product ? !isTokunbo(product) : false;
      });
      const tokunboPick = modelPicks.find((pick) => {
        const product = bySlug.get(pick.slug);
        return product ? isTokunbo(product) : false;
      });
      const pickedSlugs = new Set(newPicks.map((pick) => pick.slug));
      const addedNew = newProducts
        .filter((product) => !pickedSlugs.has(product.slug))
        .slice(0, Math.max(0, 2 - newPicks.length))
        .map((product) => ({
          slug: product.slug,
          label: "Brand-new choice",
          reason: "A brand-new option from our current catalogue that matches the filters provided.",
        }));
      picks = [...newPicks, ...addedNew, ...(tokunboPick ? [tokunboPick] : [])].slice(0, 3);
    }

    return {
      answer:
        parsed.answer?.slice(0, 900) ||
        "Here are the closest options we have in stock for what you described.",
      picks,
      products: picks.length
        ? picks.flatMap((pick) => {
            const product = bySlug.get(pick.slug);
            return product ? [product] : [];
          })
        : products.slice(0, 6),
    };
  });
