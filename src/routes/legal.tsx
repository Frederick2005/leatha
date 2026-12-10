import { createFileRoute } from "@tanstack/react-router";
import { A, LegalLayout, P, UL, type LegalSection } from "@/components/legal-layout";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/legal")({
  head: () =>
    pageHead({
      title: "Legal & Safety",
      description:
        "Community guidelines, how to report abuse, the copyright takedown process for notes and past papers, and what teacher verification means.",
      path: "/legal",
    }),
  component: LegalPage,
});

const sections: LegalSection[] = [
  {
    id: "guidelines",
    title: "Community guidelines",
    body: (
      <>
        <P>Leatha works when it is a kind, honest place to learn. Everyone here agrees to:</P>
        <UL>
          <li>treat others with respect, and no harassment, hate, threats or bullying;</li>
          <li>keep conversations about learning, especially with learners under 18;</li>
          <li>share only work they made or have the right to share, and credit sources;</li>
          <li>play fairly in the Arena, with no bots, shared answers or extra accounts;</li>
          <li>keep personal details, such as phone numbers and addresses, private;</li>
          <li>report problems instead of taking matters into their own hands.</li>
        </UL>
        <P>
          The full rules are in the <A to="/terms">Terms of Service</A>. Breaking them can lead to
          content removal, lost XP, or a suspended account.
        </P>
      </>
    ),
  },
  {
    id: "report",
    title: "Report a safety problem",
    body: (
      <>
        <P>
          If someone makes you or another learner feel unsafe, report it. Use{" "}
          <A to="/feedback">Feedback</A> and choose the category{" "}
          <strong>Safety or abuse report</strong>. Include the username, what happened, where it
          happened (a lesson, message or resource link), and when. Reports are reviewed by
          moderators, and we act quickly on anything involving a child.
        </P>
        <P>
          If a person is in immediate danger, contact your local emergency services first. Leatha is
          not an emergency service.
        </P>
      </>
    ),
  },
  {
    id: "copyright",
    title: "Copyright and takedown notices",
    body: (
      <>
        <P>
          We respect the rights of authors, examining bodies and publishers. If you believe
          something uploaded to Leatha, such as notes, a past paper or a lesson, infringes your
          copyright, you can ask us to remove it under the US Digital Millennium Copyright Act
          (DMCA) or similar laws that apply to you.
        </P>
        <P>
          Send your notice through <A to="/feedback">Feedback</A> using the category{" "}
          <strong>Copyright notice</strong>, with the subject "Copyright takedown notice". Please
          include:
        </P>
        <UL>
          <li>your name, and an email address or phone number where we can reach you;</li>
          <li>a description of the work you own, or a link to where it is published;</li>
          <li>the address (URL) on Leatha of the material you want removed;</li>
          <li>
            a statement that you believe in good faith that the use is not authorised by you, your
            agent or the law;
          </li>
          <li>
            a statement that the information in your notice is accurate and, under penalty of
            perjury, that you are the owner or authorised to act for the owner;
          </li>
          <li>your electronic or typed signature.</li>
        </UL>
        <P>
          When we receive a complete notice we will promptly remove or disable access to the
          material and tell the member who posted it. Notices that are incomplete may be returned
          for more detail. Knowingly false notices can carry legal consequences.
        </P>
      </>
    ),
  },
  {
    id: "counter",
    title: "If your content was removed",
    body: (
      <>
        <P>
          If you think your material was removed by mistake or you have permission to use it, send a
          counter-notice through <A to="/feedback">Feedback</A> with the category{" "}
          <strong>Copyright notice</strong>. Include your name and contact details, the material and
          where it appeared before removal, a statement under penalty of perjury that you believe it
          was removed by mistake or misidentification, and your signature. We will pass it to the
          person who complained. Unless they start a court action, we may restore the material.
        </P>
        <P>Members who repeatedly post infringing material will have their accounts closed.</P>
      </>
    ),
  },
  {
    id: "verification",
    title: "Teacher verification notice",
    body: (
      <>
        <P>
          A verified tick on a teacher's profile means Leatha reviewed the documents the teacher
          submitted, such as teaching qualifications and employment history, and found them
          consistent. That is all it means.
        </P>
        <UL>
          <li>
            It is <strong>not</strong> a guarantee of teaching quality, results or availability.
          </li>
          <li>
            It is <strong>not</strong> a criminal record or child-safeguarding check, unless the
            profile says so.
          </li>
          <li>
            We rely on the documents and information supplied, and we cannot verify every detail
            independently.
          </li>
          <li>
            Teachers are independent professionals, not Leatha employees (see the{" "}
            <A to="/terms">Terms of Service</A>).
          </li>
        </UL>
        <P>
          Read teacher profiles and ratings, and for younger learners, parents and guardians should
          take part in choosing a teacher. If you think a teacher's credentials are false or their
          conduct is a concern, report it. We can remove the tick, suspend the account, or both.
        </P>
      </>
    ),
  },
  {
    id: "ip",
    title: "Leatha's own marks and content",
    body: (
      <P>
        The Leatha name, logo and the design and software of the platform belong to Leatha or its
        licensors. You may link to Leatha, but do not copy, scrape or resell the platform, or use
        our name or logo in a way that suggests we endorse you, without our written permission.
      </P>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <P>
        For anything covered here, use <A to="/feedback">Feedback</A> and pick the category that
        fits. For account help, see <A to="/help">Help</A>. Privacy requests are covered in the{" "}
        <A to="/privacy">Privacy Policy</A>.
      </P>
    ),
  },
];

function LegalPage() {
  return (
    <LegalLayout
      title="Legal & Safety"
      current="/legal"
      sections={sections}
      intro={
        <P>
          Community guidelines, how to report a problem, how rights holders can ask for a takedown,
          and what teacher verification does and does not mean.
        </P>
      }
    />
  );
}
