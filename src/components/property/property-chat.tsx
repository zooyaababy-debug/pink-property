"use client";

import { useEffect, useRef, useState } from "react";
import { Handshake, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import type { Property } from "@/lib/types";
import { usePropertyChat } from "@/hooks/use-property-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Buyer-facing chat for a single property — free-text messages plus a quick
 * "Offer" action that formats and highlights a price, so negotiating stays
 * inside the same thread instead of a separate flow. Syncs in real time via
 * Supabase the moment a project is connected; runs as a local single-browser
 * simulation otherwise.
 */
export function PropertyChat({
  property,
  sellerName,
  sellerAvatar,
  sellerRole,
}: {
  property: Property;
  sellerName: string;
  sellerAvatar?: string;
  sellerRole: "owner" | "agent" | "builder";
}) {
  const { ready, live, messages, waitingReply, send } = usePropertyChat({
    propertyId: property.id,
    propertyTitle: property.title,
    propertySlug: property.slug,
    propertyImage: property.images?.[0],
    sellerName,
    sellerAvatar,
    sellerRole,
  });

  const [text, setText] = useState("");
  const [showOffer, setShowOffer] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, waitingReply]);

  const submit = (messageText: string, amount?: number) => {
    send(messageText, amount);
    setText("");
    setOfferAmount("");
    setShowOffer(false);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-muted-foreground text-[0.68rem]">
          {live
            ? "Synced live — replies arrive instantly on either side."
            : "Demo mode — replies are simulated in this browser."}
        </span>
        {live && (
          <span className="text-success flex items-center gap-1 text-[0.68rem] font-semibold">
            <span className="bg-success relative flex size-1.5 rounded-full">
              <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-70" />
            </span>
            Live
          </span>
        )}
      </div>

      <div className="bg-secondary/40 mb-3 flex h-56 flex-col gap-2.5 overflow-y-auto rounded-xl p-3">
        {!ready ? (
          <p className="text-muted-foreground m-auto text-xs">Connecting…</p>
        ) : messages.length === 0 ? (
          <p className="text-muted-foreground m-auto max-w-[14rem] text-center text-xs leading-relaxed">
            Say hello, ask a question, or send an offer —{" "}
            {sellerName.split(" ")[0]} usually replies fast.
          </p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={cn("flex", m.mine ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                  m.mine
                    ? "bg-brand rounded-br-sm text-white"
                    : "bg-card rounded-bl-sm border",
                )}
              >
                {typeof m.offerAmount === "number" && (
                  <p
                    className={cn(
                      "mb-1 flex items-center gap-1 text-[0.7rem] font-bold",
                      m.mine ? "text-white/90" : "text-brand",
                    )}
                  >
                    <Handshake className="size-3" /> Offer ·{" "}
                    {formatPrice(m.offerAmount)}
                  </p>
                )}
                {m.text}
              </div>
            </div>
          ))
        )}

        {waitingReply && (
          <div className="flex justify-start">
            <div className="bg-card flex items-center gap-1 rounded-2xl rounded-bl-sm border px-3 py-2.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="bg-muted-foreground/50 size-1.5 animate-bounce rounded-full"
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {showOffer && (
        <div className="mb-2 flex gap-2">
          <Input
            type="number"
            inputMode="numeric"
            value={offerAmount}
            onChange={(e) => setOfferAmount(e.target.value)}
            placeholder={`Offer amount (listed ${formatPrice(property.price)})`}
            className="h-9 text-xs"
            autoFocus
          />
          <Button
            type="button"
            size="sm"
            disabled={!Number(offerAmount)}
            onClick={() =>
              submit(
                `I'd like to offer ${formatPrice(Number(offerAmount))} for this property.`,
                Number(offerAmount),
              )
            }
            className="bg-brand-gradient shrink-0 text-white"
          >
            Send
          </Button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
        className="flex gap-2"
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          aria-label="Message"
          className="h-9 flex-1 text-xs"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowOffer((v) => !v)}
          aria-pressed={showOffer}
          className={cn("shrink-0", showOffer && "border-brand text-brand")}
        >
          <Handshake className="size-3.5" />
          <span className="hidden sm:inline">Offer</span>
        </Button>
        <Button
          type="submit"
          size="icon-sm"
          disabled={!text.trim()}
          aria-label="Send message"
          className="bg-brand-gradient shrink-0 text-white"
        >
          <Send className="size-3.5" />
        </Button>
      </form>
    </div>
  );
}
