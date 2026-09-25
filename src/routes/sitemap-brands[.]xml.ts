import { createFileRoute } from "@tanstack/react-router";
import { fetchSlugs, sitemapErrorResponse, urlSetXml, xmlResponse } from "@/lib/sitemap.server";

export const Route = createFileRoute("/sitemap-brands.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const brands = await fetchSlugs("brands", "brands");
          return xmlResponse(urlSetXml(brands.map((row) => `/brands/${row.slug}`)));
        } catch (error) {
          return sitemapErrorResponse("Brand", error);
        }
      },
    },
  },
});
