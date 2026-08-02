"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TOPICS = [
  "Listing support",
  "Report a wrong listing",
  "Verification query",
  "Agent or builder partnership",
  "Billing and membership",
  "Press and media",
  "Something else",
];

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [topic, setTopic] = useState(TOPICS[0]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSending(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "enquiry",
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          message: `[${topic}] ${data.get("message")}`,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setSent(true);
    } catch {
      toast.error("Could not send the message", {
        description: "Please email us directly at hello@cloudaiseproperty.com.",
      });
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <span className="bg-success/12 text-success mb-4 flex size-14 items-center justify-center rounded-2xl">
          <CheckCircle2 className="size-7" />
        </span>
        <h3 className="font-heading text-lg font-bold">Message received</h3>
        <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">
          We have routed it to the {topic.toLowerCase()} team. Expect a reply
          within one working day, usually sooner.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => setSent(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name" className="mb-1.5 text-xs font-semibold">
            Your name <span className="text-destructive">*</span>
          </Label>
          <Input id="name" name="name" required placeholder="Ankit Verma" />
        </div>
        <div>
          <Label htmlFor="phone" className="mb-1.5 text-xs font-semibold">
            Phone <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="+91 98100 00000"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="email" className="mb-1.5 text-xs font-semibold">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <Label className="mb-1.5 text-xs font-semibold">What is this about?</Label>
        <Select value={topic} onValueChange={(v) => setTopic(v ?? topic)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TOPICS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="message" className="mb-1.5 text-xs font-semibold">
          Message <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Give us enough detail to help on the first reply — listing URL, city, or what went wrong."
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={sending}
        className="bg-brand-gradient font-semibold text-white"
      >
        {sending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        Send message
      </Button>

      <p className="text-muted-foreground text-xs">
        We use your details only to answer this enquiry. No marketing lists, no
        sharing with third parties.
      </p>
    </form>
  );
}
