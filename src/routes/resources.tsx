import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ResourceCard, type ResourceRow } from "@/components/resource-card";
import { COMMON_SUBJECTS, EXAM_BOARDS, LANGUAGES, LEVELS, RESOURCE_TYPES } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Resources — Leatha" },
      {
        name: "description",
        content: "Notes, past papers and study materials from trusted teachers.",
      },
    ],
  }),
  component: ResourcesPage,
});

type Sort = "recommended" | "newest" | "downloads" | "saved";
interface Interests {
  subjects: string[];
  levels: string[];
  formats: string[];
  allow_personalization: boolean;
}
const PAGE = 12;

function ResourcesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<ResourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [interests, setInterests] = useState<Interests | null>(null);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("all");
  const [level, setLevel] = useState("all");
  const [board, setBoard] = useState("all");
  const [type, setType] = useState("all");
  const [language, setLanguage] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recommended");
  const [visible, setVisible] = useState(PAGE);
  const [editInterests, setEditInterests] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: docs, error } = await supabase
      .from("documents")
      .select("*")
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) {
      toast.error("Couldn't load resources: " + error.message);
      setLoading(false);
      return;
    }
    const list = (docs ?? []) as unknown as ResourceRow[];
    const ownerIds = [...new Set(list.map((d) => d.owner_id))];
    const [{ data: owners }, { data: ratings }] = ownerIds.length
      ? await Promise.all([
          supabase
            .from("profiles")
            .select("id, username, display_name, avatar_url, is_verified")
            .in("id", ownerIds),
          supabase
            .from("creator_rating_public" as never)
            .select("creator_id, dqi, tier")
            .in("creator_id", ownerIds),
        ])
      : [{ data: [] }, { data: [] }];
    const ownerMap = new Map((owners ?? []).map((o) => [o.id, o]));
    const ratingMap = new Map(
      ((ratings ?? []) as unknown as { creator_id: string; dqi: number; tier: number }[]).map(
        (r) => [r.creator_id, r],
      ),
    );
    setRows(
      list.map((d) => ({
        ...d,
        owner: (ownerMap.get(d.owner_id) as ResourceRow["owner"]) ?? null,
        quality: ratingMap.get(d.owner_id)?.dqi ?? null,
        tier: ratingMap.get(d.owner_id)?.tier ?? null,
      })),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!user) {
      setSaved(new Set());
      setInterests(null);
      return;
    }
    void (async () => {
      const [{ data: s }, { data: i }] = await Promise.all([
        supabase
          .from("resource_saves" as never)
          .select("document_id")
          .eq("user_id", user.id),
        supabase
          .from("user_interests" as never)
          .select("subjects, levels, formats, allow_personalization")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);
      setSaved(
        new Set(((s ?? []) as unknown as { document_id: string }[]).map((x) => x.document_id)),
      );
      setInterests((i as unknown as Interests | null) ?? null);
    })();
  }, [user]);

  const needAccount = (what: string) => {
    toast.info(`Sign in to ${what}`);
    void navigate({ to: "/auth" });
  };

  const track = (id: string | null, kind: string, q?: string) => {
    if (!user) return;
    void supabase.rpc(
      "track_resource_event" as never,
      { p_doc: id, p_type: kind, p_query: q ?? null } as never,
    );
  };

  const openFile = async (r: ResourceRow, kind: "view" | "download") => {
    if (!user) return needAccount(kind === "view" ? "preview resources" : "download resources");
    const { data: doc } = await supabase
      .from("documents")
      .select("file_path")
      .eq("id", r.id)
      .maybeSingle();
    if (!doc) return toast.error("This resource is not available");
    const { data, error } = await supabase.storage
      .from("documents")
      .createSignedUrl(doc.file_path, 120, kind === "download" ? { download: r.title } : undefined);
    if (error || !data) return toast.error("Could not open the file");
    track(r.id, kind);
    window.open(data.signedUrl, "_blank", "noopener");
  };

  const toggleSave = async (r: ResourceRow) => {
    if (!user) return needAccount("save resources");
    const isSaved = saved.has(r.id);
    const next = new Set(saved);
    if (isSaved) next.delete(r.id);
    else next.add(r.id);
    setSaved(next);
    setRows((rs) =>
      rs.map((x) =>
        x.id === r.id ? { ...x, save_count: Math.max(0, x.save_count + (isSaved ? -1 : 1)) } : x,
      ),
    );
    const q = isSaved
      ? supabase
          .from("resource_saves" as never)
          .delete()
          .eq("user_id", user.id)
          .eq("document_id", r.id)
      : supabase
          .from("resource_saves" as never)
          .insert({ user_id: user.id, document_id: r.id } as never);
    const { error } = await q;
    if (error) {
      toast.error(error.message);
      void load();
    }
  };

  const notRelevant = (r: ResourceRow) => {
    setHidden((h) => new Set(h).add(r.id));
    track(r.id, "not_relevant");
    toast.success("Got it — we'll show fewer like this");
  };

  const saveInterests = async (next: Interests) => {
    if (!user) return;
    setInterests(next);
    const { error } = await supabase
      .from("user_interests" as never)
      .upsert({ user_id: user.id, ...next, updated_at: new Date().toISOString() } as never, {
        onConflict: "user_id",
      });
    if (error) toast.error(error.message);
    else toast.success("Interests saved");
  };

  const scored = useMemo(() => {
    const personal = interests && interests.allow_personalization;
    return rows.map((r) => {
      let score = 0;
      if (personal) {
        if (
          r.subject &&
          interests.subjects.some((s) => s.toLowerCase() === r.subject!.toLowerCase())
        )
          score += 3;
        if (r.level && interests.levels.includes(r.level)) score += 2;
        if (interests.formats.includes(r.resource_type)) score += 1;
      }
      score += Math.min(2, Math.log10(1 + r.download_count + r.save_count));
      if (r.owner?.is_verified) score += 0.5;
      return { ...r, recommended: personal ? score >= 3 : false, _score: score };
    });
  }, [rows, interests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = scored.filter((r) => {
      if (hidden.has(r.id)) return false;
      if (savedOnly && !saved.has(r.id)) return false;
      if (subject !== "all" && r.subject?.toLowerCase() !== subject.toLowerCase()) return false;
      if (level !== "all" && r.level !== level) return false;
      if (board !== "all" && r.exam_board !== board) return false;
      if (type !== "all" && r.resource_type !== type) return false;
      if (language !== "all" && r.language !== language) return false;
      if (q && !`${r.title} ${r.description ?? ""} ${r.subject ?? ""}`.toLowerCase().includes(q))
        return false;
      return true;
    });
    list.sort((a, b) => {
      if (sort === "newest") return +new Date(b.created_at) - +new Date(a.created_at);
      if (sort === "downloads") return b.download_count - a.download_count;
      if (sort === "saved") return b.save_count - a.save_count;
      return b._score - a._score;
    });
    return list;
  }, [scored, hidden, saved, savedOnly, subject, level, board, type, language, search, sort]);

  const subjects = useMemo(
    () =>
      [
        ...new Set([
          ...COMMON_SUBJECTS,
          ...(rows.map((r) => r.subject).filter(Boolean) as string[]),
        ]),
      ].sort(),
    [rows],
  );
  const sel = "h-10 rounded-md border border-border bg-background px-3 text-sm";

  return (
    <div className="flex-1 p-4 sm:p-6 max-w-6xl mx-auto w-full space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold">Resources</h1>
          <p className="text-sm text-muted-foreground">
            Notes, past papers and study materials from teachers and learners. Look for the tick and
            quality score.
          </p>
        </div>
        {user && (
          <Button asChild>
            <Link to="/documents">Share a resource</Link>
          </Button>
        )}
      </div>

      {user && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <p className="text-sm font-medium">
                {interests && interests.subjects.length > 0
                  ? "Your interests"
                  : "Get resources picked for you"}
              </p>
              <p className="text-xs text-muted-foreground">
                We use what you pick and what you open to recommend resources. Only you can see
                this, and you can turn it off anytime.
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setEditInterests((v) => !v)}>
              {editInterests ? "Close" : interests ? "Edit" : "Set interests"}
            </Button>
          </div>
          {editInterests && (
            <InterestsEditor
              value={
                interests ?? { subjects: [], levels: [], formats: [], allow_personalization: true }
              }
              onSave={saveInterests}
            />
          )}
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onBlur={() => search.trim() && track(null, "search", search.trim())}
            placeholder="Search title, subject or topic"
            className="pl-9"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className={sel}
          aria-label="Sort resources"
        >
          <option value="recommended">Recommended</option>
          <option value="newest">Newest</option>
          <option value="downloads">Most downloaded</option>
          <option value="saved">Most saved</option>
        </select>
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={sel}
          aria-label="Subject"
        >
          <option value="all">Any subject</option>
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className={sel}
          aria-label="Level"
        >
          <option value="all">Any level</option>
          {LEVELS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={board}
          onChange={(e) => setBoard(e.target.value)}
          className={sel}
          aria-label="Exam board"
        >
          <option value="all">Any exam board</option>
          {EXAM_BOARDS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={sel}
          aria-label="Type"
        >
          <option value="all">Any type</option>
          {RESOURCE_TYPES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className={sel}
          aria-label="Language"
        >
          <option value="all">Any language</option>
          {LANGUAGES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {user && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => setSavedOnly(e.target.checked)}
            />
            Saved only
          </label>
        )}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-56 rounded-2xl border border-border bg-card animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            {rows.length === 0
              ? "No resources have been shared yet. Be the first to share notes or a past paper."
              : "No resources match these filters."}
          </p>
          {user ? (
            <Button asChild size="sm">
              <Link to="/documents">Share a resource</Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link to="/auth">Sign in to share</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.slice(0, visible).map((r) => (
              <ResourceCard
                key={r.id}
                r={r}
                saved={saved.has(r.id)}
                onSave={() => void toggleSave(r)}
                onPreview={() => void openFile(r, "view")}
                onDownload={() => void openFile(r, "download")}
                onNotRelevant={() => notRelevant(r)}
              />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="text-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE)}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function InterestsEditor({ value, onSave }: { value: Interests; onSave: (v: Interests) => void }) {
  const [v, setV] = useState(value);
  const toggle = (key: "subjects" | "levels" | "formats", item: string) =>
    setV((cur) => ({
      ...cur,
      [key]: cur[key].includes(item) ? cur[key].filter((x) => x !== item) : [...cur[key], item],
    }));
  const chip = (on: boolean) =>
    cn(
      "text-xs px-3 py-1.5 rounded-full border",
      on
        ? "bg-primary text-primary-foreground border-primary"
        : "border-border text-muted-foreground",
    );
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium mb-1.5">Subjects</p>
        <div className="flex flex-wrap gap-2">
          {COMMON_SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              className={chip(v.subjects.includes(s))}
              onClick={() => toggle("subjects", s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-medium mb-1.5">Level</p>
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((s) => (
            <button
              key={s}
              type="button"
              className={chip(v.levels.includes(s))}
              onClick={() => toggle("levels", s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-medium mb-1.5">Formats</p>
        <div className="flex flex-wrap gap-2">
          {RESOURCE_TYPES.map((s) => (
            <button
              key={s.value}
              type="button"
              className={chip(v.formats.includes(s.value))}
              onClick={() => toggle("formats", s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={v.allow_personalization}
          onChange={(e) => setV({ ...v, allow_personalization: e.target.checked })}
        />
        Use my activity to personalise recommendations
      </label>
      <Button size="sm" onClick={() => onSave(v)}>
        Save interests
      </Button>
    </div>
  );
}
