import type { Metadata } from "next";
import { BadgeCheck, Clock, Eye, IndianRupee } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { AddPropertyForm } from "@/components/property/add-property-form";

export const metadata: Metadata = buildMetadata({
  title: "Post Your Property Free — Reach Verified Buyers",
  description:
    `List your flat, villa, plot or commercial space on ${SITE.name} in under five minutes. Free for owners, with verification, lead tracking and WhatsApp alerts.`,
  path: "/add-property",
  keywords: ["post property free", "sell my flat", "list property", "rent out"],
});

const BENEFITS = [
  { Icon: IndianRupee, label: "Zero brokerage", hint: "Owners list free" },
  { Icon: Eye, label: "Verified buyers", hint: "Filtered enquiries only" },
  { Icon: Clock, label: "Live in 24 hours", hint: "After document check" },
  { Icon: BadgeCheck, label: "Green badge", hint: "Once ownership is confirmed" },
];

export default function AddPropertyPage() {
  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-10 lg:py-14">
          <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            Free listing
          </span>
          <h1 className="font-heading max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Post your property and start getting enquiries this week
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Six short steps. Everything you enter is checked against your
            ownership documents before the listing goes live, which is why
            buyers trust what they see here.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BENEFITS.map(({ Icon, label, hint }) => (
              <div
                key={label}
                className="glass shadow-soft flex items-start gap-3 rounded-2xl px-4 py-3.5"
              >
                <span className="bg-brand/12 text-brand flex size-9 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="size-4" />
                </span>
                <div>
                  <dt className="text-sm font-bold">{label}</dt>
                  <dd className="text-muted-foreground text-xs">{hint}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <AddPropertyForm />
      </div>
    </>
  );
}
