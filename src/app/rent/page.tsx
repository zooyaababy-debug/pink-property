import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProperties } from "@/lib/data/properties-source";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SearchResultsView } from "@/components/search/search-results-view";
import { SearchViewSkeleton } from "@/components/search/search-view-skeleton";

export const metadata: Metadata = buildMetadata({
  title: "Flats & Houses for Rent — Owner and Agent Listings",
  description:
    "Rent verified flats, houses and studios across India's top cities. Filter by rent, furnishing, BHK and locality, and contact owners directly without broker chains.",
  path: "/rent",
  keywords: ["flats for rent", "house on rent", "rental property", "no brokerage"],
});

export default async function RentPage() {
  const all = await getAllProperties();
  const properties = all.filter((p) => p.intent === "rent");

  return (
    <>
      <Suspense fallback={<SearchViewSkeleton />}>
        <SearchResultsView
          intent="rent"
          properties={properties}
          heading="Homes available on rent"
          subheading={`${properties.length} ready-to-move rentals, with owner-listed options you can contact directly.`}
        />
      </Suspense>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Rent", url: "/rent" },
        ])}
      />
    </>
  );
}
