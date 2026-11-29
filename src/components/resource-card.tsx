import { BadgeCheck, Bookmark, Download, Eye, FileText, Gauge, ThumbsDown } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { tierName } from "@/lib/ratingClient";
import { resourceTypeLabel } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

export interface ResourceRow {
  id: string;
  title: string;
  description: string | null;
  subject: string | null;
  level: string | null;
  exam_board: string | null;
  language: string;
  resource_type: string;
  file_type: string | null;
  file_size_bytes: number | null;
  download_count: number;
  save_count: number;
  view_count: number;
  created_at: string;
  updated_at: string;
  visibility: string;
  owner_id: string;
  owner?: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    is_verified: boolean;
  } | null;
  quality?: number | null;
  tier?: number | null;
  recommended?: boolean;
}

const formatSize = (bytes: number | null) => {
  if (!bytes) return "";
  return bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
};

/** Trusted-resource card: who made it, how reliable they are, what it costs in data, one-tap actions. */
export function ResourceCard({
  r,
  saved,
  onSave,
  onPreview,
  onDownload,
  onNotRelevant,
}: {
  r: ResourceRow;
  saved: boolean;
  onSave: () => void;
  onPreview: () => void;
  onDownload: () => void;
  onNotRelevant: () => void;
}) {
  const ownerName = r.owner?.display_name ?? r.owner?.username ?? "Unknown";
  return (
    <article className="group rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-shadow hover:shadow-md hover:border-primary/40">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 text-primary grid place-items-center">
          <FileText className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5 text-[10px] font-medium">
            <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
              {resourceTypeLabel(r.resource_type)}
            </span>
            {r.level && (
              <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                {r.level}
              </span>
            )}
            {r.exam_board && (
              <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                {r.exam_board}
              </span>
            )}
            {r.recommended && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600">
                For you
              </span>
            )}
          </div>
          <h3 className="mt-1.5 font-display font-semibold leading-snug line-clamp-2">{r.title}</h3>
        </div>
      </div>

      {r.description && (
        <p className="text-sm text-muted-foreground line-clamp-2">{r.description}</p>
      )}

      <div className="flex items-center gap-2 min-w-0">
        <UserAvatar name={ownerName} url={r.owner?.avatar_url} size="sm" />
        <div className="min-w-0 text-xs">
          <p className="font-medium truncate flex items-center gap-1">
            {ownerName}
            {r.owner?.is_verified && (
              <BadgeCheck
                className="h-3.5 w-3.5 text-emerald-500 shrink-0"
                aria-label="Verified teacher"
              />
            )}
          </p>
          <p className="text-muted-foreground flex items-center gap-2">
            <span className="flex items-center gap-1" title="Quality of this creator's recent work">
              <Gauge className="h-3 w-3 text-primary" /> {(r.quality ?? 7).toFixed(1)}/10
            </span>
            <span title="Lifetime contribution level">{tierName(r.tier ?? 0)}</span>
          </p>
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
        {r.subject && <span>{r.subject}</span>}
        <span>{r.language}</span>
        {r.file_size_bytes ? <span>{formatSize(r.file_size_bytes)}</span> : null}
        {r.file_type && <span className="uppercase">{r.file_type}</span>}
        <span>Updated {formatDistanceToNowStrict(new Date(r.updated_at ?? r.created_at))} ago</span>
      </p>

      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Download className="h-3 w-3" /> {r.download_count}
        </span>
        <span className="flex items-center gap-1">
          <Bookmark className="h-3 w-3" /> {r.save_count}
        </span>
        <span className="flex items-center gap-1">
          <Eye className="h-3 w-3" /> {r.view_count}
        </span>
      </div>

      <div className="flex items-center gap-2 mt-auto">
        <Button size="sm" variant="outline" onClick={onPreview} className="flex-1">
          Preview
        </Button>
        <Button size="sm" onClick={onDownload} className="flex-1">
          Download
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className={cn("h-9 w-9 shrink-0", saved && "text-primary")}
          onClick={onSave}
          aria-label={saved ? "Remove from saved" : "Save for later"}
          title={saved ? "Saved" : "Save for later"}
        >
          <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-9 w-9 shrink-0 text-muted-foreground"
          onClick={onNotRelevant}
          aria-label="Not relevant to me"
          title="Not relevant to me"
        >
          <ThumbsDown className="h-4 w-4" />
        </Button>
      </div>
    </article>
  );
}
