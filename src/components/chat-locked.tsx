import { Link } from "@tanstack/react-router";
import { Lock, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown in place of chat / direct messages / calls while chat is switched off. */
export function ChatLocked() {
  return (
    <div className="flex-1 grid place-items-center p-6">
      <div className="max-w-md text-center space-y-4 rounded-2xl border border-border bg-card p-8">
        <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 text-primary grid place-items-center">
          <MessagesSquare className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold flex items-center justify-center gap-2">
          <Lock className="h-4 w-4 text-muted-foreground" /> Chat is coming soon
        </h1>
        <p className="text-sm text-muted-foreground">
          Messaging and calls are not open yet. You can still read lessons, browse resources, find
          teachers and book sessions.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild>
            <Link to="/explore">Explore lessons</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/resources">Browse resources</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
