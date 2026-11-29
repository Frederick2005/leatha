import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Note {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

/** Bell with unread count; refreshes every minute and whenever it is opened. */
export function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications" as never)
      .select("id, type, title, body, link, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    setNotes((data ?? []) as unknown as Note[]);
  }, [user]);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 60_000);
    return () => clearInterval(t);
  }, [load]);

  if (!user) return null;
  const unread = notes.filter((n) => !n.read_at).length;

  const markAll = async () => {
    const ids = notes.filter((n) => !n.read_at).map((n) => n.id);
    if (!ids.length) return;
    setNotes((ns) => ns.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    await supabase
      .from("notifications" as never)
      .update({ read_at: new Date().toISOString() } as never)
      .in("id", ids);
  };

  const openNote = async (n: Note) => {
    setOpen(false);
    if (!n.read_at) {
      setNotes((ns) =>
        ns.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)),
      );
      await supabase
        .from("notifications" as never)
        .update({ read_at: new Date().toISOString() } as never)
        .eq("id", n.id);
    }
    if (n.link) void navigate({ to: n.link as never });
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) void load();
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold grid place-items-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border">
          <span className="text-sm font-semibold">Notifications</span>
          <button
            type="button"
            className="text-xs text-primary hover:underline disabled:opacity-40"
            onClick={() => void markAll()}
            disabled={unread === 0}
          >
            Mark all read
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {notes.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              Nothing yet. Messages, bookings, comments and follows show up here.
            </p>
          ) : (
            notes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => void openNote(n)}
                className="w-full text-left px-3 py-2.5 border-b border-border/60 hover:bg-accent flex gap-2"
              >
                <span
                  className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${n.read_at ? "bg-transparent" : "bg-primary"}`}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium truncate">{n.title}</span>
                  {n.body && (
                    <span className="block text-xs text-muted-foreground line-clamp-2">
                      {n.body}
                    </span>
                  )}
                  <span className="block text-[10px] text-muted-foreground mt-0.5">
                    {formatDistanceToNowStrict(new Date(n.created_at))} ago
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
