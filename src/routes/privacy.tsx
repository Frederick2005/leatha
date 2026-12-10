import { createFileRoute } from "@tanstack/react-router";
import { A, LegalLayout, P, UL, type LegalSection } from "@/components/legal-layout";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      title: "Privacy Policy",
      description:
        "What Leatha collects, how it is stored and protected, how we treat students' and minors' data, and how to export or delete your account.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Who we are and what this covers",
    body: (
      <>
        <P>
          Leatha runs the learning platform at this website. This policy explains what personal
          information we collect, why, who sees it, how long we keep it, and what choices you have.
          We collect only what we need to run the service.
        </P>
        <P>
          For the information you give us when you sign up and use Leatha, Leatha is the party that
          decides how it is used (the "controller" in data-protection law). We follow the data
          protection laws that apply to us, including Uganda's Data Protection and Privacy Act,
          2019.
        </P>
      </>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <UL>
        <li>
          <strong>Account details:</strong> email address, username, display name, password (stored
          only as a secure hash by our sign-in provider), account type, and optional profile details
          such as photo, bio, school, grade, location and subjects.
        </li>
        <li>
          <strong>Teacher details:</strong> subjects, qualifications, rates and availability, and
          the documents you upload for verification, such as certificates.
        </li>
        <li>
          <strong>Learning activity:</strong> lessons you view or complete, resources you share,
          save or rate, quizzes and Arena answers, XP, streaks, rankings and the school you
          represent.
        </li>
        <li>
          <strong>Messages and calls:</strong> direct messages, attachments and voice notes you
          send, and call or lesson-room session records (who joined and when). We do not record
          lesson audio or video.
        </li>
        <li>
          <strong>Bookings and payments:</strong> appointments, times, status, prices, the payment
          method you choose, the phone number you give for mobile money, and payment and payout
          status. We do not store card numbers or mobile money PINs.
        </li>
        <li>
          <strong>Usage and device data:</strong> events such as sign-ins, searches, lesson views
          and feature use, a session identifier, and whether you use a phone or computer. We record
          these for signed-in users to keep Leatha working and to improve it.
        </li>
        <li>
          <strong>Reports and feedback:</strong> what you send through Feedback or Help, including
          any contact details you add, and reports about content or behaviour.
        </li>
        <li>
          <strong>Settings and preferences:</strong> theme, interests you choose for suggestions,
          and whether you allow personalised suggestions.
        </li>
      </UL>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <UL>
        <li>To create your account, sign you in and keep it secure.</li>
        <li>To show profiles, lessons, resources, rankings and school standings.</li>
        <li>To run bookings, messages, lesson rooms, payments and teacher payouts.</li>
        <li>
          To check teacher credentials and keep the community safe, including moderation and
          detecting cheating in the Arena.
        </li>
        <li>
          To calculate quality scores and show relevant resources, if you allow personalised
          suggestions.
        </li>
        <li>To send service messages, such as booking updates and security notices.</li>
        <li>To fix problems, measure what works and improve Leatha.</li>
        <li>To meet legal duties and to resolve disputes.</li>
      </UL>
    ),
  },
  {
    id: "sharing",
    title: "Who can see it",
    body: (
      <>
        <P>
          <strong>Other members.</strong> Your username, display name, photo, bio, school, subjects,
          shared lessons and resources, ratings, XP and Arena standing can be seen by other people.
          Your school's total XP appears in public school standings. Do not put anything in your
          public profile that you want to keep private. Direct messages are visible only to the
          people in the conversation, and to moderators when a message is reported or a safety
          review is needed.
        </P>
        <P>
          <strong>Bookings.</strong> A teacher sees the details a student gives to arrange a lesson,
          such as name, subject, time and notes. Teachers do not see a student's payment details.
        </P>
        <P>
          <strong>Service providers.</strong> We use trusted companies to run Leatha: hosting and
          network delivery (Cloudflare), database, sign-in and file storage (Supabase), real-time
          audio and video for lesson rooms (LiveKit), and, where payments are enabled, a licensed
          payment provider. They process data on our instructions and only for these purposes.
        </P>
        <P>
          <strong>Legal and safety.</strong> We may share information when the law requires it, to
          protect a child or anyone at risk, or to enforce our terms.
        </P>
        <P>
          <strong>We do not sell your personal information</strong>, and we do not show advertising
          based on it.
        </P>
      </>
    ),
  },
  {
    id: "storage",
    title: "Where it is stored and how we protect it",
    body: (
      <>
        <P>
          Your information is stored with the providers above, in data centres that may be outside
          your country. Where we transfer personal data internationally, we rely on providers with
          appropriate safeguards.
        </P>
        <P>
          Data is encrypted in transit. Access to the database is restricted by row-level security
          rules, so members can read only what they are allowed to see, and staff access is limited
          to people who need it to support the service. No system is perfectly secure. If a breach
          puts your information at risk, we will tell the people affected and the regulator as the
          law requires.
        </P>
      </>
    ),
  },
  {
    id: "children",
    title: "Students and under-18s",
    body: (
      <>
        <P>
          Leatha is for learners aged 13 and over. Learners under 18 need the permission of a parent
          or guardian. Where consent is required for an account, features such as messaging and
          booking stay limited until that permission is recorded. For these accounts we collect only
          what the service needs: date of birth, a parent or guardian contact, and the status and
          time of their consent.
        </P>
        <UL>
          <li>
            Where a parent or guardian contact is on file, they receive booking confirmations and
            reminders by email.
          </li>
          <li>
            We do not use under-18 data for advertising, and personalised suggestions are limited to
            learning subjects.
          </li>
          <li>
            A parent or guardian can ask to see, correct or delete their child's data at any time
            using the contact route below.
          </li>
          <li>
            If we learn that a child under 13 has an account, we will close it and delete the data.
          </li>
        </UL>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <>
        <P>
          We keep your information while your account is open. When you ask us to delete your
          account, we remove your profile, messages, uploads and settings, and detach or anonymise
          activity that other members rely on (for example, XP counted in a school's total).
        </P>
        <P>
          We may keep a limited record for longer where the law requires it, for example payment and
          payout records for accounting and tax, or records needed to deal with a safety report or
          dispute. Routine backups are overwritten on a regular cycle.
        </P>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights and choices",
    body: (
      <>
        <P>You have the right to:</P>
        <UL>
          <li>
            see the personal information we hold about you and get a copy you can take elsewhere
            (export);
          </li>
          <li>
            correct information that is wrong, most of it from your profile and{" "}
            <A to="/settings">Settings</A>;
          </li>
          <li>delete your account and personal information;</li>
          <li>
            object to or limit certain uses, such as personalised suggestions, which you can turn
            off under "Your interests" on the Resources page;
          </li>
          <li>withdraw consent where we rely on it;</li>
          <li>
            complain to the data protection authority in your country, such as Uganda's Personal
            Data Protection Office.
          </li>
        </UL>
        <P>
          To export or delete your data, send a request through <A to="/feedback">Feedback</A> from
          the email address on your account, or use <A to="/help">Help</A>. We may need to confirm
          it is you. We aim to respond within 30 days.
        </P>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <>
        <P>
          If we change this policy we will update the date above and, for significant changes, tell
          signed-in users in the app. The <A to="/cookies">Cookie Policy</A> explains the browser
          storage we use.
        </P>
        <P>
          For privacy questions or requests, contact us through <A to="/feedback">Feedback</A>.
        </P>
      </>
    ),
  },
];

function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      current="/privacy"
      sections={sections}
      intro={
        <P>
          We collect what we need to run lessons, bookings and the Arena, keep students safe, and
          nothing more. This page says what that is and what you can do about it.
        </P>
      }
    />
  );
}
