"use client";

import { useMemo } from "react";
import { Sparkles } from "lucide-react";
import { recommendProperties } from "@/lib/ai-search";
import type { Property } from "@/lib/types";
import { useSaved } from "@/components/providers/saved-provider";
import { PropertyCard } from "@/components/property/property-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Content-based recommendations from the visitor's own wishlist and
 * recently-viewed history. Falls back to top-performing listings for a
 * first-time visitor, so the section is never empty.
 */
export function AiRecommendations({ properties }: { properties: Property[] }) {
  const { saved, recent, ready } = useSaved();

  const signals = useMemo(
    () => Array.from(new Set([...saved, ...recent])),
    [saved, recent],
  );

  const picks = useMemo(
    () => recommendProperties(signals, 3, properties),
    [signals, properties],
  );

  const personalised = signals.length > 0;

  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading
        eyebrow={
          personalised ? "Matched to your activity" : "Popular right now"
        }
        title={
          personalised
            ? "Picked for you by our recommendation engine"
            : "Homes attracting the most attention"
        }
        description={
          personalised
            ? "Scored against the localities, budgets and configurations you have been saving and viewing."
            : "Save or view a few listings and this section rebuilds itself around what you actually like."
        }
      />

      {!ready ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-[25rem] rounded-2xl" />
          ))}
        </div>
      ) : (
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((p) => (
            <StaggerItem key={p.id}>
              <div className="relative h-full">
                {personalised && (
                  <span className="bg-brand-gradient absolute -top-2.5 left-4 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.65rem] font-bold tracking-wide text-white uppercase shadow-sm">
                    <Sparkles className="size-3" /> AI match
                  </span>
                )}
                <PropertyCard property={p} className="h-full" />
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}
