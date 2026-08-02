"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Loader2,
  MessageCircle,
  MessagesSquare,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { Agent, Property } from "@/lib/types";
import { SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { WhatsappIcon } from "@/components/shared/social-icons";
import { SmartImage } from "@/components/shared/smart-image";
import { PropertyChat } from "@/components/property/property-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SLOTS = ["10:00 AM", "12:00 PM", "3:00 PM", "5:00 PM", "7:00 PM"];

export function ContactPanel({
  property,
  agent,
}: {
  property: Property;
  agent?: Agent;
}) {
  const [sending, setSending] = useState(false);
  const [phoneShown, setPhoneShown] = useState(false);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState(SLOTS[2]);

  const whatsappText = encodeURIComponent(
    `Hi, I'm interested in "${property.title}" (${formatPrice(property.price)}) listed on ${SITE.name}. Is it still available?`,
  );

  const submit = async (e: React.FormEvent<HTMLFormElement>, kind: "enquiry" | "visit") => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSending(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          kind,
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          message: form.get("message"),
          visitDate: kind === "visit" ? date : undefined,
          visitSlot: kind === "visit" ? slot : undefined,
        }),
      });
      if (!res.ok) throw new Error("Request failed");

      toast.success(
        kind === "visit" ? "Visit request sent" : "Enquiry sent",
        {
          description:
            kind === "visit"
              ? `${property.ownerName} will confirm your slot shortly.`
              : `${property.ownerName} usually replies within a couple of hours.`,
        },
      );
      e.currentTarget.reset();
    } catch {
      toast.error("Could not send right now", {
        description: "Please try again, or reach the owner on WhatsApp.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="shadow-soft-md overflow-hidden py-0">
      {/* Owner / agent header ---------------------------------------- */}
      <div className="bg-brand-gradient p-5 text-white">
        <p className="text-xs font-semibold tracking-wide text-white/75 uppercase">
          Listed by {property.postedBy}
        </p>

        <div className="mt-3 flex items-center gap-3">
          {agent ? (
            <SmartImage
              src={agent.avatar}
              alt={agent.name}
              width={112}
              height={112}
              sizes="56px"
              wrapperClassName="size-14 rounded-full ring-2 ring-white/40"
              className="size-full"
            />
          ) : (
            <span className="glass flex size-14 items-center justify-center rounded-full text-lg font-bold">
              {property.ownerName.slice(0, 2).toUpperCase()}
            </span>
          )}

          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-bold">
              {property.ownerName}
              {property.verified && <BadgeCheck className="size-4 shrink-0" />}
            </p>
            <p className="truncate text-xs text-white/80">
              {agent ? agent.agency : `${property.locality}, ${property.city}`}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            onClick={() => setPhoneShown(true)}
            className="glass border-0 font-semibold text-white hover:bg-white/25"
          >
            <Phone className="size-4" />
            {phoneShown ? property.ownerPhone : "Show number"}
          </Button>
          <Button
            asChild
            className="bg-success border-0 font-semibold text-white hover:bg-[color-mix(in_oklch,var(--success),black_10%)]"
          >
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <WhatsappIcon className="size-4" />
              WhatsApp
            </a>
          </Button>
        </div>
      </div>

      <CardContent className="p-5">
        <Tabs defaultValue="message">
          <TabsList className="mb-4 w-full">
            <TabsTrigger value="message" className="flex-1 gap-1.5">
              <MessagesSquare className="size-4" /> Message
            </TabsTrigger>
            <TabsTrigger value="enquiry" className="flex-1 gap-1.5">
              <MessageCircle className="size-4" /> Enquire
            </TabsTrigger>
            <TabsTrigger value="visit" className="flex-1 gap-1.5">
              <CalendarDays className="size-4" /> Visit
            </TabsTrigger>
          </TabsList>

          {/* Message & negotiate -------------------------------------- */}
          <TabsContent value="message">
            <PropertyChat
              property={property}
              sellerName={property.ownerName}
              sellerAvatar={agent?.avatar}
              sellerRole={property.postedBy}
            />
          </TabsContent>

          {/* Enquiry ------------------------------------------------- */}
          <TabsContent value="enquiry">
            <form onSubmit={(e) => submit(e, "enquiry")} className="space-y-3">
              <Field id="name" label="Your name" required placeholder="Ankit Verma" />
              <Field
                id="phone"
                label="Phone"
                type="tel"
                required
                placeholder="+91 98100 00000"
              />
              <Field
                id="email"
                label="Email"
                type="email"
                placeholder="you@example.com"
              />
              <div>
                <Label htmlFor="message" className="mb-1.5 text-xs font-semibold">
                  Message
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  rows={3}
                  defaultValue={`I'd like to know more about ${property.title}.`}
                />
              </div>

              <Button
                type="submit"
                disabled={sending}
                className="bg-brand-gradient w-full font-semibold text-white"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
                Send enquiry
              </Button>
            </form>
          </TabsContent>

          {/* Visit --------------------------------------------------- */}
          <TabsContent value="visit">
            <form onSubmit={(e) => submit(e, "visit")} className="space-y-3">
              <Field id="name" label="Your name" required placeholder="Ankit Verma" />
              <Field
                id="phone"
                label="Phone"
                type="tel"
                required
                placeholder="+91 98100 00000"
              />

              <div>
                <Label htmlFor="visitDate" className="mb-1.5 text-xs font-semibold">
                  Preferred date
                </Label>
                <Input
                  id="visitDate"
                  type="date"
                  required
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div>
                <Label className="mb-2 block text-xs font-semibold">Time slot</Label>
                <div className="flex flex-wrap gap-1.5">
                  {SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={slot === s}
                      onClick={() => setSlot(s)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
                        slot === s
                          ? "border-brand bg-brand text-white"
                          : "hover:border-brand/50",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                disabled={sending}
                className="bg-brand-gradient w-full font-semibold text-white"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CalendarDays className="size-4" />
                )}
                Request site visit
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="text-muted-foreground mt-4 flex items-start gap-2 text-xs">
          <ShieldCheck className="text-success mt-0.5 size-3.5 shrink-0" />
          Your number is shared only with this listing&apos;s owner. Read our{" "}
          <Link href="/privacy" className="text-brand underline">
            privacy policy
          </Link>
          .
        </p>
      </CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  type = "text",
  required,
  placeholder,
}: {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 text-xs font-semibold">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input
        id={id}
        name={id}
        type={type}
        required={required}
        placeholder={placeholder}
      />
    </div>
  );
}
