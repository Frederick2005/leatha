import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BadgeCheck, Gauge, Medal, Search, SearchX, Star, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageContainer, PageHeader } from "@/components/page";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/states";
import { BookingModal, type TeacherWithProfile } from "@/components/booking-modal";
import { tierName } from "@/lib/ratingClient";
import { LANGUAGES, LEVELS } from "@/lib/taxonomy";
import { findSubject, normalizeSubjects } from "@/lib/uganda-subjects";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/find-teachers")({
  head: () =>
    pageHead({
      title: "Find Teachers",
      description:
        "Browse verified teachers by subject, level, language, price and rating. Book a lesson that suits you.",
      path: "/find-teachers",
    }),
  validateSearch: (s: Record<string, unknown>): { q?: string } => ({
    q: typeof s.q === "string" && s.q.trim() ? s.q.slice(0, 80) : undefined,
  }),
  component: FindTeachersPage,
});

type SortKey = "quality" | "contribution" | "price_low" | "price_high" | "experience";

interface DirectoryRow {
  user_id: string;
  display_name: string | null;
  username: string;
  avatar_url: string | null;
  school: string | null;
  is_verified: boolean;
  subjects: string[];
  levels: string[];
  languages: string[];
  hourly_rate_cents: number;
  currency: string;
  years_experience: number;
  rating_avg: number;
  rating_count: number;
  has_availability: boolean;
  profile_complete: boolean;
  quality_score: number | null;
  contribution_score: number | null;
  contribution_tier: number | null;
}

const PAGE_SIZE = 12;

function FindTeachersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const initial = Route.useSearch();
  const [rows, setRows] = useState<DirectoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initial.q ?? "");
  const [subject, setSubject] = useState("all");
  const [level, setLevel] = useState("all");
  const [language, setLanguage] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("0");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("quality");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [bookingTeacher, setBookingTeacher] = useState<TeacherWithProfile | null>(null);

  const [loadError, setLoadError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const { data, error } = await supabase
      .from("teacher_directory" as never)
      .select("*")
      .limit(500);
    if (error) setLoadError(true);
    setRows(((data as unknown as DirectoryRow[]) ?? []).map((r) => ({ ...r })));
    setLoading(false);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const subjects = useMemo(() => {
    const counts: Record<string, number> = {};
    rows.forEach((t) =>
      normalizeSubjects(t.subjects ?? []).forEach((s) => (counts[s] = (counts[s] ?? 0) + 1)),
    );
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const price = maxPrice ? Number(maxPrice) * 100 : null;
    const list = rows.filter((t) => {
      if (subject !== "all" && !normalizeSubjects(t.subjects ?? []).includes(subject)) return false;
      if (level !== "all" && !(t.levels ?? []).includes(level)) return false;
      if (language !== "all" && !(t.languages ?? []).includes(language)) return false;
      if (verifiedOnly && !t.is_verified) return false;
      if (availableOnly && !t.has_availability) return false;
      if (Number(minRating) > 0 && Number(t.rating_avg) < Number(minRating)) return false;
      if (price !== null && t.hourly_rate_cents > price) return false;
      if (q) {
        const names = normalizeSubjects(t.subjects ?? []);
        const aliases = names.flatMap((n) => findSubject(n)?.aliases ?? []);
        const hay = `${t.display_name ?? ""} ${t.username} ${[...(t.subjects ?? []), ...names, ...aliases].join(" ")} ${t.school ?? ""}`;
        if (!hay.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const sorted = [...list];
    // Bookable, complete profiles first; then the chosen order.
    const rank = (t: DirectoryRow) => (t.profile_complete ? 1 : 0);
    const by: Record<SortKey, (a: DirectoryRow, b: DirectoryRow) => number> = {
      quality: (a, b) => (b.quality_score ?? 7) - (a.quality_score ?? 7),
      contribution: (a, b) => (b.contribution_score ?? 0) - (a.contribution_score ?? 0),
      price_low: (a, b) => a.hourly_rate_cents - b.hourly_rate_cents,
      price_high: (a, b) => b.hourly_rate_cents - a.hourly_rate_cents,
      experience: (a, b) => Number(b.years_experience) - Number(a.years_experience),
    };
    sorted.sort((a, b) => rank(b) - rank(a) || by[sortBy](a, b));
    return sorted;
  }, [
    rows,
    subject,
    level,
    language,
    verifiedOnly,
    availableOnly,
    minRating,
    maxPrice,
    search,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    setSubject("all");
    setLevel("all");
    setLanguage("all");
    setMaxPrice("");
    setMinRating("0");
    setVerifiedOnly(false);
    setAvailableOnly(false);
  };

  const book = (t: DirectoryRow) => {
    if (!user) {
      toast.info("Sign in to book a session");
      void navigate({ to: "/auth" });
      return;
    }
    setBookingTeacher({
      user_id: t.user_id,
      subjects: t.subjects ?? [],
      hourly_rate: t.hourly_rate_cents / 100,
      currency: t.currency,
      years_experience: t.years_experience,
      rating_avg: Number(t.rating_avg),
      rating_count: t.rating_count,
      profile: {
        display_name: t.display_name,
        username: t.username,
        avatar_url: t.avatar_url,
        school: t.school,
      },
    } as TeacherWithProfile);
  };

  const anyFilter =
    search !== "" ||
    subject !== "all" ||
    level !== "all" ||
    language !== "all" ||
    maxPrice !== "" ||
    minRating !== "0" ||
    verifiedOnly ||
    availableOnly;

  return (
    <PageContainer size="wide">
      <PageHeader
        title="Find Teachers"
        icon={<Users aria-hidden />}
        description="Browse teachers by subject, level, language and price. A tick means Leatha has checked their credentials."
      />

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, subject or school"
            className="pl-9"
            aria-label="Search teachers"
          />
        </div>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
          <SelectTrigger className="w-full sm:w-56" aria-label="Sort teachers">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="quality">Best current quality</SelectItem>
            <SelectItem value="contribution">Most lifetime contribution</SelectItem>
            <SelectItem value="price_low">Price: low to high</SelectItem>
            <SelectItem value="price_high">Price: high to low</SelectItem>
            <SelectItem value="experience">Most experienced</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Level">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any level</SelectItem>
            {LEVELS.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any language</SelectItem>
            {LANGUAGES.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={minRating} onValueChange={setMinRating}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Minimum rating">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any rating</SelectItem>
            <SelectItem value="3">3 stars and up</SelectItem>
            <SelectItem value="4">4 stars and up</SelectItem>
            <SelectItem value="4.5">4.5 stars and up</SelectItem>
          </SelectContent>
        </Select>
        <Input
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="Max price / hr"
          inputMode="decimal"
          className="w-full sm:w-36"
          aria-label="Maximum hourly price"
        />
        <div className="flex items-center gap-2">
          <Checkbox
            id="ft-verified"
            checked={verifiedOnly}
            onCheckedChange={(v) => setVerifiedOnly(v === true)}
          />
          <Label htmlFor="ft-verified" className="text-sm font-normal">
            Verified only
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="ft-available"
            checked={availableOnly}
            onCheckedChange={(v) => setAvailableOnly(v === true)}
          />
          <Label htmlFor="ft-available" className="text-sm font-normal">
            Has open times
          </Label>
        </div>
        <Button variant="ghost" size="sm" onClick={resetFilters} disabled={!anyFilter}>
          Clear filters
        </Button>
      </div>

      <div
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="group"
        aria-label="Subjects"
      >
        {[["all", rows.length] as [string, number], ...subjects].map(([name, count]) => (
          <button
            key={name}
            type="button"
            onClick={() => setSubject(name)}
            aria-pressed={subject === name}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
              subject === name
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            {name === "all" ? "All subjects" : name} ({count})
          </button>
        ))}
      </div>

      {loading ? (
        <CardGridSkeleton />
      ) : loadError ? (
        <ErrorState
          title="Couldn't load teachers"
          description="We couldn't reach the teacher list. Check your connection and try again."
          onRetry={() => void load()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Users aria-hidden />}
          title="No teachers are listed yet"
          description="Teachers appear here once they set their subjects and hourly rate. Check back soon."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchX aria-hidden />}
          title="No teachers match these filters"
          description="Try removing a filter or searching for a different subject."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {filtered.length} teacher{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.slice(0, visible).map((t) => {
              const name = t.display_name ?? t.username;
              const rate =
                t.hourly_rate_cents > 0
                  ? `${t.currency} ${(t.hourly_rate_cents / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}/hr`
                  : "Rate not set";
              return (
                <div
                  key={t.user_id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
                >
                  <Link
                    to="/u/$username"
                    params={{ username: t.username }}
                    className="flex items-center gap-3 hover:opacity-90"
                  >
                    <UserAvatar name={name} url={t.avatar_url} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate flex items-center gap-1">
                        {name}
                        {t.is_verified && (
                          <BadgeCheck
                            className="h-4 w-4 text-success shrink-0"
                            aria-label="Verified teacher"
                          />
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {t.school ?? "Independent tutor"}
                        {!t.is_verified && " · Not yet verified"}
                      </p>
                    </div>
                  </Link>

                  <div className="flex flex-wrap gap-1">
                    {(t.subjects ?? []).slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                    {(t.subjects ?? []).length > 3 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        +{t.subjects.length - 3} more
                      </span>
                    )}
                    {(t.subjects ?? []).length === 0 && (
                      <span className="text-[10px] text-muted-foreground">
                        Subjects not added yet
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <span
                      className="flex items-center gap-1"
                      title="Quality of their recent work. Moves with recent activity."
                    >
                      <Gauge className="h-3.5 w-3.5 text-primary" />
                      Quality {(t.quality_score ?? 7).toFixed(1)}/10
                    </span>
                    <span
                      className="flex items-center gap-1"
                      title="Everything they have contributed overall. It only grows."
                    >
                      <Medal className="h-3.5 w-3.5 text-primary" />
                      {tierName(t.contribution_tier ?? 0)}
                    </span>
                    <span className="flex items-center gap-1 text-warning">
                      <Star className="h-3.5 w-3.5 fill-warning" />
                      {t.rating_count > 0
                        ? `${Number(t.rating_avg).toFixed(1)} (${t.rating_count})`
                        : "New"}
                    </span>
                    <span className="text-muted-foreground">
                      {Number(t.years_experience) > 0
                        ? `${t.years_experience} yrs exp`
                        : "New teacher"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-1">
                    <div>
                      <span className="text-sm font-bold">{rate}</span>
                      {!t.has_availability && (
                        <p className="text-[10px] text-muted-foreground">No open times yet</p>
                      )}
                    </div>
                    <Button size="sm" onClick={() => book(t)} disabled={!t.profile_complete}>
                      {t.profile_complete ? "Book" : "Not bookable yet"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
          {visible < filtered.length && (
            <div className="text-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}

      {bookingTeacher && (
        <BookingModal
          teacher={bookingTeacher}
          open={!!bookingTeacher}
          onClose={() => setBookingTeacher(null)}
        />
      )}
    </PageContainer>
  );
}
