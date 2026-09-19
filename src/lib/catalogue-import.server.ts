import { supabaseAdmin } from "@/integrations/supabase/client.server";
import catalogue from "@/data/catalogue.json";

type RawProduct = {
  brand: string;
  size: string;
  tier: string;
  origin: string;
  warranty: string | null;
  price_min: number;
  price_max: number;
  source_url: string;
};

type RawFitment = { make: string; model: string; size: string; standard: boolean };

const KEYWORD_TAGS: Array<[string, string]> = [
  ["wet grip", "wet-weather"],
  ["braking", "wet-weather"],
  ["quiet", "quiet"],
  ["comfort", "comfort"],
  ["durab", "durable"],
  ["budget", "budget"],
  ["cheap", "budget"],
  ["afford", "budget"],
  ["value", "value"],
  ["tread life", "long-distance"],
  ["mileage", "long-distance"],
  ["rough road", "rough-road"],
  ["pothole", "rough-road"],
  ["highway", "highway"],
  ["traffic", "city"],
  ["city", "city"],
  ["fuel econom", "fuel-saving"],
  ["handling", "performance"],
  ["premium", "premium"],
];

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const titleCase = (value: string) =>
  value.length <= 3
    ? value.replace(/-/g, " ").toUpperCase()
    : value
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

function tagsFor(tier: string, description: string | null) {
  const text = (description ?? "").toLowerCase();
  const tags = new Set<string>();
  for (const [keyword, tag] of KEYWORD_TAGS) if (text.includes(keyword)) tags.add(tag);
  if (tier === "Premium") {
    tags.add("premium");
    tags.add("durable");
  }
  if (tier === "Mid-range") tags.add("value");
  if (tier === "Budget" || tier === "Tokunbo") tags.add("budget");
  return [...tags].sort();
}

/**
 * Re-runnable import of the public source catalogue into our database.
 * Everything in the app is served from these tables — never from hard-coded UI data.
 */
export async function importCatalogue() {
  const products = catalogue.products as RawProduct[];
  const fitment = catalogue.fitment as RawFitment[];
  const blurbs = catalogue.blurbs as Record<string, string | null>;
  const importedAt = new Date().toISOString();

  // Brands
  const brandMeta = new Map<string, RawProduct>();
  for (const p of products) if (!brandMeta.has(p.brand)) brandMeta.set(p.brand, p);
  const brandRows = [...brandMeta.values()].map((p) => ({
    name: p.brand,
    slug: slugify(p.brand),
    tier: p.tier,
    origin: p.origin,
    description: blurbs[slugify(p.brand)] ?? null,
    updated_at: importedAt,
  }));
  const { error: brandErr } = await supabaseAdmin
    .from("brands")
    .upsert(brandRows, { onConflict: "slug" });
  if (brandErr) throw new Error(`brands: ${brandErr.message}`);

  // Sizes
  const sizeRows = (catalogue.sizes as string[]).map((display) => {
    const [, width, aspect, rim] = /^(\d+)\/(\d+) R(\d+)$/.exec(display)!;
    return {
      width: Number(width),
      aspect_ratio: Number(aspect),
      rim_diameter: Number(rim),
      display_name: display,
      slug: display.replace("/", "-").replace(" ", "-").toLowerCase(),
    };
  });
  const { error: sizeErr } = await supabaseAdmin
    .from("tyre_sizes")
    .upsert(sizeRows, { onConflict: "display_name" });
  if (sizeErr) throw new Error(`sizes: ${sizeErr.message}`);

  // Vehicle makes and models
  const makeSlugs = [...new Set(fitment.map((f) => f.make))];
  const { error: makeErr } = await supabaseAdmin.from("vehicle_makes").upsert(
    makeSlugs.map((slug) => ({
      slug,
      name: slug === "mercedes-benz" ? "Mercedes-Benz" : titleCase(slug),
    })),
    { onConflict: "slug" },
  );
  if (makeErr) throw new Error(`makes: ${makeErr.message}`);

  const { data: makes } = await supabaseAdmin.from("vehicle_makes").select("id, slug");
  const makeId = new Map((makes ?? []).map((m) => [m.slug, m.id]));

  const modelKeys = [...new Set(fitment.map((f) => `${f.make}|${f.model}`))];
  const { error: modelErr } = await supabaseAdmin.from("vehicle_models").upsert(
    modelKeys.map((key) => {
      const [make = "", model = ""] = key.split("|");
      return { make_id: makeId.get(make)!, slug: model, name: titleCase(model) };
    }),
    { onConflict: "make_id,slug" },
  );
  if (modelErr) throw new Error(`models: ${modelErr.message}`);

  const { data: brandRowsDb } = await supabaseAdmin.from("brands").select("id, slug");
  const { data: sizeRowsDb } = await supabaseAdmin.from("tyre_sizes").select("id, display_name");
  const brandId = new Map((brandRowsDb ?? []).map((b) => [b.slug, b.id]));
  const sizeId = new Map((sizeRowsDb ?? []).map((s) => [s.display_name, s.id]));

  // Products
  const productRows = products.map((p) => {
    const description = blurbs[slugify(p.brand)] ?? null;
    return {
      name: `${p.brand} ${p.size}`,
      slug: slugify(`${p.brand} ${p.size}`),
      description: `${p.brand} ${p.size} tyre.${description ? ` ${description}` : ""}`,
      brand_id: brandId.get(slugify(p.brand))!,
      size_id: sizeId.get(p.size)!,
      tier: p.tier,
      origin: p.origin,
      warranty: p.warranty,
      price_min: p.price_min,
      price_max: p.price_max,
      source_url: p.source_url,
      tags: tagsFor(p.tier, description),
      image_key: slugify(p.tier),
      stock_status: "in_stock",
      last_imported_at: importedAt,
      updated_at: importedAt,
    };
  });
  const { error: productErr } = await supabaseAdmin
    .from("products")
    .upsert(productRows, { onConflict: "slug" });
  if (productErr) throw new Error(`products: ${productErr.message}`);

  // Fitment
  const { data: modelRowsDb } = await supabaseAdmin
    .from("vehicle_models")
    .select("id, slug, make_id");
  const modelId = new Map(
    (modelRowsDb ?? []).map((m) => [
      `${[...makeId.entries()].find(([, id]) => id === m.make_id)?.[0]}|${m.slug}`,
      m.id,
    ]),
  );
  const fitmentRows = fitment.map((f) => ({
    model_id: modelId.get(`${f.make}|${f.model}`)!,
    size_id: sizeId.get(f.size)!,
    is_standard: f.standard,
    compatibility_status: "verified_size",
    source: "caraccessories.ng public fitment data",
  }));
  const { error: fitErr } = await supabaseAdmin
    .from("vehicle_fitment")
    .upsert(fitmentRows, { onConflict: "model_id,size_id" });
  if (fitErr) throw new Error(`fitment: ${fitErr.message}`);

  return {
    brands: brandRows.length,
    sizes: sizeRows.length,
    models: modelKeys.length,
    products: productRows.length,
    fitment: fitmentRows.length,
    imported_at: importedAt,
  };
}
