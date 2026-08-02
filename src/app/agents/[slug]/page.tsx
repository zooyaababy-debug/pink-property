import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  Handshake,
  Languages,
  Mail,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { AGENTS, getAgent } from "@/lib/data/agents";
import { propertiesByAgent } from "@/lib/data/properties";
import { agentSchema, breadcrumbSchema, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { PropertyCard } from "@/components/property/property-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function generateStaticParams() {
  return AGENTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const agent = getAgent(slug);
  if (!agent)
    return buildMetadata({ title: "Agent not found", description: "", noIndex: true });

  return buildMetadata({
    title: `${agent.name} — Property Agent in ${agent.city}`,
    description: `${agent.name} of ${agent.agency}, a verified property agent covering ${agent.localities.join(", ")} in ${agent.city}. ${agent.experienceYears} years' experience, ${agent.dealsClosed} deals closed, rated ${agent.rating}/5.`,
    path: `/agents/${agent.slug}`,
    image: agent.avatar,
  });
}

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = getAgent(slug);
  if (!agent) notFound();

  const listings = propertiesByAgent(agent.id);

  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-12 lg:py-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="relative shrink-0">
              <SmartImage
                src={agent.avatar}
                alt={agent.name}
                width={240}
                height={240}
                priority
                sizes="128px"
                wrapperClassName="shadow-soft-lg size-28 rounded-3xl ring-4 ring-[var(--background)] sm:size-32"
                className="size-full"
              />
              {agent.verified && (
                <span className="bg-success absolute -right-2 -bottom-2 flex size-8 items-center justify-center rounded-full text-white ring-4 ring-[var(--background)]">
                  <BadgeCheck className="size-4" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                {agent.name}
              </h1>
              <p className="text-muted-foreground mt-1 text-sm">{agent.agency}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="flex items-center gap-1.5">
                  <Star className="fill-gold text-gold size-4" />
                  <span className="font-bold">{agent.rating}</span>
                  <span className="text-muted-foreground text-xs">
                    ({agent.reviewCount} reviews)
                  </span>
                </span>
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <MapPin className="size-3.5" /> {agent.city}
                </span>
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Briefcase className="size-3.5" /> {agent.experienceYears} years
                </span>
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Languages className="size-3.5" /> {agent.languages.join(", ")}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {agent.specialisation.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:w-56">
              <Button asChild className="bg-brand-gradient font-semibold text-white">
                <a href={`tel:${agent.phone.replace(/\s/g, "")}`}>
                  <Phone className="size-4" /> {agent.phone}
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={`mailto:${agent.email}`}>
                  <Mail className="size-4" /> Email agent
                </a>
              </Button>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Active listings" value={String(agent.activeListings)} />
            <Stat label="Deals closed" value={String(agent.dealsClosed)} />
            <Stat label="Experience" value={`${agent.experienceYears} years`} />
            <Stat label="Rating" value={`${agent.rating} / 5`} />
          </dl>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            <Card className="shadow-soft mb-8">
              <CardContent className="py-6">
                <h2 className="font-heading mb-2 text-base font-bold">
                  About {agent.name.split(" ")[0]}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {agent.about}
                </p>

                <h3 className="mt-5 mb-2 text-sm font-bold">Areas covered</h3>
                <div className="flex flex-wrap gap-1.5">
                  {agent.localities.map((l) => (
                    <Link
                      key={l}
                      href={`/buy?city=${encodeURIComponent(agent.city)}&locality=${encodeURIComponent(l)}`}
                      className="bg-secondary hover:bg-brand/10 hover:text-brand rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                    >
                      {l}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            <h2 className="font-heading mb-5 text-xl font-bold">
              Listings by {agent.name.split(" ")[0]}
              <span className="text-muted-foreground ml-2 text-sm font-normal">
                ({listings.length})
              </span>
            </h2>

            {listings.length === 0 ? (
              <div className="bg-card rounded-2xl border border-dashed px-6 py-14 text-center">
                <p className="text-muted-foreground text-sm">
                  No live listings right now. Call or email to discuss what you
                  are looking for — most of this agent&apos;s inventory moves
                  before it reaches the site.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {listings.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <Card className="shadow-soft">
              <CardContent className="py-6">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <Handshake className="text-brand size-4" />
                  Why work with a verified agent
                </p>
                <ul className="text-muted-foreground mt-3 space-y-2.5 text-xs leading-relaxed">
                  <li>
                    · RERA registration checked against the state portal, not
                    self-declared.
                  </li>
                  <li>
                    · Ratings restricted to buyers and tenants who completed a
                    transaction through Cloudaise.
                  </li>
                  <li>
                    · Locality coverage is verified, so you are not routed to an
                    agent who will sub-broker your enquiry.
                  </li>
                  <li>
                    · Any brokerage is disclosed upfront before a site visit is
                    scheduled.
                  </li>
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <JsonLd
        data={[
          agentSchema(agent),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Agents", url: "/agents" },
            { name: agent.name, url: `/agents/${agent.slug}` },
          ]),
        ]}
      />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass shadow-soft rounded-2xl px-4 py-3.5">
      <dt className="text-muted-foreground text-[0.68rem] font-semibold tracking-wide uppercase">
        {label}
      </dt>
      <dd className="font-heading text-brand mt-0.5 text-lg font-extrabold">
        {value}
      </dd>
    </div>
  );
}
