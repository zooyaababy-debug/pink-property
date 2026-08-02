import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  Eye,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PROPERTIES, similarProperties } from "@/lib/data/properties";
import { getAllProperties, getPropertyBySlugAny } from "@/lib/data/properties-source";
import { getAgent } from "@/lib/data/agents";
import { getBuilder } from "@/lib/data/builders";
import { getCity } from "@/lib/data/cities";
import { PROPERTY_TYPE_LABELS, POSSESSION_LABELS } from "@/lib/constants";
import { bhkLabel, formatArea, formatNumber, formatPrice, timeAgo } from "@/lib/format";
import {
  breadcrumbSchema,
  buildMetadata,
  propertyMetaDescription,
  propertySchema,
} from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { PropertyGallery } from "@/components/property/property-gallery";
import { PropertyActions } from "@/components/property/property-actions";
import { PropertyOverview } from "@/components/property/property-overview";
import { AmenitiesGrid } from "@/components/property/amenities-grid";
import { FloorPlans } from "@/components/property/floor-plans";
import { NearbyPlaces } from "@/components/property/nearby-places";
import { PropertyMap } from "@/components/property/property-map";
import { EmiCalculator } from "@/components/property/emi-calculator";
import { EligibilityCalculator } from "@/components/property/eligibility-calculator";
import { ContactPanel } from "@/components/property/contact-panel";
import { PropertyCard } from "@/components/property/property-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const dynamicParams = true;

