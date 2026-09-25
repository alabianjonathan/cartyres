import { createFileRoute, redirect } from "@tanstack/react-router";

// Preserve the old directory address for bookmarks and search results.
export const Route = createFileRoute("/sizes")({
  loader: () => { throw redirect({ to: "/tyre-sizes", statusCode: 301 }); },
});
