import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Briefcase, MapPin, Star } from "lucide-react";
import { AGENTS } from "@/lib/data/agents";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = buildMetadata({
  title: "Verified Real Estate Agents — Rated by Buyers Who Closed",
  description:
    "Find RERA-registered property agents across Mumbai, Delhi, Bangalore, Pune, Hyderabad, Chennai, Gurugram and Noida, with verified ratings, active listings and locality expertise.",
  path: "/agents",
  keywords: ["real estate agents", "property brokers", "RERA agent", "property dealer"],
});

export default function AgentsPage() {
  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-12 lg:py-16">
          <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            Verified partners
          </span>
          <h1 className="font-heading max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Agents who actually work the locality you are buying in
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Every agent on Cloudaise is RERA-registered and restricted to the
            micro-markets they genuinely operate in. Ratings come only from
            buyers and tenants who completed a transaction.
          </p>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((agent) => (
            <StaggerItem key={agent.id}>
              <article className="group bg-card shadow-soft hover:shadow-soft-lg flex h-full flex-col rounded-2xl border p-6 transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    <SmartImage
                      src={agent.avatar}
                      alt={agent.name}
                      width={160}
                      height={160}
                      sizes="72px"
                      wrapperClassName="ring-brand/15 size-[4.5rem] rounded-2xl ring-4"
                      className="size-full"
                    />
                    {agent.verified && (
                      <span className="bg-success absolute -right-1.5 -bottom-1.5 flex size-6 items-center justify-center rounded-full text-white ring-2 ring-[var(--card)]">
                        <BadgeCheck className="size-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-heading text-base font-bold">
                      <Link
                        href={`/agents/${agent.slug}`}
                        className="hover:text-brand"
                      >
                        {agent.name}
                      </Link>
                    </h2>
                    <p className="text-muted-foreground truncate text-xs">
                      {agent.agency}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-xs">
                      <Star className="fill-gold text-gold size-3.5" />
                      <span className="font-bold">{agent.rating}</span>
                      <span className="text-muted-foreground">
                        ({agent.reviewCount} reviews)
                      </span>
                    </p>
                  </div>
                </div>

                <p className="text-muted-foreground mt-4 flex items-center gap-1.5 text-xs">
                  <MapPin className="size-3.5 shrink-0" />
                  {agent.localities.join(" · ")}
                </p>

                <p className="text-muted-foreground mt-1.5 flex items-center gap-1.5 text-xs">
                  <Briefcase className="size-3.5 shrink-0" />
                  {agent.experienceYears} years · {agent.dealsClosed} deals closed
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {agent.specialisation.map((s) => (
                    <Badge key={s} variant="secondary" className="text-[0.68rem]">
                      {s}
                    </Badge>
                  ))}
                </div>

                <p className="text-muted-foreground mt-4 line-clamp-3 flex-1 text-sm leading-relaxed">
                  {agent.about}
                </p>

                <div className="mt-5 flex items-center justify-between border-t pt-4">
                  <div>
                    <p className="font-heading text-brand text-lg font-extrabold">
                      {agent.activeListings}
                    </p>
                    <p className="text-muted-foreground text-[0.68rem]">
                      active listings
                    </p>
                  </div>
                  <Button asChild size="sm" className="bg-brand-gradient font-semibold text-white">
                    <Link href={`/agents/${agent.slug}`}>View profile</Link>
                  </Button>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Agents", url: "/agents" },
        ])}
      />
    </>
  );
}
