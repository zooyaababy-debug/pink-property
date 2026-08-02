import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    `How ${SITE.name} collects, uses, stores and shares your personal data, and the choices you have over it.`,
  path: "/privacy",
});

const SECTIONS = [
  {
    title: "What we collect",
    body: [
      "Account details you give us: name, email address, phone number and, if you post a listing, the ownership documents needed to verify it.",
      "Activity on the platform: searches you run, listings you save or compare, and enquiries you send. This is what powers the recommendation engine.",
      "Technical data: device type, browser, approximate location from your IP address, and pages visited. We use this for security and to fix what is broken.",
    ],
  },
  {
    title: "How we use it",
    body: [
      "To run the service — showing you relevant listings, passing your enquiry to the specific owner or agent you contacted, and sending the alerts you opted into.",
      "To verify listings and detect fraud. Document checks are the reason a verified badge means anything.",
      "To improve search and recommendations. This is aggregate analysis; we do not build advertising profiles about you.",
    ],
  },
  {
    title: "What we never do",
    body: [
      "We do not sell your phone number or email to broker panels, lead aggregators or data brokers. This is not a policy we plan to revisit.",
      "We do not share your enquiry with anyone other than the listing you contacted.",
      "We do not place your personal data in URLs, referrer strings or third-party analytics events.",
    ],
  },
  {
    title: "Who we share with",
    body: [
      "The owner, agent or builder of a listing you enquire about — only the details you submitted with that enquiry.",
      "Processors who run parts of the service on our behalf: cloud hosting, image storage, payment processing and transactional email. They are contractually restricted to processing on our instructions.",
      "Authorities, where a valid legal order requires it. We publish the number of such requests annually.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Account data is retained while your account is open, and for 90 days after closure so it can be restored if the closure was a mistake.",
      "Enquiry records are kept for three years, which is the window in which most property disputes surface.",
      "Verification documents are kept for as long as the listing is live, plus one year.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can view, correct or export your data from the dashboard at any time.",
      "You can delete your account from profile settings. Listings are taken down within minutes; backups clear within 30 days.",
      "You can turn off every category of alert individually rather than all or nothing.",
    ],
  },
  {
    title: "Cookies",
    body: [
      "We use strictly necessary cookies for sign-in and security, and a small number of preference cookies to remember your theme and saved shortlists.",
      "We do not run third-party advertising cookies. Analytics are first-party and aggregated.",
    ],
  },
  {
    title: "Contact",
    body: [
      `Write to ${SITE.email} with any privacy question or request, or post to ${SITE.address}. We respond within 30 days, usually within a week.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="31 July 2026"
      intro={`This policy explains what ${SITE.name} collects, why, and what control you have. It is written to be read, not to be skimmed past.`}
      sections={SECTIONS}
    />
  );
}
