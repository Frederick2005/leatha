import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BarChart3, Medal } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { LoadingState, EmptyState } from "@/components/states";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/arena/schools")({
  head: () =>
    pageHead({
      title: "School rankings",
      description: "Schools ranked by the XP their students earn in the Arena.",
      path: "/arena/schools",
    }),
  component: SchoolsArena,
});

interface Row {
  school: string;
  students: number;
  solvers: number;
  total_solves: number;
  total_xp: number;
  rank: number;
}

function SchoolsArena() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void supabase.rpc("school_arena_rankings" as never).then(({ data }) => {
      setRows((data ?? []) as unknown as Row[]);
      setLoading(false);
    });
  }, []);

  const mine = profile?.school?.trim().toLowerCase();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center">
        <BarChart3 className="h-10 w-10 mx-auto text-primary" />
        <h1 className="font-display text-2xl font-bold mt-2">School competition</h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
          Schools are ranked by the XP their students earn solving Arena challenges. Solve more to
          lift your school up the table.
        </p>
      </div>

      {loading ? (
        <LoadingState label="Loading school rankings" />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<BarChart3 aria-hidden />}
          title="No schools on the board yet"
          description="Add your school in Settings and solve a challenge to get on the board."
        />
      ) : (
        <ol className="mt-6 space-y-2">
          {rows.map((r) => {
            const isMine = mine && r.school.trim().toLowerCase() === mine;
            return (
              <li
                key={r.school}
                className={cn(
                  "rounded-xl border bg-card p-4 flex items-center gap-4",
                  isMine ? "border-primary" : "border-border",
                )}
              >
                <div className="w-8 text-center font-display font-bold text-lg">
                  {r.rank <= 3 ? (
                    <Medal
                      className={cn(
                        "h-6 w-6 mx-auto",
                        r.rank === 1 && "text-warning",
                        r.rank === 2 && "text-slate-400",
                        r.rank === 3 && "text-warning",
                      )}
                    />
                  ) : (
                    r.rank
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">
                    {r.school}
                    {isMine && <span className="ml-2 text-xs text-primary">Your school</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {r.students} students · {r.solvers} solving · {r.total_solves} solves
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums">{r.total_xp.toLocaleString()}</p>
                  <p className="text-[10px] uppercase text-muted-foreground">XP</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
