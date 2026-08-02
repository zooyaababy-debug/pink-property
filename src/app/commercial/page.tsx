import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProperties } from "@/lib/data/properties-source";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SearchResultsView } from "@/components/search/search-results-view";
import { SearchViewSkeleton } from "@/components/search/search-view-skeleton";

export const metadata: Metadata = buildMetadata({
  title: "Commercial Property — Offices, Shops, Showrooms & Warehouses",
  description:
    "Grade-A office floors, high-street retail, showrooms, warehouses and co-working space across India's business districts, with floor plates and fit-out status upfront.",
  path: "/commercial",
  keywords: [
    "commercial property",
    "office space for lease",
    "shop for sale",
    "warehouse rental",
  ],
});

export default async function CommercialPage() {
  const all = await getAllProperties();
  const properties = all.filter((p) => p.intent === "commercial");

  return (
    <>
      <Suspense fallback={<SearchViewSkeleton />}>
        <SearchResultsView
          intent="commercial"
          properties={properties}
          heading="Commercial spaces"
          subheading={`${properties.length} offices, retail units, showrooms and warehouses with published floor plates and fit-out details.`}
        />
      </Suspense>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Commercial", url: "/commercial" },
        ])}
      />
    </>
  );
}