export function generateStaticParams() {
  // Pre-render the highest-traffic listings; the rest render on demand.
  return PROPERTIES.filter((p) => p.featured || p.premium)
    .slice(0, 30)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlugAny(slug);
  if (!property) return buildMetadata({ title: "Property not found", description: "", noIndex: true });

  return buildMetadata({
    title: `${property.title} — ${formatPrice(property.price)}`,
    description: propertyMetaDescription(property),
    path: `/property/${property.slug}`,
    image: property.images[0],
    keywords: [
      property.locality,
      property.city,
      PROPERTY_TYPE_LABELS[property.propertyType],
      `${property.bedrooms} BHK ${property.city}`,
    ],
  });
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlugAny(slug);
  if (!property) notFound();

  const agent = property.agentId ? getAgent(property.agentId) : undefined;
  const builder = property.builderId ? getBuilder(property.builderId) : undefined;
  const city = getCity(property.city);
  const allProperties = await getAllProperties();
  const similar = similarProperties(property, 3, allProperties);
  const isRent = property.intent === "rent";

  const listingRoute =
    property.intent === "commercial"
      ? "/commercial"
      : isRent
        ? "/rent"
        : "/buy";

  return (
    <>
      <div className="container-page py-6 lg:py-8">
        {/* Breadcrumb ------------------------------------------------- */}
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="text-muted-foreground flex flex-wrap items-center gap-1 text-xs">
            <li>
              <Link href="/" className="hover:text-brand">
                Home
              </Link>
            </li>
            <ChevronRight className="size-3.5" />
            <li>
              <Link href={listingRoute} className="hover:text-brand capitalize">
                {property.intent}
              </Link>
            </li>
            <ChevronRight className="size-3.5" />
            <li>
              <Link
                href={`${listingRoute}?city=${encodeURIComponent(property.city)}`}
                className="hover:text-brand"
              >
                {property.city}
              </Link>
            </li>
            <ChevronRight className="size-3.5" />
            <li className="text-foreground max-w-[16rem] truncate font-medium">
              {property.locality}
            </li>
          </ol>
        </nav>

        <PropertyGallery
          images={property.images}
          title={property.title}
          virtualTourUrl={property.virtualTourUrl}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_23rem] xl:grid-cols-[1fr_25rem]">
          {/* Main column --------------------------------------------- */}
          <div className="min-w-0 space-y-6">
            <header>
              <div className="flex flex-wrap items-center gap-2">
                {property.premium && (
                  <Badge className="bg-gold text-gold-foreground border-0 font-bold">
                    Premium
                  </Badge>
                )}
                {property.verified && (
                  <Badge className="bg-success border-0 font-semibold text-white">
                    <BadgeCheck className="size-3.5" /> Verified listing
                  </Badge>
                )}
                {property.reraApproved && (
                  <Badge variant="outline" className="border-success/40 text-success">
                    <ShieldCheck className="size-3.5" /> RERA approved
                  </Badge>
                )}
                <Badge variant="secondary" className="capitalize">
                  {POSSESSION_LABELS[property.possession]}
                </Badge>
              </div>

              <h1 className="font-heading mt-3 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
                {property.title}
              </h1>

              <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-sm">
                <MapPin className="size-4 shrink-0" />
                {property.address}
              </p>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-heading text-3xl font-extrabold sm:text-4xl">
                    {formatPrice(property.price)}
                    {isRent && (
                      <span className="text-muted-foreground text-base font-medium">
                        /month
                      </span>
                    )}
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {property.pricePerSqft
                      ? `₹${formatNumber(property.pricePerSqft)} per sq.ft`
                      : `Deposit ${formatPrice(property.securityDeposit ?? 0)}`}
                    {property.negotiable && " · Negotiable"}
                  </p>
                </div>

                <div className="text-muted-foreground flex gap-5 text-xs">
                  <span className="flex items-center gap-1.5">
                    <Eye className="size-3.5" /> {formatNumber(property.views)} views
                  </span>
                  <span>Listed {timeAgo(property.createdAt)}</span>
                </div>
              </div>

              {/* Key specs strip */}
              <dl className="bg-secondary/60 mt-5 grid grid-cols-2 gap-4 rounded-2xl p-4 sm:grid-cols-4">
                <Spec
                  label="Configuration"
                  value={bhkLabel(property.bedrooms, property.propertyType)}
                />
                <Spec label="Built-up area" value={formatArea(property.areaSqft)} />
                <Spec label="Bathrooms" value={String(property.bathrooms)} />
                <Spec
                  label="Facing"
                  value={property.facing}
                />
              </dl>

              <div className="mt-5">
                <PropertyActions property={property} />
              </div>
            </header>

            <PropertyOverview property={property} />

            <AmenitiesGrid amenities={property.amenities} />

            <FloorPlans plans={property.floorPlans} isRent={isRent} />

            {/* Location -------------------------------------------- */}
            <section>
              <h2 className="font-heading mb-3 text-lg font-bold">
                Location & connectivity
              </h2>
              <PropertyMap
                geo={property.geo}
                address={property.address}
                title={property.title}
              />
            </section>

            <NearbyPlaces
              schools={property.nearby.schools}
              hospitals={property.nearby.hospitals}
              metro={property.nearby.metro}
            />

            {/* Calculators ----------------------------------------- */}
            {!isRent && (
              <section className="grid gap-6 xl:grid-cols-2">
                <EmiCalculator price={property.price} state={city?.state} />
                <EligibilityCalculator price={property.price} />
              </section>
            )}

            {/* Locality insight ------------------------------------ */}
            {city && (
              <Card className="shadow-soft">
                <CardContent className="flex flex-wrap items-center gap-6 py-6">
                  <div className="bg-brand/10 text-brand flex size-12 items-center justify-center rounded-2xl">
                    <TrendingUp className="size-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold">
                      {property.locality} price trend
                    </h3>
                    <p className="text-muted-foreground mt-1 text-sm">
                      Average rate in {city.name} is currently ₹
                      {formatNumber(city.avgPricePerSqft)} per sq.ft.
                      {property.pricePerSqft &&
                        (property.pricePerSqft < city.avgPricePerSqft
                          ? ` This listing is priced about ${Math.round(
                              (1 - property.pricePerSqft / city.avgPricePerSqft) * 100,
                            )}% below the city average.`
                          : ` This listing sits about ${Math.round(
                              (property.pricePerSqft / city.avgPricePerSqft - 1) * 100,
                            )}% above the city average.`)}
                    </p>
                  </div>
                  <Link
                    href={`${listingRoute}?city=${encodeURIComponent(city.name)}&locality=${encodeURIComponent(property.locality)}`}
                    className="text-brand shrink-0 text-sm font-semibold hover:underline"
                  >
                    Compare in {property.locality}
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar -------------------------------------------------- */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <ContactPanel property={property} agent={agent} />

            {builder && (
              <Card className="shadow-soft mt-5">
                <CardContent className="py-5">
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Developed by
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="bg-brand-gradient flex size-11 items-center justify-center rounded-xl text-sm font-extrabold text-white">
                      {builder.logo}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/builders/${builder.slug}`}
                        className="hover:text-brand text-sm font-bold"
                      >
                        {builder.name}
                      </Link>
                      <p className="text-muted-foreground text-xs">
                        {builder.projectsCompleted} projects · since{" "}
                        {builder.establishedYear}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="shadow-soft mt-5">
              <CardContent className="py-5">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <Sparkles className="text-brand size-4" />
                  Before you visit
                </p>
                <ul className="text-muted-foreground mt-3 space-y-2 text-xs leading-relaxed">
                  <li>· Ask for the chain of title and the latest tax receipt.</li>
                  <li>· Check the society NOC and any pending maintenance dues.</li>
                  <li>· Confirm the carpet area against the sanctioned plan.</li>
                  <li>· Never transfer a token amount before verifying ownership.</li>
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>

        {/* Similar -------------------------------------------------- */}
        {similar.length > 0 && (
          <section className="mt-14">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 className="font-heading text-xl font-bold sm:text-2xl">
                  Similar properties in {property.city}
                </h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Comparable configuration and budget, same micro-market.
                </p>
              </div>
              <Link
                href={`${listingRoute}?city=${encodeURIComponent(property.city)}`}
                className="text-brand shrink-0 text-sm font-semibold hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <JsonLd
        data={[
          propertySchema(property),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: property.city, url: `${listingRoute}?city=${property.city}` },
            { name: property.title, url: `/property/${property.slug}` },
          ]),
        ]}
      />
    </>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-heading mt-0.5 text-sm font-bold">{value}</dd>
    </div>
  );
}
