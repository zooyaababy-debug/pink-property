import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  CalendarClock,
  Check,
  LandPlot,
  Layers,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { PROJECTS, getProject } from "@/lib/data/projects";
import { getBuilder } from "@/lib/data/builders";
import { POSSESSION_LABELS } from "@/lib/constants";
import { formatArea, formatDate, formatNumber, formatPrice, formatRange } from "@/lib/format";
import { breadcrumbSchema, buildMetadata, projectSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { PropertyMap } from "@/components/property/property-map";
import { AmenitiesGrid } from "@/components/property/amenities-grid";
import { EmiCalculator } from "@/components/property/emi-calculator";
import { ContactPanel } from "@/components/property/contact-panel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Property } from "@/lib/types";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project)
    return buildMetadata({ title: "Project not found", description: "", noIndex: true });

  return buildMetadata({
    title: `${project.name}, ${project.locality} — ${formatRange(project.priceFrom, project.priceTo)}`,
    description: `${project.name} in ${project.locality}, ${project.city}. ${project.units.length} configurations, ${project.totalUnits} units across ${project.acres} acres. RERA ${project.reraId}. Possession ${formatDate(project.possessionDate)}.`,
    path: `/projects/${project.slug}`,
    image: project.cover,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const builder = getBuilder(project.builderId);

  // The enquiry panel is shared with property pages; adapt the project to it.
  const asProperty = {
    id: project.id,
    slug: project.slug,
    title: project.name,
    price: project.priceFrom,
    images: [project.cover],
    locality: project.locality,
    city: project.city,
    postedBy: "builder",
    ownerName: builder?.name ?? "Sales team",
    ownerPhone: "+91 98100 40404",
    verified: true,
  } as Property;

  return (
    <>
      {/* Hero ---------------------------------------------------------- */}
      <div className="relative">
        <SmartImage
          src={project.cover}
          alt={project.name}
          fill
          priority
          sizes="100vw"
          wrapperClassName="absolute inset-0 size-full"
          className="size-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25" />

        <div className="relative">
          <div className="container-page py-16 lg:py-24">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-brand-gradient border-0 font-semibold text-white">
                {POSSESSION_LABELS[project.possession]}
              </Badge>
              {project.reraApproved && (
                <Badge className="bg-success border-0 font-semibold text-white">
                  <ShieldCheck className="size-3.5" /> {project.reraId}
                </Badge>
              )}
            </div>

            <h1 className="font-heading mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-balance text-white sm:text-5xl">
              {project.name}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-white/80">
              <MapPin className="size-4" />
              {project.locality}, {project.city}
              {builder && (
                <>
                  <span className="text-white/40">·</span>
                  <Link
                    href={`/builders/${builder.slug}`}
                    className="font-semibold hover:underline"
                  >
                    by {builder.name}
                  </Link>
                </>
              )}
            </p>

            <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              <HeroStat label="Starting at" value={formatPrice(project.priceFrom)} />
              <HeroStat label="Towers" value={String(project.towers)} />
              <HeroStat label="Land parcel" value={`${project.acres} acres`} />
              <HeroStat
                label="Possession"
                value={new Date(project.possessionDate).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              />
            </dl>
          </div>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_23rem] xl:grid-cols-[1fr_25rem]">
          <div className="min-w-0 space-y-6">
            {/* About ------------------------------------------------- */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="text-base">About {project.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {project.description}
                </p>

                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm">
                      <span className="bg-success/10 text-success mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                        <Check className="size-3" />
                      </span>
                      <span className="text-muted-foreground">{h}</span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-4">
                  <MiniStat Icon={Layers} label="Towers" value={String(project.towers)} />
                  <MiniStat
                    Icon={Building2}
                    label="Total units"
                    value={formatNumber(project.totalUnits)}
                  />
                  <MiniStat
                    Icon={LandPlot}
                    label="Area"
                    value={`${project.acres} acres`}
                  />
                  <MiniStat
                    Icon={CalendarClock}
                    label="Handover"
                    value={formatDate(project.possessionDate)}
                  />
                </dl>
              </CardContent>
            </Card>

            {/* Unit mix ---------------------------------------------- */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="text-base">
                  Configurations & pricing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border">
                  <Table>
                    <TableHeader className="bg-secondary">
                      <TableRow>
                        <TableHead>Configuration</TableHead>
                        <TableHead className="text-right">Area</TableHead>
                        <TableHead className="text-right">Price from</TableHead>
                        <TableHead className="text-right">Rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.units.map((u) => (
                        <TableRow key={u.config}>
                          <TableCell className="font-semibold">
                            {u.config}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatArea(u.areaSqft)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-semibold">
                            {formatPrice(u.priceFrom)}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-right tabular-nums">
                            ₹{formatNumber(Math.round(u.priceFrom / u.areaSqft))}/sq.ft
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <p className="text-muted-foreground mt-3 text-xs">
                  Prices exclude GST, stamp duty, registration and preferential
                  location charges where applicable.
                </p>
              </CardContent>
            </Card>

            {/* Gallery ------------------------------------------------ */}
            <section>
              <h2 className="font-heading mb-3 text-lg font-bold">Gallery</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {project.gallery.map((src, i) => (
                  <SmartImage
                    key={src + i}
                    src={src}
                    alt={`${project.name} photo ${i + 1}`}
                    width={500}
                    height={380}
                    sizes="(max-width: 640px) 50vw, 22vw"
                    wrapperClassName="h-32 w-full rounded-xl sm:h-40"
                    className="size-full transition-transform duration-700 hover:scale-105"
                  />
                ))}
              </div>
            </section>

            <AmenitiesGrid amenities={project.amenities} />

            <section>
              <h2 className="font-heading mb-3 text-lg font-bold">Location</h2>
              <PropertyMap
                geo={project.geo}
                address={`${project.name}, ${project.locality}, ${project.city}`}
                title={project.name}
              />
            </section>

            <EmiCalculator price={project.priceFrom} />
          </div>

          {/* Sidebar --------------------------------------------------- */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <ContactPanel property={asProperty} />

            {builder && (
              <Card className="shadow-soft mt-5">
                <CardContent className="py-5">
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    About the developer
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="bg-brand-gradient flex size-11 items-center justify-center rounded-xl text-sm font-extrabold text-white">
                      {builder.logo}
                    </span>
                    <div>
                      <Link
                        href={`/builders/${builder.slug}`}
                        className="hover:text-brand text-sm font-bold"
                      >
                        {builder.name}
                      </Link>
                      <p className="text-muted-foreground text-xs">
                        Est. {builder.establishedYear} · {builder.headquarters}
                      </p>
                    </div>
                  </div>
                  <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
                    {builder.about}
                  </p>
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-center">
                    <div>
                      <dt className="text-muted-foreground text-[0.68rem]">
                        Completed
                      </dt>
                      <dd className="font-heading text-brand text-base font-extrabold">
                        {builder.projectsCompleted}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground text-[0.68rem]">
                        Ongoing
                      </dt>
                      <dd className="font-heading text-brand text-base font-extrabold">
                        {builder.projectsOngoing}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </div>

      <JsonLd
        data={[
          projectSchema(project),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "New Projects", url: "/projects" },
            { name: project.name, url: `/projects/${project.slug}` },
          ]),
        ]}
      />
    </>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl px-4 py-3 text-white">
      <dt className="text-[0.68rem] font-semibold tracking-wide text-white/70 uppercase">
        {label}
      </dt>
      <dd className="font-heading mt-0.5 text-base font-extrabold">{value}</dd>
    </div>
  );
}

function MiniStat({
  Icon,
  label,
  value,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="bg-brand/10 text-brand flex size-8 shrink-0 items-center justify-center rounded-lg">
        <Icon className="size-4" />
      </span>
      <div>
        <dt className="text-muted-foreground text-xs">{label}</dt>
        <dd className="text-sm font-semibold">{value}</dd>
      </div>
    </div>
  );
}
