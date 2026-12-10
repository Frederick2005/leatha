import { createFileRoute, Outlet } from "@tanstack/react-router";

// Layout for /appointments/*: renders the list at /appointments and detail pages beneath it.
export const Route = createFileRoute("/appointments")({
  component: Outlet,
});
