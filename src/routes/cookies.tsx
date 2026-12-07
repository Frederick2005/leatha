import { createFileRoute } from "@tanstack/react-router";
import { A, LegalLayout, P, UL, type LegalSection } from "@/components/legal-layout";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/cookies")({
  head: () =>
    pageHead({
      title: "Cookie Policy",
      description:
        "The cookies and browser storage Leatha uses: essential sign-in storage versus optional preferences, in plain language.",
      path: "/cookies",
    }),
  component: CookiesPage,
});

const code = (s: string) => (
  <code className="rounded bg-muted px-1.5 py-0.5 text-[0.88em] text-foreground">{s}</code>
);

const sections: LegalSection[] = [
  {
    id: "what",
    title: "What this covers",
    body: (
      <>
        <P>
          Cookies are small files a website saves on your device. Leatha also uses similar browser
          storage, called local storage and session storage. This page covers all of them and calls
          them "cookies" for short.
        </P>
        <P>Leatha does not use advertising cookies and does not track you across other websites.</P>
      </>
    ),
  },
  {
    id: "essential",
    title: "Essential storage (always on)",
    body: (
      <>
        <P>
          Leatha cannot work without these. They keep you signed in and protect your account, so
          they are not optional and do not need consent.
        </P>
        <UL>
          <li>
            {code("sb-…-auth-token")}: your sign-in session from our sign-in provider, so you stay
            signed in as you move between pages.
          </li>
          <li>
            {code("sc_last_activity")}: when you were last active, so we can sign you out of an
            abandoned session.
          </li>
          <li>
            {code("invite_ref")}: remembers an invitation link until you finish creating your
            account (removed afterwards, and only kept for the browser session).
          </li>
          <li>
            The offline page cache used by the installable app, so Leatha opens on a weak
            connection.
          </li>
        </UL>
      </>
    ),
  },
  {
    id: "preferences",
    title: "Preferences (remembered choices)",
    body: (
      <>
        <P>These make Leatha feel the way you left it. You can clear them at any time.</P>
        <UL>
          <li>
            {code("leatha.theme")} and {code("leatha.dark")}: your colour theme and light or dark
            mode.
          </li>
          <li>{code("leatha:sidebar:collapsed")}: whether the side menu is collapsed.</li>
          <li>{code("pwa-dismissed")}: that you dismissed the "install the app" prompt.</li>
        </UL>
      </>
    ),
  },
  {
    id: "analytics",
    title: "Usage measurement and personalisation (optional)",
    body: (
      <>
        <P>
          When you are signed in, Leatha records simple usage events, such as which features are
          used, together with a random session identifier ({code("leatha_session")}, kept only for
          the browser session) and whether you use a phone or a computer. We keep this in our own
          database to fix problems and improve Leatha. We do not send it to third-party analytics or
          advertising companies.
        </P>
        <P>
          <strong>Personalised suggestions</strong> use the subjects and levels you choose to rank
          resources. This is optional: you can turn it off under "Your interests" on the{" "}
          <A to="/resources">Resources</A> page, and Leatha still works the same without it.
        </P>
      </>
    ),
  },
  {
    id: "third",
    title: "Third-party services",
    body: (
      <P>
        Our hosting, database and sign-in providers (Cloudflare and Supabase) and our lesson-room
        provider (LiveKit) may set or read storage that is strictly needed for security, session
        handling and connecting calls. If we add a payment provider, it may set its own essential
        cookies on its payment screen. We do not add social media or advertising trackers.
      </P>
    ),
  },
  {
    id: "manage",
    title: "Managing cookies",
    body: (
      <>
        <P>
          You can view and clear cookies and site storage in your browser settings. If you clear
          essential storage you will be signed out, and if you clear preferences Leatha will go back
          to its defaults. Blocking essential storage will stop you signing in.
        </P>
        <P>
          Questions about cookies? See the <A to="/privacy">Privacy Policy</A> or contact us through{" "}
          <A to="/feedback">Feedback</A>. We will update this page, and its date, if our use of
          cookies changes.
        </P>
      </>
    ),
  },
];

function CookiesPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      current="/cookies"
      sections={sections}
      intro={
        <P>
          What Leatha stores in your browser, what is essential for signing in, and what is just
          your own preferences.
        </P>
      }
    />
  );
}
