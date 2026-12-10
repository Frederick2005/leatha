import { createFileRoute } from "@tanstack/react-router";
import { A, LegalLayout, P, UL, type LegalSection } from "@/components/legal-layout";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead({
      title: "Terms of Service",
      description:
        "The rules for using Leatha: accounts, teachers and bookings, shared study resources, and fair play in the Arena.",
      path: "/terms",
    }),
  component: TermsPage,
});

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About Leatha and these terms",
    body: (
      <>
        <P>
          Leatha is a learning platform where students find verified teachers, share and study
          community resources, and practise in the Arena. By creating an account or using Leatha you
          agree to these terms and to our <A to="/privacy">Privacy Policy</A> and{" "}
          <A to="/cookies">Cookie Policy</A>. If you do not agree, please do not use Leatha.
        </P>
        <P>
          Leatha provides the tools that connect learners and teachers. We are not a school, and we
          do not employ the teachers who use the platform.
        </P>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <>
        <UL>
          <li>
            <strong>Who can join.</strong> You must be at least 13. If you are under 18, you need
            the permission of a parent or guardian, and some features (such as booking lessons and
            messaging) may stay locked until that permission is recorded.
          </li>
          <li>
            <strong>Account types.</strong> Leatha has student, teacher and administrator accounts.
            Only teachers can create lessons. Students can share resources, join the Arena and book
            teachers. Administrator roles are assigned by Leatha staff and are never self-service.
          </li>
          <li>
            <strong>Accurate details.</strong> Give true information, including your school if you
            add one, and keep it up to date. Do not pretend to be someone else.
          </li>
          <li>
            <strong>Keep your login safe.</strong> You are responsible for what happens under your
            account. Tell us straight away if you think someone else has access.
          </li>
          <li>
            <strong>One person, one account.</strong> Do not create several accounts to gain XP,
            reviews or ratings.
          </li>
        </UL>
      </>
    ),
  },
  {
    id: "teachers",
    title: "Teachers, bookings and payments",
    body: (
      <>
        <P>
          <strong>Teachers are independent.</strong> A teacher on Leatha is an independent
          professional, not an employee or agent of Leatha. A booking is an agreement between the
          student (or their parent or guardian) and the teacher. Leatha supplies the booking,
          messaging, lesson-room and payment tools.
        </P>
        <P>
          <strong>Verification.</strong> A verified tick means a Leatha reviewer checked the
          documents the teacher provided, such as certificates and teaching history. It is not a
          guarantee of teaching quality, results or conduct, and it is not a criminal background
          check unless we say so on the profile. Please read the{" "}
          <A to="/legal">teacher verification notice</A> and use your own judgement, especially for
          younger learners.
        </P>
        <P>
          <strong>Booking requests.</strong> Teachers set their own rates and availability. A
          booking request is not confirmed until the teacher accepts it and any required payment is
          made. A teacher may decline a request or suggest another time.
        </P>
        <P>
          <strong>Cancellations and refunds.</strong> The cancellation and refund terms for a
          booking are shown on the booking screen before you confirm, and they form part of the
          booking. They cover how late a cancellation can be, what refund applies, and what happens
          if a teacher cancels or does not attend. Teachers who cancel late or miss lessons may see
          their quality score and visibility fall.
        </P>
        <P>
          <strong>Fees and payments.</strong> Prices are set by teachers. Leatha may charge a
          service fee or commission, which is shown before you pay. Where online payment is
          available, it is handled by a third-party payment provider; Leatha does not see or store
          your mobile money PIN or card number. Teachers are responsible for any taxes on their
          earnings.
        </P>
        <P>
          <strong>Keep it on Leatha.</strong> Please arrange and pay for lessons through the
          platform so that bookings, reviews and refunds work for everyone.
        </P>
        <P>
          <strong>Problems with a lesson.</strong> Report them from the appointment page or through{" "}
          <A to="/feedback">Feedback</A>. We will review the booking record and may adjust a refund
          or a teacher's rating where the facts support it.
        </P>
      </>
    ),
  },
  {
    id: "content",
    title: "Lessons, notes and past papers",
    body: (
      <>
        <P>
          <strong>You own your work.</strong> You keep ownership of the lessons, notes and other
          material you create. You give Leatha a non-exclusive, worldwide licence to host, display,
          share inside the platform and make it searchable, so the community can use it. This
          licence ends when you delete the content, except for copies that other users have already
          saved under the permissions you set and copies we must keep for legal reasons or in
          routine backups.
        </P>
        <P>
          <strong>Only share what you may share.</strong> Upload material you created or have
          permission to use. This applies especially to past papers and textbook extracts: examining
          bodies, publishers and authors keep their rights. Do not upload live exam papers, paid
          material you did not buy the right to share, or anyone's private information.
        </P>
        <UL>
          <li>
            <strong>No plagiarism.</strong> Do not present someone else's work as your own. Forked
            or adapted content must keep its credit to the original author.
          </li>
          <li>
            <strong>Be accurate.</strong> Marking guides and answers should be correct to the best
            of your knowledge. Mark opinion as opinion.
          </li>
          <li>
            <strong>Quality scoring.</strong> Ratings and reports help rank material. We may
            reorder, hide or remove content that is low quality, misleading, duplicated or
            off-topic, and we may adjust scores that have been manipulated.
          </li>
        </UL>
        <P>
          Rights holders can ask us to remove infringing material. See the{" "}
          <A to="/legal">copyright takedown process</A>.
        </P>
      </>
    ),
  },
  {
    id: "arena",
    title: "The Arena and fair play",
    body: (
      <>
        <P>
          The Arena is for honest practice. XP, streaks, rankings and school standings only mean
          something if everyone plays fairly. You must not:
        </P>
        <UL>
          <li>use bots, scripts, macros or any automation to answer, submit or farm XP;</li>
          <li>
            share live answers during battles or timed challenges, or use someone else to answer for
            you;
          </li>
          <li>create or use extra accounts to boost a score, a school's standing or a battle;</li>
          <li>
            exploit bugs, tamper with requests, or look for answers by interfering with the service;
          </li>
          <li>attach your account to a school you do not belong to.</li>
        </UL>
        <P>
          We monitor for unusual activity. If we find a breach, we may remove XP, reset a ranking,
          hide you from leaderboards, or suspend the account. A school's standing can be corrected
          if its XP came from unfair play. Tell us about suspected cheating through{" "}
          <A to="/feedback">Feedback</A>.
        </P>
      </>
    ),
  },
  {
    id: "conduct",
    title: "Messages and conduct",
    body: (
      <>
        <P>
          Messaging and chat are for signed-in members only. Be respectful. You must not harass,
          threaten, bully or discriminate against anyone, send spam or scams, share sexual or
          violent content, or share another person's private details.
        </P>
        <P>
          Adults must never ask a learner under 18 for personal contact details, photos, money or
          private meetings, and must keep lesson conversations about learning. We take child safety
          seriously and will report serious cases to the authorities. Anyone can report a message,
          profile or lesson from the platform or through <A to="/feedback">Feedback</A>.
        </P>
        <P>
          Moderators and administrators may review reported content, and messages that are part of a
          report or a safety investigation.
        </P>
      </>
    ),
  },
  {
    id: "enforcement",
    title: "Moderation, suspension and ending your account",
    body: (
      <>
        <P>
          If you break these terms, we may remove content, limit features, suspend or close your
          account, and in serious cases tell the relevant authorities. Where we can, we will tell
          you what happened and how to appeal through <A to="/feedback">Feedback</A>.
        </P>
        <P>
          You can stop using Leatha at any time and ask us to delete your account. See your rights
          in the <A to="/privacy">Privacy Policy</A>.
        </P>
      </>
    ),
  },
  {
    id: "liability",
    title: "Disclaimers and limits of liability",
    body: (
      <>
        <P>
          Leatha is provided "as is". We work to keep it running and accurate, but we cannot promise
          that it will always be available or error-free, or that any teacher, lesson or resource
          will meet your needs or lead to a particular exam result.
        </P>
        <P>
          To the extent the law allows, Leatha is not liable for the actions or advice of teachers
          or other users, for lost exam marks or opportunities, or for indirect or consequential
          loss. Nothing in these terms limits liability that cannot be limited by law, including for
          fraud or for death or personal injury caused by negligence.
        </P>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes, law and contact",
    body: (
      <>
        <P>
          We may update these terms as Leatha grows. We will change the date at the top and, for
          significant changes, tell signed-in users in the app. Using Leatha after a change means
          you accept the new terms.
        </P>
        <P>
          These terms are governed by the laws of Uganda, and disputes will be handled by the courts
          there, unless your local consumer law gives you the right to go elsewhere.
        </P>
        <P>
          Questions? Reach us through <A to="/feedback">Feedback</A> or <A to="/help">Help</A>.
        </P>
      </>
    ),
  },
];

function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      current="/terms"
      sections={sections}
      intro={
        <P>
          These terms explain how Leatha works for students, teachers and the community, and what we
          expect from everyone who uses it.
        </P>
      }
    />
  );
}
