import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LeathaLogo } from "@/components/leatha-logo";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const links = [
  { to: "/find-teachers", label: "Find Teachers" },
  { to: "/resources", label: "Resources" },
  { to: "/arena", label: "Arena" },
  { to: "/schools", label: "Schools" },
] as const;

const footerLinks = [
  { to: "/help", label: "Help" },
  { to: "/feedback", label: "Feedback" },
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
  { to: "/cookies", label: "Cookies" },
  { to: "/legal", label: "Legal" },
] as const;

/**
 * Layout for signed-out visitors: one sticky top bar, no sidebar.
 * Signed-in routes keep the sidebar shell (see AppShell).
 */
export function PublicShell() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [location.pathname]);

  const isActive = (to: string) =>
    location.pathname === to || location.pathname.startsWith(to + "/");

  return (
    <div className="pub min-h-screen flex flex-col">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-[#faf9f6]/95 backdrop-blur supports-[backdrop-filter]:bg-[#faf9f6]/85">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Leatha home">
            <LeathaLogo size={30} className="rounded-md" />
            <span className="font-editorial text-[1.4rem] font-semibold leading-none">Leatha</span>
          </Link>

          <nav
            aria-label="Main"
            className="hidden md:flex flex-1 items-center justify-center gap-1"
          >
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                aria-current={isActive(l.to) ? "page" : undefined}
                className={cn(
                  "rounded-md px-3.5 py-2 text-[0.95rem] font-medium text-[#525252] transition-colors hover:text-[#121212] hover:bg-black/[0.04]",
                  isActive(l.to) && "text-[#121212] bg-black/[0.05]",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto md:ml-0 flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/auth">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/auth" search={{ tab: "signup" }}>
                Get started
              </Link>
            </Button>
            <button
              type="button"
              className="md:hidden grid h-10 w-10 place-items-center rounded-md hover:bg-black/[0.05]"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="pub-mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div id="pub-mobile-menu" className="md:hidden border-t border-border bg-[#faf9f6]">
            <nav aria-label="Mobile" className="mx-auto max-w-[1200px] px-4 py-3 flex flex-col">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="rounded-md px-3 py-3 text-base font-medium text-[#121212] hover:bg-black/[0.04]"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Button asChild variant="outline">
                  <Link to="/auth">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/auth" search={{ tab: "signup" }}>
                    Get started
                  </Link>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main" tabIndex={-1} className="flex-1 min-w-0 outline-none">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-[#faf9f6]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-6 text-sm text-[#525252] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <LeathaLogo size={18} className="rounded" />
            <span className="font-semibold text-[#121212]">Leatha</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {footerLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="hover:text-[#121212] hover:underline underline-offset-4"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
      <Toaster richColors closeButton position="top-right" />
    </div>
  );
}
