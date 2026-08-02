import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProperties } from "@/lib/data/properties-source";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SearchResultsView } from "@/components/search/search-results-view";
import { SearchViewSkeleton } from "@/components/search/search-view-skeleton";

export const metadata: Metadata = buildMetadata({
  title: "Property for Sale in India — Verified Flats, Villas & Plots",
  description:
    "Browse verified residential property for sale across eight Indian metros. Filter by budget, BHK, locality, amenities, RERA status and possession, with EMI tools on every listing.",
  path: "/buy",
  keywords: ["property for sale", "buy flat", "buy villa", "resale apartment"],
});

export default async function BuyPage() {
  const all = await getAllProperties();
  const properties = all.filter((p) => p.intent === "buy");

  return (
    <>
      <Suspense fallback={<SearchViewSkeleton />}>
        <SearchResultsView
          intent="buy"
          properties={properties}
          heading="Property for sale"
          subheading={`${properties.length} verified homes across Mumbai, Delhi, Bangalore, Pune, Hyderabad, Chennai, Gurugram and Noida.`}
        />
      </Suspense>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Buy", url: "/buy" },
        ])}
      />
    </>
  );
}
