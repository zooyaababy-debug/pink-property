"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ListingIntent, Property } from "@/lib/types";
import { PropertyCard } from "@/components/property/property-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TABS: { value: ListingIntent; label: string; href: string }[] = [
  { value: "buy", label: "For sale", href: "/buy" },
  { value: "rent", label: "For rent", href: "/rent" },
  { value: "commercial", label: "Commercial", href: "/commercial" },
];

export function FeaturedProperties({ properties }: { properties: Property[] }) {
  const [intent, setIntent] = useState<ListingIntent>("buy");

  const visible = useMemo(
    () => properties.filter((p) => p.intent === intent).slice(0, 6),
    [properties, intent],
  );

  const activeTab = TABS.find((t) => t.value === intent)!;

  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading
        eyebrow="Handpicked"
        title="Featured properties this week"
        description="Listings our team has personally checked — documents, photos and pricing all confirmed before they went live."
        href={activeTab.href}
        hrefLabel={`Browse all ${activeTab.label.toLowerCase()}`}
      />

      <Tabs
        value={intent}
        onValueChange={(v) => setIntent(v as ListingIntent)}
        className="mb-7"
      >
        <TabsList className="bg-secondary h-10 rounded-full p-1">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className={cn(
                "data-[state=active]:bg-brand rounded-full px-4 text-sm font-semibold",
                "data-[state=active]:text-white",
              )}
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <StaggerItem key={p.id}>
            <PropertyCard property={p} className="h-full" />
          </StaggerItem>
        ))}
      </Stagger>

      <div className="mt-9 flex justify-center">
        <Button asChild variant="outline" size="lg" className="rounded-full font-semibold">
          <Link href={activeTab.href}>
            See every {activeTab.label.toLowerCase()} listing
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
