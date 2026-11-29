import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { RequireAuth } from "@/components/require-auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicSelect } from "@/components/dynamic-select";
import { BadgeCheck, CheckCircle2, Circle, X } from "lucide-react";
import { LANGUAGES, LEVELS } from "@/lib/taxonomy";

export const Route = createFileRoute("/teacher/profile")({
  head: () => ({ meta: [{ title: "Edit Teacher Profile — Leatha" }] }),
  component: () => (
    <RequireAuth>
      <TeacherProfileEdit />
    </RequireAuth>
  ),
});

const SEED_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Programming",
  "History",
  "Geography",
];

function TeacherProfileEdit() {
  const { user, profile } = useAuth();
  const [bio, setBio] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [rate, setRate] = useState("");
  const [tz, setTz] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  const [experience, setExperience] = useState("0");
  const [levels, setLevels] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [verification, setVerification] = useState<"none" | "pending" | "approved" | "rejected">(
    "none",
  );
  const [hasAvailability, setHasAvailability] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data: raw, error } = await supabase
        .from("teacher_profiles")
        .select(
          "bio_long, subjects, hourly_rate_cents, timezone, years_experience, levels, languages" as "*",
        )
        .eq("user_id", user.id)
        .maybeSingle();
      const data = raw as unknown as {
        bio_long: string | null;
        subjects: string[] | null;
        hourly_rate_cents: number | null;
        timezone: string | null;
        years_experience: number | null;
        levels: string[] | null;
        languages: string[] | null;
      } | null;
      const [{ data: ver }, { count: avail }] = await Promise.all([
        supabase
          .from("teacher_verifications")
          .select("status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("teacher_availability")
          .select("id", { count: "exact", head: true })
          .eq("teacher_id", user.id),
      ]);
      setVerification((ver?.status as typeof verification | undefined) ?? "none");
      setHasAvailability((avail ?? 0) > 0);
      if (error) toast.error(`Could not load teacher profile: ${error.message}`);
      if (data) {
        setBio(data.bio_long ?? "");
        setSubjects(data.subjects ?? []);
        setRate(((data.hourly_rate_cents ?? 0) / 100).toString());
        setTz(data.timezone ?? tz);
        setExperience(String(data.years_experience ?? 0));
        setLevels(data.levels ?? []);
        setLanguages(data.languages?.length ? data.languages : ["English"]);
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addSubject = (v: string) => {
    if (v && !subjects.includes(v)) setSubjects((s) => [...s, v]);
  };
  const removeSubject = (v: string) => setSubjects((s) => s.filter((x) => x !== v));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("teacher_profiles").upsert(
      {
        user_id: user.id,
        bio_long: bio.trim() || null,
        subjects,
        hourly_rate_cents: Math.round(Number(rate || 0) * 100),
        timezone: tz,
        years_experience: Number(experience || 0),
        levels,
        languages,
      } as never,
      { onConflict: "user_id" },
    );
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Teacher profile saved");
  };

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const requestVerification = async () => {
    if (!user) return;
    const { error } = await supabase.from("teacher_verifications").insert({
      user_id: user.id,
      status: "pending",
      message: "Teacher requested verification from profile page",
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setVerification("pending");
    toast.success("Verification requested. An admin will review it.");
  };

  const checklist = [
    { done: subjects.length > 0, label: "Add at least one subject" },
    { done: Number(rate) > 0, label: "Set your hourly rate" },
    { done: levels.length > 0, label: "Choose the levels you teach" },
    { done: bio.trim().length >= 30, label: "Write a short bio (30+ characters)" },
    { done: hasAvailability, label: "Add your weekly availability" },
    { done: verification === "approved", label: "Get verified" },
  ];

  if (!profile) return null;
  if (profile.account_type !== "teacher") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-sm text-muted-foreground">
        This page is only available to teacher accounts.
      </div>
    );
  }
  if (loading)
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-sm text-muted-foreground">Loading…</div>
    );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-display font-semibold">Edit Teacher Profile</h1>
      <p className="text-sm text-muted-foreground mt-1">
        This information is shown to students on your public profile and in Find Teachers.
      </p>

      <div className="mt-4 rounded-xl border border-border bg-card p-4">
        <p className="text-sm font-medium">
          Profile checklist ({checklist.filter((c) => c.done).length}/{checklist.length})
        </p>
        <p className="text-xs text-muted-foreground">
          Students can book you once you have a subject and an hourly rate.
        </p>
        <ul className="mt-2 grid sm:grid-cols-2 gap-1 text-sm">
          {checklist.map((c) => (
            <li key={c.label} className="flex items-center gap-2">
              {c.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground" />
              )}
              <span className={c.done ? "text-muted-foreground line-through" : ""}>{c.label}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center gap-3">
          {verification === "approved" ? (
            <span className="text-sm text-emerald-600 flex items-center gap-1">
              <BadgeCheck className="h-4 w-4" /> Verified teacher
            </span>
          ) : verification === "pending" ? (
            <span className="text-sm text-muted-foreground">
              Verification request pending review
            </span>
          ) : (
            <Button type="button" size="sm" variant="outline" onClick={requestVerification}>
              {verification === "rejected" ? "Request verification again" : "Request verification"}
            </Button>
          )}
        </div>
      </div>

      <form onSubmit={save} className="mt-6 space-y-5">
        <div className="space-y-1.5">
          <Label>Bio</Label>
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="min-h-32"
            placeholder="Describe your teaching experience, approach, and specialities…"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Subjects taught</Label>
          <DynamicSelect
            category="subject"
            value=""
            onChange={addSubject}
            options={SEED_SUBJECTS}
            placeholder="Add a subject…"
          />
          {subjects.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {subjects.map((s) => (
                <Badge key={s} variant="secondary" className="gap-1">
                  {s}
                  <button type="button" onClick={() => removeSubject(s)} aria-label={`Remove ${s}`}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Levels you teach</Label>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => toggle(levels, setLevels, l)}
                className={`text-xs px-3 py-1.5 rounded-full border ${levels.includes(l) ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Languages you teach in</Label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => toggle(languages, setLanguages, l)}
                className={`text-xs px-3 py-1.5 rounded-full border ${languages.includes(l) ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Hourly rate (USD)</Label>
            <Input
              type="number"
              min="0"
              step="1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="25"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Years of experience</Label>
            <Input
              type="number"
              min="0"
              step="1"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="3"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Timezone</Label>
          <Input value={tz} onChange={(e) => setTz(e.target.value)} placeholder="Africa/Kampala" />
          <p className="text-xs text-muted-foreground">
            Used to convert your availability into students' local time.
          </p>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
