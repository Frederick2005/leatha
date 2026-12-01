import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only 1–5 star display with an accessible label. */
export function StarRating({
  value,
  max = 5,
  className,
}: {
  value: number;
  max?: number;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`${value} out of ${max} stars`}
      className={cn("inline-flex items-center gap-0.5 text-warning", className)}
    >
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn("h-3.5 w-3.5", i < value ? "fill-warning" : "text-muted-foreground/40")}
        />
      ))}
    </span>
  );
}
