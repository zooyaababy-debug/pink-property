import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, MapPin, ShieldCheck, Star } from "lucide-react";
import { BUILDERS, getBuilder } from "@/lib/data/builders";
import { projectsByBuilder } from "@/lib/data/projects";
import { propertiesByBuilder } from "@/lib/data/properties";
import { POSSESSION_LABELS } from "@/lib/constants";
import { formatRange } from "@/lib/format";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { PropertyCard } from "@/components/property/property-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  return BUILDERS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const builder = getBuilder(slug);
  if (!builder)
    return buildMetadata({ title: "Builder not found", description: "", noIndex: true });

  return buildMetadata({
    title: `${builder.name} — Projects, Reviews & Delivery Record`,
    description: `${builder.name}, established ${builder.establishedYear} in ${builder.headquarters}. ${builder.projectsCompleted} projects delivered, ${builder.projectsOngoing} ongoing across ${builder.citiesPresent.join(", ")}.`,
    path: `/builders/${builder.slug}`,
    image: builder.cover,
  });
}

export default async function BuilderDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const builder = getBuilder(slug);
  if (!builder) notFound();

  const projects = projectsByBuilder(builder.id);
  const listings = propertiesByBuilder(builder.id);

  return (
    <>
      {/* Cover ---------------------------------------------------------- */}
      <div className="relative h-52 sm:h-64">
        <SmartImage
          src={builder.cover}
          alt={builder.name}
          fill
          priority
          sizes="100vw"
          wrapperClassName="absolute inset-0 size-full"
          className="size-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/30" />
      </div>

      <div className="container-page">
        <div className="-mt-16 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end">
          <span className="bg-brand-gradient shadow-soft-lg flex size-24 shrink-0 items-center justify-center rounded-3xl text-2xl font-extrabold text-white ring-4 ring-[var(--background)]">
            {builder.logo}
          </span>

          <div className="min-w-0 flex-1 pb-1">
            <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
              {builder.name}
            </h1>
            <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5" /> {builder.headquarters}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarClock className="size-3.5" /> Est. {builder.establishedYear}
              </span>
              <span className="flex items-center gap-1">
                <Star className="fill-gold text-gold size-3.5" />
                <span className="font-bold">{builder.rating}</span>
              </span>
            </p>
          </div>

          {builder.reraRegistered && (
            <Badge className="bg-success h-8 shrink-0 self-start border-0 px-3 font-semibold text-white sm:self-end">
              <ShieldCheck className="size-3.5" /> RERA registered
            </Badge>
          )}
        </div>

        <div className="py-10 lg:py-12">
          <dl className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Projects delivered" value={String(builder.projectsCompleted)} />
            <Stat label="Ongoing projects" value={String(builder.projectsOngoing)} />
            <Stat label="Cities" value={String(builder.citiesPresent.length)} />
            <Stat label="Buyer rating" value={`${builder.rating} / 5`} />
          </dl>

          <section className="mb-12">
            <h2 className="font-heading mb-3 text-lg font-bold">
              About the developer
            </h2>
            <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">
              {builder.about}
            </p>
            <p className="text-muted-foreground mt-3 text-sm">
              Present in{" "}
              <span className="text-foreground font-semibold">
                {builder.citiesPresent.join(", ")}
              </span>
              .
            </p>
          </section>

          {/* Projects ---------------------------------------------- */}
          <section className="mb-12">
            <h2 className="font-heading mb-5 text-xl font-bold">
              Projects on Cloudaise
              <span className="text-muted-foreground ml-2 text-sm font-normal">
                ({projects.length})
              </span>
            </h2>

            {projects.length === 0 ? (
              <EmptyBlock text="No live projects from this developer right now." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.slug}`}
                    className="group bg-card shadow-soft hover:shadow-soft-lg overflow-hidden rounded-2xl border transition-shadow"
                  >
                    <SmartImage
                      src={project.cover}
                      alt={project.name}
                      width={640}
                      height={420}
                      sizes="(max-width: 640px) 100vw, 33vw"
                      wrapperClassName="h-44 w-full"
                      className="size-full transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="p-5">
                      <Badge variant="secondary" className="mb-2">
                        {POSSESSION_LABELS[project.possession]}
                      </Badge>
                      <h3 className="font-heading text-base font-bold">
                        {project.name}
                      </h3>
                      <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
                        <MapPin className="size-3.5" /> {project.locality},{" "}
                        {project.city}
                      </p>
                      <p className="font-heading text-brand mt-3 text-sm font-extrabold">
                        {formatRange(project.priceFrom, project.priceTo)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Listings ----------------------------------------------- */}
          <section>
            <h2 className="font-heading mb-5 text-xl font-bold">
              Individual listings
              <span className="text-muted-foreground ml-2 text-sm font-normal">
                ({listings.length})
              </span>
            </h2>

            {listings.length === 0 ? (
              <EmptyBlock text="No individual units listed by this developer at the moment." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {listings.slice(0, 6).map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            )}
          </section>

          <div className="mt-10 flex justify-center">
            <Button asChild variant="outline" className="rounded-full font-semibold">
              <Link href="/builders">Browse all builders</Link>
            </Button>
          </div>
        </div>
      </div>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Builders", url: "/builders" },
          { name: builder.name, url: `/builders/${builder.slug}` },
        ])}
      />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card shadow-soft rounded-2xl border px-4 py-4">
      <dt className="text-muted-foreground text-[0.68rem] font-semibold tracking-wide uppercase">
        {label}
      </dt>
      <dd className="font-heading text-brand mt-1 text-xl font-extrabold">
        {value}
      </dd>
    </div>
  );
}

function EmptyBlock({ text }: { text: string }) {
  return (
    <div className="bg-card rounded-2xl border border-dashed px-6 py-12 text-center">
      <p className="text-muted-foreground text-sm">{text}</p>
    </div>
  );
}
