import { createFileRoute } from "@tanstack/react-router";
import { publicDb } from "@/lib/supabase-public.server";
import {
  fetchAllRows,
  sitemapErrorResponse,
  urlSetXml,
  xmlResponse,
} from "@/lib/sitemap.server";

export const Route = createFileRoute("/sitemap-vehicles.xml")({
  server: {
    handlers: {
      GET: async () => {
        const db = publicDb();
        try {
          const [makes, models] = await Promise.all([
            fetchAllRows<{ id: string; slug: string }>("vehicle makes", async (from, to) => {
              const result = await db.from("vehicle_makes").select("id,slug").order("slug").range(from, to);
              return { data: result.data, error: result.error };
            }),
            fetchAllRows<{ make_id: string; slug: string }>("vehicle models", async (from, to) => {
              const result = await db
                .from("vehicle_models")
                .select("make_id,slug")
                .order("make_id")
                .order("slug")
                .range(from, to);
              return { data: result.data, error: result.error };
            }),
          ]);

          const makeSlugs = new Map(makes.map((make) => [make.id, make.slug]));
          const paths = [
            ...makes.map((row) => `/vehicles/${row.slug}`),
            ...models.flatMap((row) => {
              const makeSlug = makeSlugs.get(row.make_id);
              return makeSlug ? [`/car-tyres/${makeSlug}/${row.slug}`] : [];
            }),
          ];

          return xmlResponse(urlSetXml(paths));
        } catch (error) {
          return sitemapErrorResponse("Vehicle", error);
        }
      },
    },
  },
});
