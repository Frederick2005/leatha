import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/page";
import { EmptyState, LoadingState } from "@/components/states";
import { useAuth } from "@/providers/auth-provider";

/** Chat is for signed-in users: visitors without an account are asked to create one first. */
export function ChatGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState />;
  if (user) return <>{children}</>;
  const redirect = typeof window === "undefined" ? "/messages" : window.location.pathname;
  return (
    <PageContainer size="narrow" className="py-10">
      <EmptyState
        icon={<MessagesSquare aria-hidden />}
        title="Create an account to chat"
        description="Messages and calls are for members. Create a free account or sign in to message teachers and classmates. You can still read lessons and browse resources without one."
        action={
          <>
            <Button asChild>
              <Link to="/auth" search={{ redirect }}>
                Create account / Sign in
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/explore">Keep exploring</Link>
            </Button>
          </>
        }
      />
    </PageContainer>
  );
}
