"use client";

import Link from "next/link";
import { Check, GitCompareArrows, Minus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPropertiesByIds } from "@/lib/data/properties";
import {
  FURNISHING_LABELS,
  POSSESSION_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@/lib/constants";
import { bhkLabel, formatArea, formatINR, formatNumber, formatPrice } from "@/lib/format";
import type { Property } from "@/lib/types";
import { useSaved } from "@/components/providers/saved-provider";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Row {
  label: string;
  render: (p: Property) => React.ReactNode;
  /** Highlight the best value in the row. */
  best?: (values: Property[]) => string | null;
}

const ROWS: Row[] = [
  {
    label: "Price",
    render: (p) => (
      <span className="font-heading text-brand text-base font-extrabold">
        {formatPrice(p.price)}
        {p.intent === "rent" && (
          <span className="text-muted-foreground text-xs font-medium">/mo</span>
        )}
      </span>
    ),
    best: (list) => list.reduce((a, b) => (a.price <= b.price ? a : b)).id,
  },
  {
    label: "Rate per sq.ft",
    render: (p) =>
      p.pricePerSqft ? `₹${formatNumber(p.pricePerSqft)}` : "—",
    best: (list) => {
      const withRate = list.filter((p) => p.pricePerSqft);
      if (!withRate.length) return null;
      return withRate.reduce((a, b) =>
        (a.pricePerSqft ?? 0) <= (b.pricePerSqft ?? 0) ? a : b,
      ).id;
    },
  },
  { label: "Type", render: (p) => PROPERTY_TYPE_LABELS[p.propertyType] },
  { label: "Configuration", render: (p) => bhkLabel(p.bedrooms, p.propertyType) },
  {
    label: "Built-up area",
    render: (p) => formatArea(p.areaSqft),
    best: (list) => list.reduce((a, b) => (a.areaSqft >= b.areaSqft ? a : b)).id,
  },
  {
    label: "Carpet area",
    render: (p) => (p.carpetAreaSqft ? formatArea(p.carpetAreaSqft) : "—"),
  },
  { label: "Bathrooms", render: (p) => String(p.bathrooms) },
  { label: "Balconies", render: (p) => String(p.balconies) },
  {
    label: "Floor",
    render: (p) =>
      p.totalFloors > 0
        ? `${p.floor === 0 ? "Ground" : p.floor} of ${p.totalFloors}`
        : "—",
  },
  { label: "Facing", render: (p) => p.facing },
  { label: "Furnishing", render: (p) => FURNISHING_LABELS[p.furnishing] },
  { label: "Possession", render: (p) => POSSESSION_LABELS[p.possession] },
  {
    label: "Age",
    render: (p) => (p.ageYears > 0 ? `${p.ageYears} years` : "New"),
  },
  {
    label: "Maintenance",
    render: (p) => (p.maintenanceMonthly ? `${formatINR(p.maintenanceMonthly)}/mo` : "—"),
  },
  {
    label: "RERA approved",
    render: (p) => <BoolCell value={p.reraApproved} />,
  },
  { label: "Verified", render: (p) => <BoolCell value={p.verified} /> },
  {
    label: "Amenities",
    render: (p) => `${p.amenities.length} listed`,
    best: (list) =>
      list.reduce((a, b) => (a.amenities.length >= b.amenities.length ? a : b)).id,
  },
  { label: "Posted by", render: (p) => <span className="capitalize">{p.postedBy}</span> },
  { label: "Locality", render: (p) => `${p.locality}, ${p.city}` },
];

export default function ComparePage() {
  const { compare, toggleCompare, clearCompare, ready } = useSaved();
  const properties = getPropertiesByIds(compare);

  if (!ready) {
    return (
      <div className="container-page py-10">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-6 h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="container-page py-16 lg:py-24">
        <div className="bg-card mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-dashed px-6 py-16 text-center">
          <span className="bg-brand/10 text-brand mb-5 flex size-16 items-center justify-center rounded-2xl">
            <GitCompareArrows className="size-8" />
          </span>
          <h1 className="font-heading text-xl font-extrabold">
            Nothing to compare yet
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            Add up to four properties using the compare icon on any listing
            card, then come back here to see them side by side.
          </p>
          <Button
            asChild
            className="bg-brand-gradient mt-7 font-semibold text-white"
          >
            <Link href="/buy">Browse properties</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            Compare properties
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm">
            {properties.length} of 4 slots used. The best value in each row is
            highlighted.
          </p>
        </div>
        <Button variant="outline" onClick={clearCompare}>
          Clear all
        </Button>
      </header>

      <div className="bg-card shadow-soft overflow-x-auto rounded-2xl border">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="bg-card sticky left-0 z-10 w-40 border-b border-r p-4 text-left align-top">
                <span className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
                  Property
                </span>
              </th>
              {properties.map((p) => (
                <th
                  key={p.id}
                  className="min-w-[15rem] border-b p-4 text-left align-top font-normal"
                >
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      aria-label={`Remove ${p.title} from compare`}
                      className="bg-secondary hover:bg-destructive/12 hover:text-destructive absolute -top-1 -right-1 z-10 rounded-lg p-1"
                    >
                      <X className="size-3.5" />
                    </button>

                    <Link href={`/property/${p.slug}`} className="group block">
                      <SmartImage
                        src={p.images[0]}
                        alt={p.title}
                        width={400}
                        height={280}
                        sizes="15rem"
                        wrapperClassName="h-28 w-full rounded-xl"
                        className="size-full transition-transform duration-500 group-hover:scale-105"
                      />
                      <p className="group-hover:text-brand mt-3 line-clamp-2 text-sm font-semibold transition-colors">
                        {p.title}
                      </p>
                    </Link>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {p.premium && (
                        <Badge className="bg-gold text-gold-foreground border-0 text-[0.62rem]">
                          Premium
                        </Badge>
                      )}
                      {p.verified && (
                        <Badge className="bg-success border-0 text-[0.62rem] text-white">
                          Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {ROWS.map((row, i) => {
              const bestId = row.best?.(properties) ?? null;
              return (
                <tr key={row.label} className={i % 2 ? "bg-secondary/35" : ""}>
                  <th
                    scope="row"
                    className={cn(
                      "sticky left-0 z-10 border-r p-4 text-left text-xs font-semibold",
                      i % 2 ? "bg-[color-mix(in_oklch,var(--card),var(--secondary)_35%)]" : "bg-card",
                    )}
                  >
                    {row.label}
                  </th>
                  {properties.map((p) => (
                    <td
                      key={p.id}
                      className={cn(
                        "p-4 text-sm",
                        bestId === p.id && "bg-success/8",
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        {row.render(p)}
                        {bestId === p.id && (
                          <span className="bg-success/15 text-success rounded px-1.5 py-0.5 text-[0.6rem] font-bold">
                            BEST
                          </span>
                        )}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}

            <tr>
              <th className="bg-card sticky left-0 z-10 border-r border-t p-4" />
              {properties.map((p) => (
                <td key={p.id} className="border-t p-4">
                  <Button
                    asChild
                    size="sm"
                    className="bg-brand-gradient w-full font-semibold text-white"
                  >
                    <Link href={`/property/${p.slug}`}>View details</Link>
                  </Button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {properties.length < 4 && (
        <p className="text-muted-foreground mt-5 text-center text-sm">
          You can add {4 - properties.length} more.{" "}
          <Link href="/buy" className="text-brand font-semibold hover:underline">
            Keep browsing
          </Link>
        </p>
      )}
    </div>
  );
}

function BoolCell({ value }: { value: boolean }) {
  return value ? (
    <span className="text-success inline-flex items-center gap-1 text-sm font-semibold">
      <Check className="size-4" /> Yes
    </span>
  ) : (
    <span className="text-muted-foreground inline-flex items-center gap-1 text-sm">
      <Minus className="size-4" /> No
    </span>
  );
}
