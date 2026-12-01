import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Standard page width and spacing. Use on every route so pages share one rhythm.
 * narrow = forms and reading (max-w-2xl), default = most pages (max-w-4xl),
 * wide = grids and dashboards (max-w-6xl).
 */
export function PageContainer({
  size = "default",
  className,
  children,
}: {
  size?: "narrow" | "default" | "wide";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 space-y-6",
        size === "narrow" && "max-w-2xl",
        size === "default" && "max-w-4xl",
        size === "wide" && "max-w-6xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Standard page title block: optional icon, title, one line of description, actions on the right. */
export function PageHeader({
  title,
  description,
  icon,
  actions,
  className,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-3", className)}>
      <div className="min-w-0 flex-1 space-y-1">
        <h1 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {icon && <span className="text-primary [&>svg]:h-6 [&>svg]:w-6">{icon}</span>}
          <span className="min-w-0 break-words">{title}</span>
        </h1>
        {description && (
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
