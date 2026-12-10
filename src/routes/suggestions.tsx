import { createFileRoute, Outlet } from "@tanstack/react-router";

// Layout for /suggestions/*: renders the list at /suggestions and detail pages beneath it.
export const Route = createFileRoute("/suggestions")({
  component: Outlet,
});
