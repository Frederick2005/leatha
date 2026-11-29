import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

/** Chat is for signed-in users: visitors without an account are asked to create one first. */
export function ChatGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-[50vh] grid place-items-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }
  if (user) return <>{children}</>;
  const redirect = typeof window === "undefined" ? "/messages" : window.location.pathname;
  return (
    <div className="flex-1 grid place-items-center p-6">
      <div className="max-w-md text-center space-y-4 rounded-2xl border border-border bg-card p-8">
        <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 text-primary grid place-items-center">
          <MessagesSquare className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold">Create an account to chat</h1>
        <p className="text-sm text-muted-foreground">
          Messages and calls are for members. Create a free account or sign in to message teachers
          and classmates. You can still read lessons and browse resources without one.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild>
            <Link to="/auth" search={{ redirect }}>
              Create account / Sign in
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/explore">Keep exploring</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
