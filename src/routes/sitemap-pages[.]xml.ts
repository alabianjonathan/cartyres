import { createFileRoute } from "@tanstack/react-router";
import { urlSetXml, xmlResponse } from "@/lib/sitemap.server";

const PATHS = [
  "/",
  "/tyres",
  "/tyre-sizes",
  "/brands",
  "/vehicles",
  "/vehicle-types",
  "/vehicle-types/suv",
  "/vehicle-types/sedan",
  "/vehicle-types/truck",
  "/vehicle-types/hatchback",
  "/vehicle-types/van",
  "/vehicle-types/coupe",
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
];

export const Route = createFileRoute("/sitemap-pages.xml")({
  server: {
    handlers: {
      GET: async () => xmlResponse(urlSetXml(PATHS)),
    },
  },
});
