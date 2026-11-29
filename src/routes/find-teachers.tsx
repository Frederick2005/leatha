import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Gauge, Medal, Search, SlidersHorizontal, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookingModal, type TeacherWithProfile } from "@/components/booking-modal";
import { tierName } from "@/lib/ratingClient";
import { LANGUAGES, LEVELS } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/find-teachers")({
  head: () => ({
    meta: [
      { title: "Find Teachers — Leatha" },
      { name: "description", content: "Browse teachers by subject, level, price and rating." },
    ],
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
  const [rows, setRows] = useState<DirectoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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

  useEffect(() => {
    void (async () => {
      const { data, error } = await supabase
        .from("teacher_directory" as never)
        .select("*")
        .limit(500);
      if (error) toast.error("Couldn't load teachers: " + error.message);
      setRows(((data as unknown as DirectoryRow[]) ?? []).map((r) => ({ ...r })));
      setLoading(false);
    })();
  }, []);

  const subjects = useMemo(() => {
    const counts: Record<string, number> = {};
    rows.forEach((t) => (t.subjects ?? []).forEach((s) => (counts[s] = (counts[s] ?? 0) + 1)));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const price = maxPrice ? Number(maxPrice) * 100 : null;
    const list = rows.filter((t) => {
      if (subject !== "all" && !(t.subjects ?? []).includes(subject)) return false;
      if (level !== "all" && !(t.levels ?? []).includes(level)) return false;
      if (language !== "all" && !(t.languages ?? []).includes(language)) return false;
      if (verifiedOnly && !t.is_verified) return false;
      if (availableOnly && !t.has_availability) return false;
      if (Number(minRating) > 0 && Number(t.rating_avg) < Number(minRating)) return false;
      if (price !== null && t.hourly_rate_cents > price) return false;
      if (q) {
        const hay = `${t.display_name ?? ""} ${t.username} ${(t.subjects ?? []).join(" ")} ${t.school ?? ""}`;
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

  const selectCls = "h-10 rounded-md border border-border bg-background px-3 text-sm";

  return (
    <div className="flex-1 p-4 sm:p-6 max-w-6xl mx-auto w-full space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Find Teachers</h1>
        <p className="text-sm text-muted-foreground">
          Browse teachers by subject, level, language and price. A tick means Leatha has checked
          their credentials.
        </p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, subject or school"
            className="pl-9"
          />
        </div>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className={cn(selectCls, "pl-9 appearance-none")}
            aria-label="Sort teachers"
          >
            <option value="quality">Best current quality</option>
            <option value="contribution">Most lifetime contribution</option>
            <option value="price_low">Price: low to high</option>
            <option value="price_high">Price: high to low</option>
            <option value="experience">Most experienced</option>
          </select>
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className={selectCls}
          aria-label="Level"
        >
          <option value="all">Any level</option>
          {LEVELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className={selectCls}
          aria-label="Language"
        >
          <option value="all">Any language</option>
          {LANGUAGES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className={selectCls}
          aria-label="Minimum rating"
        >
          <option value="0">Any rating</option>
          <option value="3">3★ and up</option>
          <option value="4">4★ and up</option>
          <option value="4.5">4.5★ and up</option>
        </select>
        <Input
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="Max price / hr"
          inputMode="decimal"
          className="w-36"
          aria-label="Maximum hourly price"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          Verified only
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Has open times
        </label>
        <Button variant="ghost" size="sm" onClick={resetFilters}>
          Clear filters
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {[["all", rows.length] as [string, number], ...subjects].map(([name, count]) => (
          <button
            key={name}
            onClick={() => setSubject(name)}
            className={cn(
              "shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors",
              subject === name
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            {name === "all" ? "All subjects" : name} ({count})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-48 rounded-2xl border border-border bg-card animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-3">
          <p className="text-sm text-muted-foreground">No teachers match these filters.</p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            Clear filters
          </Button>
        </div>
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
                  className="rounded-2xl border border-border bg-card p-4 flex flex-col gap-3"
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
                            className="h-4 w-4 text-emerald-500 shrink-0"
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
                    <span className="flex items-center gap-1 text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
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
    </div>
  );
}
