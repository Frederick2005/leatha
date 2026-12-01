import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Library,
  MessageCircle,
  Search,
  Swords,
  Trophy,
  Building2,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/states";
import { Reveal } from "@/components/reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Leatha — Learn from real teachers. Practise. Compete." },
      {
        name: "description",
        content:
          "Find verified teachers, study from shared notes and past papers, and sharpen your skills in the Arena. Built for learners and schools in East Africa.",
      },
      { property: "og:title", content: "Leatha — Learn from real teachers. Practise. Compete." },
      {
        property: "og:description",
        content: "Verified teachers, free study resources and a skills Arena for your school.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Logged-in users see the dashboard, not the marketing landing.
  useEffect(() => {
    if (!loading && user) {
      navigate({ to: "/dashboard-route", replace: true });
    }
  }, [user, loading, navigate]);

  // Show the landing immediately for visitors (slow networks, SEO); only signed-in users get the redirect spinner.
  if (user) {
    return (
      <div className="min-h-[50vh] grid place-items-center">
        <LoadingState label="Loading" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-4 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-primary uppercase tracking-wider mb-5 px-3 py-1 rounded-full bg-primary-muted border border-primary/20">
            <GraduationCap className="h-3 w-3" aria-hidden /> Learning for East Africa
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight">
            Learn from real teachers.
            <br />
            <span className="bg-gradient-to-br from-primary to-primary-glow bg-clip-text pb-1 text-transparent inline-block">
              Practise. Compete.
            </span>
          </h1>
          <p className="text-muted-foreground mt-6 max-w-2xl mx-auto text-lg">
            Find a verified teacher, study from notes and past papers shared by the community, and
            sharpen your skills in the Arena, where your school climbs the table with you.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
            <Button asChild size="lg" className="gap-2">
              <Link to="/find-teachers">
                <Search className="h-4 w-4" aria-hidden /> Find a teacher
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="gap-2">
              <Link to="/resources">
                <Library className="h-4 w-4" aria-hidden /> Browse resources
              </Link>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link to="/auth" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>

      {/* Three pillars */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <Reveal>
          <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-center">
            Everything you need to get ahead
          </h2>
          <p className="text-muted-foreground text-center mt-3 max-w-2xl mx-auto">
            Three ways to learn, all in one place.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4 mt-12">
          <Reveal>
            <Pillar
              icon={BadgeCheck}
              title="Teachers you can trust"
              text="Browse teachers by subject, level, language and price. A tick means Leatha has checked their credentials. Book a lesson when it suits you."
              to="/find-teachers"
              cta="Find teachers"
            />
          </Reveal>
          <Reveal delay={0.08}>
            <Pillar
              icon={Library}
              title="Resources from the community"
              text="Notes, past papers and study guides shared by teachers and learners, with a quality score so the best material rises to the top."
              to="/resources"
              cta="Browse resources"
            />
          </Reveal>
          <Reveal delay={0.16}>
            <Pillar
              icon={Swords}
              title="The Arena"
              text="Solve challenges, take on daily problems and battle other learners. Earn XP for yourself and for your school."
              to="/arena"
              cta="Enter the Arena"
            />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface border-y border-border">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-center">
              How Leatha works
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-8 mt-12">
            <Step icon={Search} title="Find your teacher">
              Search by subject and level, compare teachers and book a time that works for you.
            </Step>
            <Step icon={MessageCircle} title="Learn and ask">
              Study lessons and shared resources, and message teachers once you have an account.
            </Step>
            <Step icon={Trophy} title="Practise and rise">
              Solve Arena challenges to build skills and lift your school up the rankings.
            </Step>
          </div>
        </div>
      </section>

      {/* For teachers and schools */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-4">
          <Reveal>
            <div className="h-full rounded-xl border border-border bg-card p-6">
              <CalendarCheck className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="font-display text-xl font-semibold mt-3">Teach on Leatha</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Publish lessons, set your own rate and availability, and let learners find you.
                Verified teachers get a tick on their profile.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="h-full rounded-xl border border-border bg-card p-6">
              <Building2 className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="font-display text-xl font-semibold mt-3">
                Put your school on the board
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Schools are ranked by the XP their students earn in the Arena. See where yours
                stands and help it climb.
              </p>
              <Link
                to="/arena/schools"
                className="mt-3 inline-flex items-center gap-1 text-sm text-primary hover:underline underline-offset-4"
              >
                See the school rankings <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 pb-20 text-center">
        <BookOpen className="h-10 w-10 mx-auto text-primary mb-4" aria-hidden />
        <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
          Start learning today
        </h2>
        <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
          Create a free account to book teachers, save resources, chat and join the Arena.
        </p>
        <div className="mt-8">
          <Button asChild size="lg" className="gap-2">
            <Link to="/auth">Create your account</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-5xl mx-auto px-4 py-8 text-center text-xs text-muted-foreground">
          <span className="font-display font-semibold text-foreground">Leatha</span> · Learn from
          real teachers. Practise. Compete.
        </div>
      </footer>
    </div>
  );
}

function Pillar({
  icon: Icon,
  title,
  text,
  to,
  cta,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
  to: "/find-teachers" | "/resources" | "/arena";
  cta: string;
}) {
  return (
    <div className="h-full rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition-colors flex flex-col">
      <div className="h-10 w-10 rounded-md bg-primary-muted text-primary grid place-items-center mb-3">
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 flex-1">{text}</p>
      <Link
        to={to}
        className="mt-4 inline-flex items-center gap-1 text-sm text-primary hover:underline underline-offset-4"
      >
        {cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </Link>
    </div>
  );
}

function Step({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal className="text-center">
      <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground grid place-items-center mx-auto">
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <h3 className="mt-4 font-semibold text-lg">{title}</h3>
      <p className="text-sm text-muted-foreground mt-2">{children}</p>
    </Reveal>
  );
}
