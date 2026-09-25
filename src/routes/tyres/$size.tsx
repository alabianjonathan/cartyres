import { createFileRoute, redirect } from "@tanstack/react-router";

// Preserve previously shared and indexed size URLs with a permanent redirect.
export const Route = createFileRoute("/tyres/$size")({
  loader: ({ params }) => {
    throw redirect({ to: "/car-tyres/$size", params: { size: params.size }, statusCode: 301 });
  },
});