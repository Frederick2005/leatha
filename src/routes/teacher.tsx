import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

// Layout for /teacher/*. Only the bare /teacher address redirects to the dashboard;
// /teacher/availability, /teacher/earnings and /teacher/profile must render their own pages.
export const Route = createFileRoute("/teacher")({
  beforeLoad: ({ location }) => {
    if (location.pathname.replace(/\/+$/, "") === "/teacher") {
      throw redirect({ to: "/teacher-route", replace: true });
    }
  },
  component: Outlet,
});
