import { publicDb } from "@/lib/supabase-public.server";

export const SITEMAP_ORIGIN = "https://cartyres.ng";
const PAGE_SIZE = 500;

type QueryError = { message: string } | null;
type PageResult<T> = { data: T[] | null; error: QueryError };

export async function fetchAllRows<T>(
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

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function urlSetXml(paths: string[]) {
  const unique = [...new Set(paths)].sort();
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique.map((path) => `  <url><loc>${escapeXml(`${SITEMAP_ORIGIN}${path}`)}</loc></url>`).join("\n")}
</urlset>`;
}

export function sitemapIndexXml(sitemapPaths: string[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths.map((path) => `  <sitemap><loc>${escapeXml(`${SITEMAP_ORIGIN}${path}`)}</loc></sitemap>`).join("\n")}
</sitemapindex>`;
}

export function xmlResponse(body: string) {
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

export function sitemapErrorResponse(label: string, error: unknown) {
  console.error(`${label} sitemap generation failed`, error);
  return new Response("Sitemap is temporarily unavailable", {
    status: 503,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

export async function fetchSlugs(table: "brands" | "tyre_sizes" | "products", label: string) {
  const db = publicDb();
  return fetchAllRows<{ slug: string }>(label, async (from, to) => {
    const result = await db.from(table).select("slug").order("slug").range(from, to);
    return { data: result.data as { slug: string }[] | null, error: result.error };
  });
}
