import { useEffect, useState } from "react";
import { Gauge, Medal } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { getCreatorRating, tierName, type CreatorRating } from "@/lib/ratingClient";

/**
 * Two scores, in plain words:
 *  - Current quality: moves with recent activity and fades back to average when someone goes quiet.
 *  - Lifetime contribution: everything a creator has ever contributed; it only grows.
 */
export function CreatorRatingCard({ creatorId }: { creatorId: string }) {
  const [rating, setRating] = useState<CreatorRating | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCreatorRating(creatorId)
      .then((r) => !cancelled && setRating(r))
      .catch((err) => console.error("Rating load failed", err))
      .finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, [creatorId]);

  if (!ready) return null;
  const quality = rating?.dqi ?? 7;
  const margin = rating?.sigma ?? 0.4;
  const early = !rating || rating.nEff < 5;
  const stale =
    rating?.lastEventAt &&
    Date.now() - new Date(rating.lastEventAt).getTime() > 1000 * 60 * 60 * 24 * 120;

  return (
    <div className="px-4 mt-4">
      <div className="rounded-lg border border-border bg-card p-4 grid sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            <Gauge className="h-3.5 w-3.5" /> Current quality
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums">{quality.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">out of 10 (± {margin.toFixed(1)})</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary"
              style={{ width: `${Math.min(100, quality * 10)}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {early
              ? "Early score — only a few ratings so far."
              : "Based on recent ratings. It changes with activity and drifts back to average if they go quiet."}
            {stale && rating?.lastEventAt
              ? ` Last active ${formatDistanceToNowStrict(new Date(rating.lastEventAt))} ago, so this may be out of date.`
              : ""}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            <Medal className="h-3.5 w-3.5" /> Lifetime contribution
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums">{(rating?.lis ?? 0).toFixed(1)}</span>
            <span className="text-sm font-medium">{tierName(rating?.tier ?? 0)}</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {rating?.lisPercentile != null
              ? `Top ${Math.max(1, 100 - rating.lisPercentile)}% of creators who joined the same year. `
              : ""}
            Everything they have ever contributed. It only grows. Earned in the last 12 months:{" "}
            {(rating?.activeLis ?? 0).toFixed(1)}.
          </p>
        </div>
      </div>
    </div>
  );
}
