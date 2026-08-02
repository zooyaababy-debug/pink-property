import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin, ShieldCheck, Star } from "lucide-react";
import { BUILDERS } from "@/lib/data/builders";
import { projectsByBuilder } from "@/lib/data/projects";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = buildMetadata({
  title: "Top Builders & Developers — Track Records and Live Projects",
  description:
    "Compare India's leading real estate developers by projects delivered, cities present, RERA registration and buyer ratings before you book in a new launch.",
  path: "/builders",
  keywords: ["builders", "developers", "real estate companies", "top builders India"],
});

export default function BuildersPage() {
  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-12 lg:py-16">
          <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            Developers
          </span>
          <h1 className="font-heading max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Judge a project by the builder&apos;s delivery record
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Completion counts, ongoing inventory, cities of operation and RERA
            registration for every developer listing on Cloudaise — the numbers
            that predict whether your possession date will hold.
          </p>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <Stagger className="grid gap-6 md:grid-cols-2">
          {BUILDERS.map((builder) => {
            const projects = projectsByBuilder(builder.id);
            return (
              <StaggerItem key={builder.id}>
                <Link
                  href={`/builders/${builder.slug}`}
                  className="group bg-card shadow-soft hover:shadow-soft-lg block h-full overflow-hidden rounded-2xl border transition-shadow"
                >
                  <div className="relative h-36">
                    <SmartImage
                      src={builder.cover}
                      alt={builder.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                      wrapperClassName="absolute inset-0 size-full"
                      className="size-full transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />

                    <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="glass-strong flex size-12 items-center justify-center rounded-xl text-base font-extrabold text-white">
                          {builder.logo}
                        </span>
                        <div>
                          <h2 className="font-heading text-lg font-bold text-white">
                            {builder.name}
                          </h2>
                          <p className="flex items-center gap-1.5 text-xs text-white/75">
                            <MapPin className="size-3" /> {builder.headquarters}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="size-5 shrink-0 text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1 text-sm">
                        <Star className="fill-gold text-gold size-4" />
                        <span className="font-bold">{builder.rating}</span>
                      </span>
                      {builder.reraRegistered && (
                        <Badge className="bg-success border-0 text-white">
                          <ShieldCheck className="size-3.5" /> RERA registered
                        </Badge>
                      )}
                      <Badge variant="secondary">
                        Since {builder.establishedYear}
                      </Badge>
                    </div>

                    <p className="text-muted-foreground mt-3 line-clamp-2 text-sm leading-relaxed">
                      {builder.about}
                    </p>

                    <dl className="mt-4 grid grid-cols-3 gap-3 border-t pt-4 text-center">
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
                      <div>
                        <dt className="text-muted-foreground text-[0.68rem]">
                          On Cloudaise
                        </dt>
                        <dd className="font-heading text-brand text-base font-extrabold">
                          {projects.length}
                        </dd>
                      </div>
                    </dl>

                    <p className="text-muted-foreground mt-3 text-xs">
                      Present in {builder.citiesPresent.join(", ")}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Builders", url: "/builders" },
        ])}
      />
    </>
  );
}
