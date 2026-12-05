import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trophy, Crown, Medal } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageContainer, PageHeader } from "@/components/page";
import { LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";

export const Route = createFileRoute("/leaderboard")({
  head: () =>
    pageHead({
      title: "Contribution Leaderboard",
      description: "Top contributors ranked by the points their lessons earn.",
      path: "/leaderboard",
    }),
  component: () => <LeaderboardPage />,
});

interface Row {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  points: number;
  lesson_count: number;
  fork_received_count: number;
}

function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url, points, lesson_count, fork_received_count")
      .order("points", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        setRows((data ?? []) as Row[]);
        setLoading(false);
      });
  }, []);

  return (
    <PageContainer size="narrow">
      <PageHeader
        title="Contribution Leaderboard"
        icon={<Trophy aria-hidden />}
        description="Top contributors, ranked by the points their lessons earn. Looking for Arena XP? See the Arena Leaderboard."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/arena/leaderboard">Arena Leaderboard</Link>
          </Button>
        }
      />

      {loading ? (
        <LoadingState label="Loading leaderboard" />
      ) : (
        <div className="rounded-lg border border-border bg-card divide-y divide-border">
          {rows.map((r, i) => (
            <Link
              key={r.id}
              to="/u/$username"
              params={{ username: r.username }}
              className="flex items-center gap-3 p-3 hover:bg-accent transition-colors"
            >
              <div className="w-8 text-center font-mono text-sm">
                {i === 0 ? (
                  <Crown className="h-5 w-5 text-warning mx-auto" />
                ) : i === 1 ? (
                  <Medal className="h-5 w-5 text-muted-foreground mx-auto" />
                ) : i === 2 ? (
                  <Medal className="h-5 w-5 text-warning/70 mx-auto" />
                ) : (
                  <span className="text-muted-foreground">{i + 1}</span>
                )}
              </div>
              <UserAvatar name={r.display_name ?? r.username} url={r.avatar_url} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{r.display_name ?? r.username}</p>
                <p className="text-xs font-mono text-muted-foreground truncate">@{r.username}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-primary">{r.points} pts</p>
                <p className="text-xs text-muted-foreground">
                  {r.lesson_count}L · {r.fork_received_count}F
                </p>
              </div>
            </Link>
          ))}
          {rows.length === 0 && (
            <div className="p-10 text-center text-muted-foreground text-sm">No users yet.</div>
          )}
        </div>
      )}
    </PageContainer>
  );
}
