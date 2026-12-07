import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Check } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { LoadingState } from "@/components/states";
import { ArenaPreview } from "@/components/landing/arena-preview";
import { FlipStudyCard, SchoolXpTier, TrustVisual } from "@/components/landing/showcase-visuals";

export const Route = createFileRoute("/")({
  head: () => pageHead({ title: "Learn from real teachers. Practise. Compete.", path: "/" }),
  component: LandingPage,
});

const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Biology",
  "Chemistry",
  "Economics",
  "Computer Science",
  "Languages",
];

const primaryBtn =
  "inline-flex h-12 items-center justify-center rounded-lg bg-[#15803d] px-6 text-base font-semibold text-white transition-colors hover:bg-[#166534] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]";
const secondaryBtn =
  "inline-flex h-12 items-center justify-center rounded-lg border border-[#121212] bg-transparent px-6 text-base font-semibold text-[#121212] transition-colors hover:bg-[#121212] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]";

function LandingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Signed-in users go to their dashboard; visitors see the page immediately (SEO, slow networks).
  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard-route", replace: true });
  }, [user, loading, navigate]);

  if (user) {
    return (
      <div className="min-h-[50vh] grid place-items-center">
        <LoadingState label="Loading" />
      </div>
    );
  }

  return (
    <div className="bg-[#faf9f6] text-[#121212]">
      {/* Hero */}
      <section className="mx-auto grid max-w-[1200px] gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[55fr_45fr] lg:gap-14 lg:pb-28 lg:pt-20">
        <div className="min-w-0">
          <p
            style={{ "--i": 0 } as React.CSSProperties}
            className="hero-in inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-[#e5e4df] bg-white px-4 py-1.5 text-sm font-medium text-[#525252]"
          >
            <span>Verified Teachers</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-[#d97706]" />
            <span>Community Study Hub</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-[#d97706]" />
            <span>The Arena</span>
          </p>

          <h1
            style={{ "--i": 1 } as React.CSSProperties}
            className="hero-in font-editorial mt-6 text-[clamp(2.6rem,6.2vw,4.75rem)] font-medium leading-[1.02] text-[#121212]"
          >
            Learn from real teachers.
            <br />
            Practise. Compete.
          </h1>

          <p
            style={{ "--i": 2 } as React.CSSProperties}
            className="hero-in mt-6 max-w-[34rem] text-lg leading-relaxed text-[#525252]"
          >
            Book a verified teacher for one-to-one lessons, study from notes and past papers shared
            by the community, and earn XP in the Arena for yourself and your school.
          </p>

          <div
            style={{ "--i": 3 } as React.CSSProperties}
            className="hero-in mt-8 flex flex-wrap gap-3"
          >
            <Link to="/auth" search={{ tab: "signup" }} className={primaryBtn}>
              Start learning free
            </Link>
            <Link to="/auth" search={{ tab: "signup" }} className={secondaryBtn}>
              Apply to teach
            </Link>
          </div>

          <div style={{ "--i": 4 } as React.CSSProperties} className="hero-in mt-10">
            <p className="text-sm font-medium text-[#525252]">Find a teacher by subject</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <li key={s}>
                  <Link
                    to="/find-teachers"
                    search={{ q: s }}
                    className="inline-flex h-10 items-center rounded-full border border-[#e5e4df] bg-white px-4 text-[0.95rem] font-medium text-[#121212] transition-colors hover:border-[#15803d] hover:bg-[#e8f3ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
                  >
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ "--i": 2 } as React.CSSProperties} className="hero-in min-w-0 lg:pt-4">
          <ArenaPreview />
        </div>
      </section>

      {/* Feature showcase */}
      <div className="border-t border-[#e5e4df]">
        <FeatureRow
          title="Teachers you can trust."
          body="Every teacher with a tick has had their credentials checked by Leatha. Compare subjects, levels, languages and rates, then book a time from their real availability."
          points={[
            "Credentials reviewed before the verified badge appears",
            "Book one-to-one lessons at times the teacher has opened up",
          ]}
          cta={{ to: "/find-teachers", label: "Find teachers" }}
          visual={<TrustVisual />}
        />
        <FeatureRow
          flip
          tinted
          title="Community notes & past papers."
          body="Learners and teachers share notes, past papers and study guides. Each resource carries a quality score, so the most useful material rises to the top."
          points={[
            "Search by subject, level and exam board",
            "Marking guides alongside questions, so you can check your own work",
          ]}
          cta={{ to: "/resources", label: "Browse resources" }}
          visual={<FlipStudyCard />}
        />
        <FeatureRow
          title="Lift your school in the Arena."
          body="Solve a daily challenge and the XP counts twice: once for you and once for your school's place in the table. Small, steady practice moves a whole school up."
          points={[
            "Daily questions and open challenges across subjects",
            "School standings update as students earn XP",
          ]}
          cta={{ to: "/arena/schools", label: "See school standings" }}
          visual={<SchoolXpTier />}
        />
      </div>

      {/* Teacher recruitment */}
      <section className="border-y border-[#e5e4df] bg-[#efede6]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between md:py-20">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-[clamp(2rem,4vw,3rem)] font-medium leading-tight">
              Teach on Leatha.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#525252]">
              Qualified teachers can publish lessons, set their own rates and open the hours that
              suit them. Verify your credentials once and earn a badge that learners can see on your
              profile.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/auth" search={{ tab: "signup" }} className={primaryBtn}>
              Apply to teach
            </Link>
            <Link to="/find-teachers" className={secondaryBtn}>
              See teacher profiles
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureRow({
  title,
  body,
  points,
  cta,
  visual,
  flip,
  tinted,
}: {
  title: string;
  body: string;
  points: string[];
  cta: { to: "/find-teachers" | "/resources" | "/arena/schools"; label: string };
  visual: React.ReactNode;
  flip?: boolean;
  tinted?: boolean;
}) {
  return (
    <section className={tinted ? "border-y border-[#e5e4df] bg-[#f5f4ef]" : ""}>
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-16 md:py-24">
        <div className={flip ? "md:order-2" : ""}>
          <h2 className="font-editorial text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.08]">
            {title}
          </h2>
          <p className="mt-5 max-w-[32rem] text-lg leading-relaxed text-[#525252]">{body}</p>
          <ul className="mt-6 max-w-[32rem] divide-y divide-[#e5e4df] border-y border-[#e5e4df]">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 py-3 text-[1.02rem]">
                <Check className="mt-1 h-4 w-4 shrink-0 text-[#15803d]" aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <Link
            to={cta.to}
            className="mt-6 inline-flex items-center text-base font-semibold text-[#15803d] underline underline-offset-4 hover:text-[#166534] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803d]"
          >
            {cta.label}
          </Link>
        </div>
        <div className={cn("min-w-0", flip && "md:order-1")}>{visual}</div>
      </div>
    </section>
  );
}
