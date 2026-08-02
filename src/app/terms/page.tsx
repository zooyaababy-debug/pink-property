import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Use",
  description:
    `The terms governing use of ${SITE.name} — listing rules, verification, payments, liability and dispute resolution.`,
  path: "/terms",
});

const SECTIONS = [
  {
    title: `What ${SITE.name} is`,
    body: [
      `${SITE.name} is a marketplace that lets owners, agents and builders publish property listings, and lets buyers and tenants search and contact them.`,
      "We are not a broker, a valuer or a party to any transaction. A listing appearing here is not an offer by us, and we earn no brokerage on any deal concluded through the platform.",
    ],
  },
  {
    title: "Using the platform",
    body: [
      "You must be at least 18 and legally able to enter into a contract in India.",
      "You are responsible for the accuracy of everything you submit and for keeping your account credentials secure.",
      "Automated scraping, bulk extraction of listings, or reselling our data is not permitted without written agreement.",
    ],
  },
  {
    title: "Listing rules",
    body: [
      "You may only list a property you own or are authorised in writing to market. We ask for that evidence before a listing goes live.",
      "Photographs must be of the actual property. Renders must be labelled as renders. Stock imagery is not acceptable as a primary photo.",
      "Price, area and possession status must be current. A listing that has sold or been rented must be marked closed.",
      "We remove listings that breach these rules and may suspend repeat offenders without refund.",
    ],
  },
  {
    title: "Verification and the badge",
    body: [
      "The verified badge means we have seen an ownership or authorisation document, matched the photos to the address, and confirmed a RERA registration where one exists.",
      "It is not a valuation, a structural survey, a title opinion or a guarantee of any kind. You should still conduct your own legal and technical due diligence before paying anything.",
    ],
  },
  {
    title: "Payments and memberships",
    body: [
      "Paid plans are billed monthly or annually in advance and renew automatically until cancelled from your dashboard.",
      "Cancellation stops the next renewal; it does not refund the current period. Listings stay live until the paid period ends.",
      "Featured slot purchases are non-refundable once the placement has gone live.",
      "Prices are inclusive of applicable taxes unless stated otherwise on the invoice.",
    ],
  },
  {
    title: "Liability",
    body: [
      "We take reasonable care to keep listing information accurate but we do not warrant it. The person who posted the listing is responsible for its content.",
      "To the extent permitted by law, our aggregate liability to you is limited to the amount you paid us in the twelve months preceding the claim.",
      "Nothing here limits liability for fraud or for anything that cannot lawfully be limited.",
    ],
  },
  {
    title: "Intellectual property",
    body: [
      `The ${SITE.name} name, brand, design and software are ours. You may not copy or reuse them without permission.`,
      "You keep ownership of the content you upload, and grant us a licence to display, resize and distribute it for the purpose of running the marketplace.",
    ],
  },
  {
    title: "Governing law",
    body: [
      "These terms are governed by the laws of India. Courts at Gautam Buddha Nagar, Uttar Pradesh have exclusive jurisdiction.",
      `Questions about these terms can go to ${SITE.email}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="31 July 2026"
      intro={`These terms govern your use of ${SITE.name}. By creating an account or posting a listing you agree to them.`}
      sections={SECTIONS}
    />
  );
}
