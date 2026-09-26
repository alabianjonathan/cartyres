import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/car-tyres/$make/$model/{-$year}")({
  loader: ({ params }) => {
    throw redirect({ to: "/tyres/$make/$model/{-$year}", params, statusCode: 301 });
  },
});
