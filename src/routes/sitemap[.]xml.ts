import { createFileRoute } from "@tanstack/react-router";
import { publicDb } from "@/lib/supabase-public.server";

const ORIGIN = "https://cartyres.ng";
const PAGE_SIZE = 500;

type QueryError = { message: string } | null;
type PageResult<T> = { data: T[] | null; error: QueryError };

async function fetchAllRows<T>(
  label: string,
  fetchPage: (from: number, to: number) => Promise<PageResult<T>>,
) {
  const rows: T[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Could not read ${label}: ${error.message}`);

    const page = data ?? [];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const db = publicDb();
        try {
          const [products, sizes, brands, makes, models] = await Promise.all([
            fetchAllRows<{ slug: string }>("products", async (from, to) => {
              const result = await db.from("products").select("slug").order("slug").range(from, to);
              return { data: result.data, error: result.error };
            }),
            fetchAllRows<{ slug: string }>("tyre sizes", async (from, to) => {
              const result = await db.from("tyre_sizes").select("slug").order("slug").range(from, to);
              return { data: result.data, error: result.error };
            }),
            fetchAllRows<{ slug: string }>("brands", async (from, to) => {
              const result = await db.from("brands").select("slug").order("slug").range(from, to);
              return { data: result.data, error: result.error };
            }),
            fetchAllRows<{ id: string; slug: string }>("vehicle makes", async (from, to) => {
              const result = await db.from("vehicle_makes").select("id,slug").order("slug").range(from, to);
              return { data: result.data, error: result.error };
            }),
            fetchAllRows<{ make_id: string; slug: string }>("vehicle models", async (from, to) => {
              const result = await db.from("vehicle_models").select("make_id,slug").order("make_id").order("slug").range(from, to);
              return { data: result.data, error: result.error };
            }),
          ]);

          const makeSlugs = new Map(makes.map((make) => [make.id, make.slug]));
          const urls = new Set([
            "/",
            "/tyres",
            "/tyre-sizes",
            "/brands",
            "/vehicles",
            "/find/vehicle",
            "/find/budget",
            "/fitment",
            "/assistant",
            "/about",
            "/contact",
            "/faq",
            "/shipping-delivery",
            "/returns",
            "/terms",
            "/privacy",
            ...sizes.map((row) => `/car-tyres/${row.slug}`),
            ...brands.map((row) => `/brands/${row.slug}`),
            ...products.map((row) => `/products/${row.slug}`),
            ...makes.map((row) => `/vehicles/${row.slug}`),
            ...models.flatMap((row) => {
              const makeSlug = makeSlugs.get(row.make_id);
              return makeSlug ? [`/${makeSlug}-${row.slug}-tyres`] : [];
            }),
          ]);

          const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].sort().map((path) => `  <url><loc>${escapeXml(`${ORIGIN}${path}`)}</loc></url>`).join("\n")}
</urlset>`;

          return new Response(body, {
            headers: {
              "content-type": "application/xml; charset=utf-8",
              "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
            },
          });
        } catch (error) {
          console.error("Sitemap generation failed", error);
          return new Response("Sitemap is temporarily unavailable", {
            status: 503,
            headers: { "content-type": "text/plain; charset=utf-8" },
          });
        }
      },
    },
  },
});
