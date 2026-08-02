import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Building2, CalendarClock, MapPin } from "lucide-react";
import { PROJECTS } from "@/lib/data/projects";
import { getBuilder } from "@/lib/data/builders";
import { CITIES } from "@/lib/data/cities";
import { POSSESSION_LABELS } from "@/lib/constants";
import { formatNumber, formatRange } from "@/lib/format";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = buildMetadata({
  title: "New Launch Projects — RERA Registered Developments",
  description:
    "Browse new residential projects taking bookings across Mumbai, Bangalore, Gurugram, Pune, Hyderabad and Noida. RERA numbers, unit mixes, possession dates and builder track records.",
  path: "/projects",
  keywords: ["new projects", "new launch", "under construction", "RERA projects"],
});

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const projects = city
    ? PROJECTS.filter((p) => p.city.toLowerCase() === city.toLowerCase())
    : PROJECTS;

  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-12 lg:py-16">
          <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            New launches
          </span>
          <h1 className="font-heading max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Projects taking bookings across India&apos;s growth corridors
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Every project below is RERA-registered with a filed completion date.
            We publish the registration number so you can verify progress on the
            state portal yourself before paying a booking amount.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            <CityChip label="All cities" href="/projects" active={!city} />
            {CITIES.filter((c) =>
              PROJECTS.some((p) => p.city === c.name),
            ).map((c) => (
              <CityChip
                key={c.slug}
                label={c.name}
                href={`/projects?city=${encodeURIComponent(c.name)}`}
                active={city?.toLowerCase() === c.name.toLowerCase()}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <p className="text-muted-foreground mb-6 text-sm">
          <span className="text-foreground font-bold">{projects.length}</span>{" "}
          {projects.length === 1 ? "project" : "projects"}
          {city ? ` in ${city}` : ""}
        </p>

        {projects.length === 0 ? (
          <div className="bg-card rounded-2xl border border-dashed px-6 py-16 text-center">
            <p className="font-heading text-lg font-bold">
              No projects listed in {city} yet
            </p>
            <p className="text-muted-foreground mt-2 text-sm">
              We are onboarding developers there now.{" "}
              <Link href="/projects" className="text-brand font-semibold">
                See all projects
              </Link>
              .
            </p>
          </div>
        ) : (
          <Stagger className="grid gap-6 lg:grid-cols-2">
            {projects.map((project) => {
              const builder = getBuilder(project.builderId);
              return (
                <StaggerItem key={project.id}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group bg-card shadow-soft hover:shadow-soft-lg flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow sm:flex-row"
                  >
                    <div className="relative sm:w-[17rem] sm:shrink-0">
                      <SmartImage
                        src={project.cover}
                        alt={project.name}
                        width={640}
                        height={520}
                        sizes="(max-width: 640px) 100vw, 17rem"
                        wrapperClassName="h-48 w-full sm:h-full sm:min-h-[15rem]"
                        className="size-full transition-transform duration-700 group-hover:scale-105"
                      />
                      <Badge className="bg-brand-gradient absolute top-3 left-3 border-0 font-semibold text-white">
                        {POSSESSION_LABELS[project.possession]}
                      </Badge>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-heading text-lg font-bold">
                          {project.name}
                        </h2>
                        <ArrowUpRight className="text-muted-foreground group-hover:text-brand mt-1 size-4 shrink-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>

                      <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
                        <MapPin className="size-3.5" />
                        {project.locality}, {project.city}
                      </p>

                      {builder && (
                        <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-xs">
                          <Building2 className="size-3.5" /> {builder.name}
                        </p>
                      )}

                      <p className="text-muted-foreground mt-3 line-clamp-2 text-sm">
                        {project.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.units.map((u) => (
                          <span
                            key={u.config}
                            className="bg-secondary rounded-md px-2 py-1 text-[0.7rem] font-semibold"
                          >
                            {u.config}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t pt-4">
                        <div>
                          <p className="text-muted-foreground text-[0.68rem] font-semibold tracking-wide uppercase">
                            Price range
                          </p>
                          <p className="font-heading text-brand text-base font-extrabold">
                            {formatRange(project.priceFrom, project.priceTo)}
                          </p>
                        </div>
                        <div className="text-muted-foreground text-right text-[0.7rem]">
                          <p className="flex items-center justify-end gap-1">
                            <CalendarClock className="size-3.5" />
                            {new Date(project.possessionDate).toLocaleDateString(
                              "en-IN",
                              { month: "short", year: "numeric" },
                            )}
                          </p>
                          <p className="mt-0.5">
                            {formatNumber(project.totalUnits)} units ·{" "}
                            {project.acres} acres
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </div>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "New Projects", url: "/projects" },
        ])}
      />
    </>
  );
}

function CityChip({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "bg-brand rounded-full px-4 py-2 text-sm font-semibold text-white"
          : "glass hover:text-brand rounded-full px-4 py-2 text-sm font-semibold transition-colors"
      }
    >
      {label}
    </Link>
  );
}
