import { createFileRoute } from "@tanstack/react-router";
import { sitemapIndexXml, xmlResponse } from "@/lib/sitemap.server";

const CATEGORIES = [
  "/sitemap-pages.xml",
  "/sitemap-tyre-sizes.xml",
  "/sitemap-brands.xml",
  "/sitemap-products.xml",
  "/sitemap-vehicles.xml",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => xmlResponse(sitemapIndexXml(CATEGORIES)),
    },
  },
});
