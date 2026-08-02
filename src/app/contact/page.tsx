import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { SITE } from "@/lib/constants";
import { breadcrumbSchema, buildMetadata, organisationSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { ContactForm } from "@/components/contact/contact-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = buildMetadata({
  title: `Contact ${SITE.name}`,
  description:
    `Reach the ${SITE.name} team for listing support, verification queries, partnerships or press. Phone, email and office address.`,
  path: "/contact",
});

const CHANNELS = [
  {
    Icon: Phone,
    label: "Call us",
    value: SITE.phone,
    href: `tel:${SITE.phone.replace(/\s/g, "")}`,
    hint: "Mon–Sat, 9am to 8pm IST",
  },
  {
    Icon: Mail,
    label: "Email",
    value: SITE.email,
    href: `mailto:${SITE.email}`,
    hint: "We reply within one working day",
  },
  {
    Icon: MessageSquare,
    label: "WhatsApp",
    value: "+91 98100 00000",
    href: `https://wa.me/${SITE.whatsapp}`,
    hint: "Fastest for listing questions",
  },
];

const DEPARTMENTS = [
  { name: "Listing support", email: "listings@cloudaiseproperty.com" },
  { name: "Verification queries", email: "verify@cloudaiseproperty.com" },
  { name: "Agent & builder partnerships", email: "partners@cloudaiseproperty.com" },
  { name: "Press & media", email: "press@cloudaiseproperty.com" },
];

export default function ContactPage() {
  return (
    <>
      <div className="mesh-hero border-b">
        <div className="container-page py-12 lg:py-16">
          <span className="text-brand bg-brand/10 ring-brand/15 mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1">
            Contact
          </span>
          <h1 className="font-heading max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            A person answers, usually the same day
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            Whether it is a listing that looks wrong, a verification query or a
            partnership, the message reaches a human on our team rather than a
            ticket queue.
          </p>
        </div>
      </div>

      <div className="container-page py-10 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-3">
          {CHANNELS.map(({ Icon, label, value, href, hint }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer noopener"
              className="group bg-card shadow-soft hover:shadow-soft-lg hover:border-brand/40 rounded-2xl border p-6 transition-all"
            >
              <span className="bg-brand/10 text-brand group-hover:bg-brand flex size-11 items-center justify-center rounded-2xl transition-colors group-hover:text-white">
                <Icon className="size-5" />
              </span>
              <h2 className="font-heading mt-4 text-base font-bold">{label}</h2>
              <p className="text-brand mt-1 text-sm font-semibold">{value}</p>
              <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
            </a>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <Card className="shadow-soft">
            <CardContent className="py-7">
              <h2 className="font-heading text-xl font-bold">Send a message</h2>
              <p className="text-muted-foreground mt-1.5 text-sm">
                Tell us what you need and we will route it to the right person.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </CardContent>
          </Card>

          <aside className="space-y-5">
            <Card className="shadow-soft">
              <CardContent className="py-6">
                <h3 className="font-heading flex items-center gap-2 text-base font-bold">
                  <MapPin className="text-brand size-4" /> Office
                </h3>
                <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                  {SITE.address}
                </p>
                <p className="text-muted-foreground mt-4 flex items-start gap-2 text-sm">
                  <Clock className="text-brand mt-0.5 size-4 shrink-0" />
                  Monday to Saturday, 9:00 am – 8:00 pm IST
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft">
              <CardContent className="py-6">
                <h3 className="font-heading text-base font-bold">
                  Straight to a department
                </h3>
                <ul className="mt-4 space-y-3">
                  {DEPARTMENTS.map((d) => (
                    <li key={d.email}>
                      <p className="text-sm font-medium">{d.name}</p>
                      <a
                        href={`mailto:${d.email}`}
                        className="text-brand text-xs hover:underline"
                      >
                        {d.email}
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="overflow-hidden rounded-2xl border">
              <iframe
                title={`${SITE.name} office location`}
                src="https://www.openstreetmap.org/export/embed.html?bbox=77.3555%2C28.6075%2C77.3855%2C28.6295&layer=mapnik&marker=28.6185%2C77.3705"
                loading="lazy"
                className="h-56 w-full border-0"
              />
            </div>
          </aside>
        </div>
      </div>

      <JsonLd
        data={[
          organisationSchema(),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Contact", url: "/contact" },
          ]),
        ]}
      />
    </>
  );
}
