import { createFileRoute } from "@tanstack/react-router";

/**
 * Re-runnable catalogue import. Protected by a shared key so only the operator
 * (or a scheduled job) can refresh prices, stock and specifications.
 */
export const Route = createFileRoute("/api/public/import-catalogue")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = request.headers.get("x-import-key");
        const expected = process.env["CATALOGUE_IMPORT_KEY"];
        if (!expected || key !== expected) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "content-type": "application/json" },
          });
        }

        try {
          const { importCatalogue } = await import("@/lib/catalogue-import.server");
          const result = await importCatalogue();
          return new Response(JSON.stringify({ ok: true, ...result }), {
            headers: { "content-type": "application/json" },
          });
        } catch (error) {
          return new Response(
            JSON.stringify({ ok: false, error: (error as Error).message }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
