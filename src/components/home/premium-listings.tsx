import Link from "next/link";
import { ArrowUpRight, Crown, MapPin, Maximize2 } from "lucide-react";
import type { Property } from "@/lib/types";
import { bhkLabel, formatArea, formatPrice } from "@/lib/format";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";

/**
 * Editorial-style band for the highest-value listings — deliberately a
 * different visual rhythm from the standard card grid above it.
 */
export function PremiumListings({ properties }: { properties: Property[] }) {
  const [lead, ...rest] = properties.slice(0, 5);
  if (!lead) return null;

  return (
    <section className="bg-secondary/40 border-y py-16 lg:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="Premium collection"
          title="Signature homes worth the detour"
          description="Larger formats, prime addresses and finishes that hold their value. Each one comes with a private viewing on request."
          href="/buy?sort=price-desc"
          hrefLabel="Explore premium"
        />

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Lead card ------------------------------------------------- */}
          <Reveal className="lg:row-span-2">
            <Link
              href={`/property/${lead.slug}`}
              className="group shadow-soft-lg relative block h-full min-h-[26rem] overflow-hidden rounded-3xl"
            >
              <SmartImage
                src={lead.images[0]}
                alt={lead.title}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                wrapperClassName="absolute inset-0 size-full"
                className="size-full transition-transform duration-[900ms] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

              <div className="absolute top-5 left-5">
                <Badge className="bg-gold text-gold-foreground border-0 font-bold shadow-sm">
                  <Crown className="size-3.5" /> Premium
                </Badge>
              </div>

              <div className="absolute inset-x-5 bottom-5 text-white">
                <p className="text-xs font-semibold tracking-wide text-white/70 uppercase">
                  {PROPERTY_TYPE_LABELS[lead.propertyType]} ·{" "}
                  {bhkLabel(lead.bedrooms, lead.propertyType)}
                </p>
                <h3 className="font-heading mt-1.5 text-2xl font-extrabold text-balance sm:text-3xl">
                  {lead.title}
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4" /> {lead.locality}, {lead.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2 className="size-4" /> {formatArea(lead.areaSqft)}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="font-heading text-2xl font-extrabold">
                    {formatPrice(lead.price)}
                  </p>
                  <span className="glass-strong inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold text-white">
                    View home
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Supporting cards ------------------------------------------ */}
          {rest.map((p, i) => (
            <Reveal key={p.id} delay={0.08 * (i + 1)}>
              <Link
                href={`/property/${p.slug}`}
                className="group bg-card shadow-soft hover:shadow-soft-md flex gap-4 overflow-hidden rounded-2xl border p-3 transition-shadow"
              >
                <SmartImage
                  src={p.images[0]}
                  alt={p.title}
                  width={220}
                  height={180}
                  sizes="(max-width: 640px) 35vw, 12rem"
                  wrapperClassName="h-28 w-28 shrink-0 rounded-xl sm:h-32 sm:w-40"
                  className="size-full transition-transform duration-700 group-hover:scale-105"
                />
                <div className="min-w-0 flex-1 py-1">
                  <p className="font-heading text-lg font-extrabold">
                    {formatPrice(p.price)}
                    {p.intent === "rent" && (
                      <span className="text-muted-foreground text-xs font-medium">
                        /mo
                      </span>
                    )}
                  </p>
                  <h3 className="mt-0.5 line-clamp-1 text-sm font-semibold">
                    {bhkLabel(p.bedrooms, p.propertyType)}{" "}
                    {PROPERTY_TYPE_LABELS[p.propertyType]}
                  </h3>
                  <p className="text-muted-foreground mt-1 line-clamp-1 flex items-center gap-1 text-xs">
                    <MapPin className="size-3.5 shrink-0" />
                    {p.locality}, {p.city}
                  </p>
                  <p className="text-muted-foreground mt-2 text-xs">
                    {formatArea(p.areaSqft)} · {p.bathrooms} baths ·{" "}
                    <span className="text-brand font-semibold">
                      {p.possession === "ready-to-move" ? "Ready" : "Under construction"}
                    </span>
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
