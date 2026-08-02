import Link from "next/link";
import { ArrowUpRight, Building2, CalendarClock, MapPin } from "lucide-react";
import { PROJECTS } from "@/lib/data/projects";
import { getBuilder } from "@/lib/data/builders";
import { formatRange } from "@/lib/format";
import { POSSESSION_LABELS } from "@/lib/constants";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";

export function NewProjects() {
  return (
    <section className="bg-secondary/40 border-y py-16 lg:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="New launches"
          title="Projects taking bookings right now"
          description="RERA-registered developments with published possession dates, unit mixes and builder track records."
          href="/projects"
          hrefLabel="All new projects"
        />

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project) => {
            const builder = getBuilder(project.builderId);
            return (
              <StaggerItem key={project.id}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="group bg-card shadow-soft hover:shadow-soft-lg flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow"
                >
                  <div className="relative">
                    <SmartImage
                      src={project.cover}
                      alt={project.name}
                      width={640}
                      height={420}
                      sizes="(max-width: 640px) 100vw, 33vw"
                      wrapperClassName="h-48 w-full"
                      className="size-full transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />

                    <Badge className="bg-brand-gradient absolute top-3 left-3 border-0 font-semibold text-white shadow-sm">
                      {POSSESSION_LABELS[project.possession]}
                    </Badge>
                    {project.reraApproved && (
                      <Badge className="bg-success absolute top-3 right-3 border-0 font-semibold text-white shadow-sm">
                        RERA
                      </Badge>
                    )}

                    <p className="absolute bottom-3 left-4 text-xs font-semibold text-white/90">
                      {project.towers} towers · {project.acres} acres
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-heading text-lg font-bold">
                        {project.name}
                      </h3>
                      <ArrowUpRight className="text-muted-foreground group-hover:text-brand mt-1 size-4 shrink-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
                      <MapPin className="size-3.5" />
                      {project.locality}, {project.city}
                    </p>

                    {builder && (
                      <p className="text-muted-foreground mt-2.5 flex items-center gap-1.5 text-xs">
                        <Building2 className="size-3.5" /> By {builder.name}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.units.slice(0, 3).map((u) => (
                        <span
                          key={u.config}
                          className="bg-secondary rounded-md px-2 py-1 text-[0.7rem] font-semibold"
                        >
                          {u.config}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-end justify-between border-t pt-4">
                      <div>
                        <p className="text-muted-foreground text-[0.68rem] font-semibold tracking-wide uppercase">
                          Starting from
                        </p>
                        <p className="font-heading text-brand text-base font-extrabold">
                          {formatRange(project.priceFrom, project.priceTo)}
                        </p>
                      </div>
                      <p className="text-muted-foreground flex items-center gap-1 text-[0.7rem]">
                        <CalendarClock className="size-3.5" />
                        {new Date(project.possessionDate).toLocaleDateString(
                          "en-IN",
                          { month: "short", year: "numeric" },
                        )}
                      </p>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
