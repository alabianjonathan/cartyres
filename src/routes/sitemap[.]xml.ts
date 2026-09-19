import { createFileRoute } from "@tanstack/react-router";
import { publicDb } from "@/lib/supabase-public.server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const db = publicDb();

        const [{ data: products }, { data: sizes }, { data: brands }, { data: models }] =
          await Promise.all([
            db.from("products").select("slug"),
            db.from("tyre_sizes").select("slug"),
            db.from("brands").select("slug"),
            db.from("vehicle_models").select("slug,vehicle_makes(slug)"),
          ]);

        const urls = [
          "/",
          "/tyres",
          "/sizes",
          "/brands",
          "/vehicles",
          "/find/vehicle",
          "/find/budget",
          "/fitment",
          "/assistant",
          ...(sizes ?? []).map((row) => `/tyres/${row.slug}`),
          ...(brands ?? []).map((row) => `/brands/${row.slug}`),
          ...(products ?? []).map((row) => `/products/${row.slug}`),
          ...(models ?? []).map((row) => {
            const make = (row as unknown as { vehicle_makes: { slug: string } }).vehicle_makes;
            return `/${make.slug}-${(row as { slug: string }).slug}-tyres`;
          }),
        ];

        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>`;

        return new Response(body, { headers: { "content-type": "application/xml" } });
      },
    },
  },
});
