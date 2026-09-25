import { createFileRoute } from "@tanstack/react-router";
import { fetchSlugs, sitemapErrorResponse, urlSetXml, xmlResponse } from "@/lib/sitemap.server";

export const Route = createFileRoute("/sitemap-tyre-sizes.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const sizes = await fetchSlugs("tyre_sizes", "tyre sizes");
          return xmlResponse(urlSetXml(sizes.map((row) => `/car-tyres/${row.slug}`)));
        } catch (error) {
          return sitemapErrorResponse("Tyre-size", error);
        }
      },
    },
  },
});
