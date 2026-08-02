import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { AGENTS } from "@/lib/data/agents";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stagger, StaggerItem } from "@/components/shared/motion";

export function VerifiedAgents() {
  return (
    <section className="container-page py-16 lg:py-20">
      <SectionHeading
        eyebrow="People, not call centres"
        title="Verified agents who know their micro-market"
        description="Every agent here is RERA-registered, rated by buyers who actually closed, and restricted to the localities they genuinely work in."
        href="/agents"
        hrefLabel="Meet all agents"
      />

      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {AGENTS.slice(0, 4).map((agent) => (
          <StaggerItem key={agent.id}>
            <Link
              href={`/agents/${agent.slug}`}
              className="group bg-card shadow-soft hover:shadow-soft-lg hover:border-brand/40 flex h-full flex-col items-center rounded-2xl border p-6 text-center transition-all"
            >
              <div className="relative">
                <SmartImage
                  src={agent.avatar}
                  alt={agent.name}
                  width={160}
                  height={160}
                  sizes="80px"
                  wrapperClassName="ring-brand/15 group-hover:ring-brand/40 size-20 rounded-full ring-4 transition-all"
                  className="size-full"
                />
                {agent.verified && (
                  <span className="bg-success absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full text-white ring-2 ring-[var(--card)]">
                    <BadgeCheck className="size-3.5" />
                  </span>
                )}
              </div>

              <h3 className="font-heading mt-4 text-base font-bold">
                {agent.name}
              </h3>
              <p className="text-muted-foreground text-xs">{agent.agency}</p>

              <p className="text-muted-foreground mt-2 flex items-center gap-1 text-xs">
                <MapPin className="size-3.5" /> {agent.city}
              </p>

              <div className="mt-3 flex items-center gap-1">
                <Star className="fill-gold text-gold size-4" />
                <span className="text-sm font-bold">{agent.rating}</span>
                <span className="text-muted-foreground text-xs">
                  ({agent.reviewCount})
                </span>
              </div>

              <div className="mt-4 grid w-full grid-cols-2 gap-2 border-t pt-4 text-center">
                <div>
                  <p className="font-heading text-brand text-base font-extrabold">
                    {agent.activeListings}
                  </p>
                  <p className="text-muted-foreground text-[0.68rem]">
                    Listings
                  </p>
                </div>
                <div>
                  <p className="font-heading text-brand text-base font-extrabold">
                    {agent.experienceYears}y
                  </p>
                  <p className="text-muted-foreground text-[0.68rem]">
                    Experience
                  </p>
                </div>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
