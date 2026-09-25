import { createFileRoute } from "@tanstack/react-router";
import { fetchSlugs, sitemapErrorResponse, urlSetXml, xmlResponse } from "@/lib/sitemap.server";

export const Route = createFileRoute("/sitemap-products.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const products = await fetchSlugs("products", "products");
          return xmlResponse(urlSetXml(products.map((row) => `/products/${row.slug}`)));
        } catch (error) {
          return sitemapErrorResponse("Product", error);
        }
      },
    },
  },
});
