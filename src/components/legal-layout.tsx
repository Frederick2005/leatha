import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const LEGAL_UPDATED = "7 December 2026";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

const related = [
  { to: "/terms", label: "Terms of Service" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/cookies", label: "Cookie Policy" },
  { to: "/legal", label: "Legal & Safety" },
] as const;

/** Shared layout for the four policy pages: sticky contents list on desktop, clear typography. */
export function LegalLayout({
  title,
  intro,
  sections,
  current,
}: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  current: (typeof related)[number]["to"];
}) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  const toc = (
    <ol className="space-y-0.5 text-sm">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            aria-current={active === s.id ? "location" : undefined}
            className={cn(
              "block rounded-md border-l-2 py-1.5 pl-3 pr-2 transition-colors",
              active === s.id
                ? "border-primary bg-primary-muted font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {i + 1}. {s.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-3xl">
        <h1 className="font-editorial text-[clamp(2.2rem,5vw,3.4rem)] font-medium leading-[1.05] text-foreground">
          {title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated {LEGAL_UPDATED}</p>
        <div className="mt-5 text-lg leading-relaxed text-muted-foreground">{intro}</div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
        <aside aria-label="Contents">
          <details className="rounded-xl border border-border bg-card lg:hidden">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
              On this page
            </summary>
            <div className="border-t border-border p-3">{toc}</div>
          </details>
          <div className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto lg:block">
            <p className="mb-2 text-sm font-semibold text-foreground">On this page</p>
            {toc}
          </div>
        </aside>

        <article className="min-w-0 max-w-[44rem]">
          {sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              className="scroll-mt-24 border-t border-border py-8 first:border-t-0 first:pt-0"
            >
              <h2 className="font-editorial text-[1.7rem] font-medium leading-tight text-foreground">
                {i + 1}. {s.title}
              </h2>
              <div className="legal-prose mt-4 space-y-4 text-[1.02rem] leading-[1.75] text-foreground/85">
                {s.body}
              </div>
            </section>
          ))}

          <nav aria-label="Other policies" className="mt-6 border-t border-border pt-6">
            <p className="text-sm font-semibold">Other policies</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related
                .filter((r) => r.to !== current)
                .map((r) => (
                  <li key={r.to}>
                    <Link
                      to={r.to}
                      className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-medium hover:border-primary"
                    >
                      {r.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </article>
      </div>
    </div>
  );
}

/** Small helpers so policy text stays readable in the page files. */
export const P = ({ children }: { children: React.ReactNode }) => <p>{children}</p>;
export const UL = ({ children }: { children: React.ReactNode }) => (
  <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">{children}</ul>
);
export const A = ({
  to,
  children,
}: {
  to:
    | "/feedback"
    | "/help"
    | "/terms"
    | "/privacy"
    | "/cookies"
    | "/legal"
    | "/settings"
    | "/resources";
  children: React.ReactNode;
}) => (
  <Link
    to={to}
    className="font-medium text-primary underline underline-offset-4 hover:no-underline"
  >
    {children}
  </Link>
);
