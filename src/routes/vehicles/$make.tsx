import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/vehicles/$make")({
  loader: ({ params }) => {
    throw redirect({ to: "/car-tyres/$size", params: { size: params.make }, statusCode: 301 });
  },
});
