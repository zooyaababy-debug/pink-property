import type { Metadata } from "next";
import { getAllProperties } from "@/lib/data/properties-source";
import { getSiteSettings } from "@/lib/data/site-settings-source";
import { FREE_LISTING_LIMIT, SITE } from "@/lib/constants";
import { buildMetadata, faqSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { Hero } from "@/components/home/hero";
import { FeaturedProperties } from "@/components/home/featured-properties";
import { PremiumListings } from "@/components/home/premium-listings";
import { NewProjects } from "@/components/home/new-projects";
import { PopularCities } from "@/components/home/popular-cities";
import { VerifiedAgents } from "@/components/home/verified-agents";
import { PropertyCategories } from "@/components/home/property-categories";
import { AiRecommendations } from "@/components/home/ai-recommendations";
import { LatestBlogs } from "@/components/home/latest-blogs";
import { CustomerReviews } from "@/components/home/customer-reviews";
import { AppPromo } from "@/components/home/app-promo";

export const metadata: Metadata = buildMetadata({
  title: `${SITE.name} — Buy, Rent & Invest in Verified Property`,
  description:
    "Search verified flats, villas, plots, offices and new projects across Mumbai, Delhi, Bangalore, Pune, Hyderabad, Chennai, Gurugram and Noida. Real floor plans, RERA details, EMI tools and no fake listings.",
  path: "/",
  keywords: [
    "property in India",
    "buy flat",
    "rent apartment",
    "commercial property",
    "new launch projects",
    "verified real estate agents",
  ],
});

const HOME_FAQS = [
  {
    q: `Is it free to post a property on ${SITE.name}?`,
    a: `Yes. Owners and agents can post up to ${FREE_LISTING_LIMIT} listings free every month on the Starter plan, including photos, floor plans and a verified badge once documents are checked.`,
  },
  {
    q: "How are listings verified?",
    a: "We check ownership or authorisation documents, match photos to the actual address, and confirm the RERA registration where the project has one. Verified listings carry a green badge.",
  },
  {
    q: `Which cities does ${SITE.name} cover?`,
    a: "Mumbai, Delhi, Bangalore, Pune, Hyderabad, Chennai, Gurugram and Noida, across residential, commercial and new-launch inventory.",
  },
  {
    q: "Can I calculate my home loan EMI on the site?",
    a: "Every property page includes an EMI calculator and a loan eligibility calculator that work off that specific listing's price.",
  },
];

export default async function HomePage() {
  const [all, settings] = await Promise.all([getAllProperties(), getSiteSettings()]);
  const featured = all.filter((p) => p.featured || p.verified);
  const premium = [...all]
    .filter((p) => p.premium && p.intent !== "rent")
    .sort((a, b) => b.price - a.price);

  return (
    <>
      <Hero
        eyebrow={settings.heroEyebrow}
        subheading={settings.heroSubheading}
        stats={settings.stats}
      />
      <FeaturedProperties properties={featured} />
      <PremiumListings properties={premium} />
      <PropertyCategories />
      <NewProjects />
      <PopularCities />
      <AiRecommendations properties={all} />
      <VerifiedAgents />
      <CustomerReviews />
      <LatestBlogs />
      <AppPromo />

      <JsonLd data={faqSchema(HOME_FAQS)} />
    </>
  );
}
