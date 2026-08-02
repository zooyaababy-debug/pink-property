import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/components/shared/social-icons";
import { SITE } from "@/lib/constants";
import { CITIES } from "@/lib/data/cities";
import { Logo } from "@/components/layout/logo";
import { Separator } from "@/components/ui/separator";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/buy", label: "Buy property" },
      { href: "/rent", label: "Rent property" },
      { href: "/commercial", label: "Commercial spaces" },
      { href: "/projects", label: "New projects" },
      { href: "/compare", label: "Compare properties" },
    ],
  },
  {
    title: "Partners",
    links: [
      { href: "/agents", label: "Verified agents" },
      { href: "/builders", label: "Top builders" },
      { href: "/add-property", label: "Post a property" },
      { href: "/dashboard/membership", label: "Membership plans" },
      { href: "/admin", label: "Admin panel" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/blog", label: "Insights & blog" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mesh-hero">
        <div className="container-page py-14 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
            <div className="max-w-sm">
              <Logo />
              <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
                A premium marketplace for buying, renting and investing in
                verified homes, commercial spaces and new launches across
                India&apos;s eight largest property markets.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm">
                <li className="flex items-start gap-2.5">
                  <MapPin className="text-brand mt-0.5 size-4 shrink-0" />
                  <span className="text-muted-foreground">{SITE.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="text-brand size-4 shrink-0" />
                  <a href={`tel:${SITE.phone}`} className="hover:text-brand">
                    {SITE.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="text-brand size-4 shrink-0" />
                  <a href={`mailto:${SITE.email}`} className="hover:text-brand">
                    {SITE.email}
                  </a>
                </li>
              </ul>

              <div className="mt-6 flex gap-2">
                {[
                  { href: SITE.social.instagram, Icon: InstagramIcon, label: "Instagram" },
                  { href: SITE.social.linkedin, Icon: LinkedinIcon, label: "LinkedIn" },
                  { href: SITE.social.youtube, Icon: YoutubeIcon, label: "YouTube" },
                ].map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="glass hover:text-brand hover:border-brand/40 flex size-9 items-center justify-center rounded-xl transition-colors"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>

            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="font-heading mb-4 text-sm font-bold tracking-wide uppercase">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-muted-foreground hover:text-brand text-sm transition-colors"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <Separator className="my-9" />

          <div>
            <h3 className="font-heading mb-3 text-sm font-bold tracking-wide uppercase">
              Property in top cities
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {CITIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/buy?city=${encodeURIComponent(c.name)}`}
                  className="text-muted-foreground hover:text-brand text-sm transition-colors"
                >
                  Property in {c.name}
                </Link>
              ))}
            </div>
          </div>

          <Separator className="my-9" />

          <div className="flex flex-col items-center justify-between gap-3 text-xs sm:flex-row">
            <p className="text-muted-foreground">
              © {new Date().getFullYear()} {SITE.name}. All rights reserved.
            </p>
            <p className="text-muted-foreground text-center sm:text-right">
              An independent marketplace. Listings are user submitted and
              verified on a best-effort basis.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
