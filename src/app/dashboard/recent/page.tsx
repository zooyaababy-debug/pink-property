"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { getPropertiesByIds } from "@/lib/data/properties";
import { recommendProperties } from "@/lib/ai-search";
import { useSaved } from "@/components/providers/saved-provider";
import {
  DashboardHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-shell";
import { PropertyCard } from "@/components/property/property-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecentlyViewedPage() {
  const { recent, saved, ready } = useSaved();
  const properties = getPropertiesByIds(recent);
  const suggestions = recommendProperties([...recent, ...saved], 3);

  return (
    <>
      <DashboardHeader
        title="Recently viewed"
        description="The last dozen properties you opened, newest first."
      />

      {!ready ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-[25rem] rounded-2xl" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <EmptyState
          icon={<Clock />}
          title="Nothing viewed yet"
          description="Open a few listings and they will show up here, so you can get back to them without searching again."
          action={
            <Button asChild className="bg-brand-gradient font-semibold text-white">
              <Link href="/buy">Start browsing</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}

      {ready && properties.length > 0 && (
        <section className="mt-12">
          <h2 className="font-heading mb-4 text-lg font-bold">
            Based on what you have been viewing
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {suggestions.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
