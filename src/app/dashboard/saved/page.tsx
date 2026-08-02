"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { getPropertiesByIds } from "@/lib/data/properties";
import { useSaved } from "@/components/providers/saved-provider";
import {
  DashboardHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-shell";
import { PropertyCard } from "@/components/property/property-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function SavedPropertiesPage() {
  const { saved, ready } = useSaved();
  const properties = getPropertiesByIds(saved);

  return (
    <>
      <DashboardHeader
        title="Saved properties"
        description="Your wishlist, kept in sync on this device."
        action={
          properties.length > 1 ? (
            <Button asChild variant="outline">
              <Link href="/compare">Compare shortlist</Link>
            </Button>
          ) : undefined
        }
      />

      {!ready ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-[25rem] rounded-2xl" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <EmptyState
          icon={<Heart />}
          title="No saved properties yet"
          description="Tap the heart on any listing to keep it here. Saved homes also feed the recommendation engine on the home page."
          action={
            <Button asChild className="bg-brand-gradient font-semibold text-white">
              <Link href="/buy">Browse properties</Link>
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
    </>
  );
}
