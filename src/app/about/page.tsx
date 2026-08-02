import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Eye,
  Handshake,
  Heart,
  ScrollText,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { SITE } from "@/lib/constants";
import { CITIES } from "@/lib/data/cities";
import { AVATARS, RESIDENTIAL_IMAGES } from "@/lib/data/images";
import { breadcrumbSchema, buildMetadata, faqSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { SmartImage } from "@/components/shared/smart-image";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = buildMetadata({
  title: `About ${SITE.name} — Why We Built a Verified Marketplace`,
  description:
    `${SITE.name} exists because property search in India is full of listings that do not exist. Here is how we verify, what we refuse to do, and who is behind it.`,
  path: "/about",
});

const VALUES = [
  {
    Icon: BadgeCheck,
    title: "Verify before publish",
    body: "Ownership or authorisation documents are checked, photos are matched to the actual address, and RERA numbers are confirmed on the state portal. A listing that fails any of these does not go live.",
  },
  {
    Icon: Eye,
    title: "Price transparency",
    body: "Every listing shows the rate per square foot, maintenance, deposit and where it sits against the locality average. No hidden charges surfacing at the token stage.",
  },
  {
    Icon: Handshake,
    title: "Direct contact",
    body: "Owner listings connect you to the owner. We do not sell your number to a panel of brokers or route enquiries to whoever paid most that week.",
  },
  {
    Icon: ScrollText,
    title: "Say the difficult thing",
    body: "Our guides tell you when renting beats buying and which corridors have too much supply. That costs us listings and keeps the advice worth reading.",
  },
];

const TEAM = [
  {
    name: "Aarav Mehta",
    role: "Founder & CEO",
    bio: "Fifteen years in proptech and residential development. Started Cloudaise after his own six-month search turned up more fake listings than real ones.",
    avatar: AVATARS[0],
  },
  {
    name: "Divya Raghunathan",
    role: "Head of Verification",
    bio: "Former title-search lawyer. Built the document-checking process that every listing on the platform goes through before publication.",
    avatar: AVATARS[4],
  },
  {
    name: "Karthik Subramanian",
    role: "Chief Technology Officer",
    bio: "Previously led search infrastructure at a large travel marketplace. Owns the ranking, recommendation and fraud-detection systems.",
    avatar: AVATARS[7],
  },
  {
    name: "Ishita Bose",
    role: "Head of Partnerships",
    bio: "Runs agent and builder onboarding, including the RERA checks and the rating system that only counts completed transactions.",
    avatar: AVATARS[9],
  },
];

const MILESTONES = [
  { year: "2023", text: "Founded in Noida with two cities and 400 listings." },
  { year: "2024", text: "Verification process formalised; the green badge launches." },
  { year: "2025", text: "Expanded to eight metros and crossed 50,000 live listings." },
  { year: "2026", text: "AI search and recommendations go live across the platform." },
];

const FAQS = [
  {
    q: `How does ${SITE.name} make money?`,
    a: "Paid memberships for agents and builders, featured listing placements, and advertising from developers and lending partners. Buyers and tenants pay us nothing, and owners can list free.",
  },
  {
    q: "Do you charge brokerage?",
    a: "No. We are a marketplace, not a brokerage. Where an agent is involved, their brokerage is disclosed on the listing before you schedule a visit.",
  },
  {
    q: "What does the verified badge actually mean?",
    a: "That we have seen an ownership or authorisation document, matched the photos to the address, and confirmed the RERA registration where one exists. It is not a valuation or a legal opinion.",
  },
  {
    q: "Can I get my listing removed?",
    a: "Yes, from your dashboard at any time, or by writing to us. Removed listings stop appearing in search within minutes.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero ---------------------------------------------------------- */}
      <section className="mesh-hero border-b">
        <div className="container-page py-14 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
                About us
              </span>
              <h1 className="font-heading text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                Property search should not require a{" "}
                <span className="text-brand-gradient">leap of faith</span>
              </h1>
              <p className="text-muted-foreground mt-5 text-base leading-relaxed">
                Most people looking for a home in India spend weeks calling
                numbers on listings that were sold months ago, or that never
                existed. Cloudaise started as a reaction to exactly that.
              </p>
              <p className="text-muted-foreground mt-4 text-base leading-relaxed">
                We check documents before a listing goes live, publish the rate
                per square foot next to the locality average, and let you reach
                the actual owner. It is slower to grow this way. It is the only
                version worth building.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-brand-gradient font-semibold text-white">
                  <Link href="/buy">Start searching</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/contact">Talk to us</Link>
                </Button>
              </div>
            </div>

            <Reveal className="relative">
              <div className="grid grid-cols-2 gap-4">
                <SmartImage
                  src={RESIDENTIAL_IMAGES[1]}
                  alt=""
                  width={500}
                  height={640}
                  priority
                  sizes="(max-width: 1024px) 45vw, 24vw"
                  wrapperClassName="shadow-soft-lg h-64 w-full rounded-3xl"
                  className="size-full"
                />
                <SmartImage
                  src={RESIDENTIAL_IMAGES[6]}
                  alt=""
                  width={500}
                  height={640}
                  sizes="(max-width: 1024px) 45vw, 24vw"
                  wrapperClassName="shadow-soft-lg mt-10 h-64 w-full rounded-3xl"
                  className="size-full"
                />
              </div>
            </Reveal>
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { value: "1.1 Lakh+", label: "Verified listings" },
              { value: `${CITIES.length}`, label: "Metro markets" },
              { value: "4,200+", label: "Registered agents" },
              { value: "₹9,800 Cr", label: "Property transacted" },
            ].map((s) => (
              <div key={s.label} className="glass shadow-soft rounded-2xl px-5 py-5">
                <dt className="font-heading text-brand text-2xl font-extrabold">
                  {s.value}
                </dt>
                <dd className="text-muted-foreground mt-1 text-sm">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Mission ------------------------------------------------------- */}
      <section className="container-page py-16 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="shadow-soft">
            <CardContent className="py-7">
              <span className="bg-brand/10 text-brand mb-4 flex size-11 items-center justify-center rounded-2xl">
                <Target className="size-5" />
              </span>
              <h2 className="font-heading text-xl font-bold">Our mission</h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Make the Indian property market legible. Every listing carries
                the same set of facts — area, rate, possession, RERA status,
                who is selling — so that comparing two homes is a question of
                preference rather than detective work.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardContent className="py-7">
              <span className="bg-gold/18 text-gold-foreground dark:text-gold mb-4 flex size-11 items-center justify-center rounded-2xl">
                <Sparkles className="size-5" />
              </span>
              <h2 className="font-heading text-xl font-bold">What we will not do</h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Sell your phone number to a broker panel. Rank a listing higher
                because the developer paid us without labelling it. Publish a
                property we could not verify. These are not policies we intend
                to revisit when growth slows.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Values -------------------------------------------------------- */}
      <section className="bg-secondary/40 border-y py-16 lg:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="How we operate"
            title="Four rules that shape every decision"
            align="center"
          />

          <Stagger className="grid gap-5 sm:grid-cols-2">
            {VALUES.map(({ Icon, title, body }) => (
              <StaggerItem key={title}>
                <Card className="shadow-soft h-full">
                  <CardContent className="flex gap-4 py-6">
                    <span className="bg-brand/10 text-brand flex size-11 shrink-0 items-center justify-center rounded-2xl">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-heading text-base font-bold">{title}</h3>
                      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                        {body}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Timeline ------------------------------------------------------ */}
      <section className="container-page py-16 lg:py-20">
        <SectionHeading eyebrow="Journey" title="How we got here" align="center" />

        <div className="relative mx-auto max-w-3xl">
          <div className="bg-border absolute top-0 bottom-0 left-[0.9rem] w-px sm:left-1/2" />
          {MILESTONES.map((m, i) => (
            <Reveal
              key={m.year}
              delay={i * 0.08}
              className="relative mb-8 pl-10 last:mb-0 sm:pl-0"
            >
              <div
                className={
                  i % 2 === 0
                    ? "sm:mr-auto sm:w-[46%] sm:pr-8 sm:text-right"
                    : "sm:ml-auto sm:w-[46%] sm:pl-8"
                }
              >
                <span className="bg-brand ring-background absolute top-1.5 left-0 size-4 rounded-full ring-4 sm:left-1/2 sm:-translate-x-1/2" />
                <p className="font-heading text-brand text-lg font-extrabold">
                  {m.year}
                </p>
                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                  {m.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Team ---------------------------------------------------------- */}
      <section className="bg-secondary/40 border-y py-16 lg:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="The team"
            title="People who have been on both sides of a deal"
            align="center"
          />

          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((person) => (
              <StaggerItem key={person.name}>
                <Card className="shadow-soft h-full">
                  <CardContent className="flex h-full flex-col items-center py-7 text-center">
                    <SmartImage
                      src={person.avatar}
                      alt={person.name}
                      width={160}
                      height={160}
                      sizes="80px"
                      wrapperClassName="ring-brand/15 size-20 rounded-2xl ring-4"
                      className="size-full"
                    />
                    <h3 className="font-heading mt-4 text-base font-bold">
                      {person.name}
                    </h3>
                    <p className="text-brand text-xs font-semibold">
                      {person.role}
                    </p>
                    <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                      {person.bio}
                    </p>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* FAQ ----------------------------------------------------------- */}
      <section className="container-page py-16 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <SectionHeading
            eyebrow="Questions"
            title="The things people ask us most"
            align="center"
          />

          <Accordion className="w-full">
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-base font-semibold">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <Card className="bg-brand-gradient shadow-soft-lg mt-10 border-0 text-white">
            <CardContent className="flex flex-wrap items-center gap-5 py-7">
              <span className="glass flex size-12 items-center justify-center rounded-2xl">
                <Users className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-lg font-bold">
                  Still have a question?
                </h2>
                <p className="mt-1 text-sm text-white/80">
                  Write to {SITE.email} or use the contact form — a person
                  answers, usually the same day.
                </p>
              </div>
              <Button
                asChild
                className="shrink-0 border-0 bg-white font-semibold text-[color:var(--brand)] hover:bg-white/90"
              >
                <Link href="/contact">
                  <Heart className="size-4" /> Contact us
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <JsonLd
        data={[
          faqSchema(FAQS),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "About", url: "/about" },
          ]),
        ]}
      />
    </>
  );
}
