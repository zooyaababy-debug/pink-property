"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  GitCompareArrows,
  Heart,
  MapPin,
  Maximize2,
  Sofa,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { bhkLabel, formatArea, formatPrice, timeAgo } from "@/lib/format";
import { FURNISHING_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/constants";
import type { Property } from "@/lib/types";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSaved } from "@/components/providers/saved-provider";

interface Props {
  property: Property;
  className?: string;
  /** Horizontal layout used by the list view on search pages. */
  layout?: "grid" | "list";
  priority?: boolean;
}

export function PropertyCard({
  property: p,
  className,
  layout = "grid",
  priority = false,
}: Props) {
  const { isSaved, toggleSaved, isCompared, toggleCompare } = useSaved();
  const saved = isSaved(p.id);
  const compared = isCompared(p.id);
  const isList = layout === "list";

  return (
    <article
      className={cn(
        "group bg-card shadow-soft hover:shadow-soft-lg relative overflow-hidden rounded-2xl border transition-all duration-300",
        isList && "sm:flex",
        className,
      )}
    >
      {/* Media -------------------------------------------------------- */}
      <div
        className={cn(
          "relative",
          isList ? "sm:w-[19rem] sm:shrink-0" : undefined,
        )}
      >
        <Link href={`/property/${p.slug}`} className="block" tabIndex={-1} aria-hidden>
          <SmartImage
            src={p.images[0]}
            alt={p.title}
            width={640}
            height={430}
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 30vw"
            wrapperClassName={cn(
              "w-full",
              isList ? "h-52 sm:h-full sm:min-h-[13.5rem]" : "h-52 sm:h-56",
            )}
            className="size-full transition-transform duration-700 group-hover:scale-[1.06]"
          />
        </Link>

        {/* Top-left status pills */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {p.premium && (
            <Badge className="bg-gold text-gold-foreground border-0 font-bold shadow-sm">
              Premium
            </Badge>
          )}
          {p.featured && !p.premium && (
            <Badge className="bg-brand-gradient border-0 font-semibold text-white shadow-sm">
              Featured
            </Badge>
          )}
          {p.verified && (
            <Badge
              variant="secondary"
              className="bg-success/95 border-0 font-semibold text-white shadow-sm"
            >
              <BadgeCheck className="size-3.5" /> Verified
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <Button
            size="icon"
            variant="secondary"
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            aria-pressed={saved}
            onClick={() => toggleSaved(p.id, p.title)}
            className="glass-strong size-8 rounded-full border-0 shadow-sm"
          >
            <Heart
              className={cn(
                "size-4 transition-colors",
                saved && "fill-destructive text-destructive",
              )}
            />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            aria-label={compared ? "Remove from compare" : "Add to compare"}
            aria-pressed={compared}
            onClick={() => toggleCompare(p.id, p.title)}
            className="glass-strong size-8 rounded-full border-0 shadow-sm"
          >
            <GitCompareArrows
              className={cn("size-4", compared && "text-brand")}
            />
          </Button>
        </div>

        {/* Bottom-left intent + posted-by */}
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          <span className="glass-strong rounded-full px-2.5 py-1 text-[0.68rem] font-bold tracking-wide uppercase">
            {p.intent === "rent" ? "For rent" : p.intent === "commercial" ? "Commercial" : "For sale"}
          </span>
          <span className="glass-strong rounded-full px-2.5 py-1 text-[0.68rem] font-semibold capitalize">
            {p.postedBy}
          </span>
        </div>
      </div>

      {/* Body --------------------------------------------------------- */}
      <div className={cn("flex flex-1 flex-col p-4 sm:p-5", isList && "sm:p-5")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-heading text-xl font-extrabold tracking-tight sm:text-[1.35rem]">
              {formatPrice(p.price)}
              {p.intent === "rent" && (
                <span className="text-muted-foreground text-sm font-medium">
                  /month
                </span>
              )}
            </p>
            {p.pricePerSqft && (
              <p className="text-muted-foreground text-xs">
                ₹{p.pricePerSqft.toLocaleString("en-IN")} per sq.ft
              </p>
            )}
          </div>
          {p.reraApproved && (
            <Badge
              variant="outline"
              className="border-success/40 text-success shrink-0 bg-transparent text-[0.65rem] font-bold"
            >
              RERA
            </Badge>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-1 text-[0.95rem] font-semibold">
          <Link
            href={`/property/${p.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {bhkLabel(p.bedrooms, p.propertyType)}{" "}
            {PROPERTY_TYPE_LABELS[p.propertyType]}
          </Link>
        </h3>

        <p className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">
            {p.locality}, {p.city}
          </span>
        </p>

        {isList && (
          <p className="text-muted-foreground mt-2.5 line-clamp-2 hidden text-sm sm:block">
            {p.description}
          </p>
        )}

        <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {p.bedrooms > 0 && (
            <Spec Icon={BedDouble} label={`${p.bedrooms} Beds`} />
          )}
          <Spec Icon={Bath} label={`${p.bathrooms} Baths`} />
          <Spec Icon={Maximize2} label={formatArea(p.areaSqft)} />
          {p.propertyType !== "plot" && (
            <Spec
              Icon={Sofa}
              label={FURNISHING_LABELS[p.furnishing].replace(" Furnished", "")}
            />
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t pt-3">
          <span className="text-muted-foreground text-[0.7rem]">
            {timeAgo(p.createdAt)}
          </span>
          <span className="text-brand relative z-10 text-xs font-semibold">
            {p.possession === "ready-to-move" ? "Ready to move" : "Under construction"}
          </span>
        </div>
      </div>
    </article>
  );
}

function Spec({
  Icon,
  label,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="text-brand/70 size-3.5" />
      {label}
    </span>
  );
}
