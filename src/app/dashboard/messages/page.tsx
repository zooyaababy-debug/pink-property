"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Handshake, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MESSAGES } from "@/lib/data/dashboard";
import { formatPrice, timeAgo } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/components/providers/auth-provider";
import * as local from "@/lib/conversations";
import * as remote from "@/lib/realtime-chat";
import type { RemoteConversation } from "@/lib/realtime-chat";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ChatMessageView {
  id: string;
  mine: boolean;
  text: string;
  offerAmount?: number;
  at: string;
}

type Thread =
  | { kind: "remote"; id: string; convo: RemoteConversation }
  | { kind: "local"; id: string; convo: local.Conversation }
  | { kind: "demo"; id: string; message: (typeof MESSAGES)[number] };

const isLive = isSupabaseConfigured;

export default function MessagesPage() {
  const { user } = useAuth();
  const buyerKey = user?.uid ?? "guest";

  const [listLoaded, setListLoaded] = useState(false);
  const [remoteList, setRemoteList] = useState<RemoteConversation[]>([]);
  const [localList, setLocalList] = useState<local.Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [activeMessages, setActiveMessages] = useState<ChatMessageView[]>([]);
  const [demoSent, setDemoSent] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState("");
  const [showOffer, setShowOffer] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");

  // Load the conversation list once — real Supabase rows when connected,
  // otherwise this device's local simulation. ----------------------------
  useEffect(() => {
    let cancelled = false;
    async function loadList() {
      if (isLive) {
        const list = await remote.fetchConversationsFor(buyerKey);
        if (cancelled) return;
        setRemoteList(list);
        setActiveId((prev) => prev ?? list[0]?.id ?? MESSAGES[0]?.id ?? null);
      } else {
        const list = local.readConversations();
        if (cancelled) return;
        setLocalList(list);
        setActiveId((prev) => prev ?? list[0]?.id ?? MESSAGES[0]?.id ?? null);
      }
      setListLoaded(true);
    }
    void loadList();
    return () => {
      cancelled = true;
    };
  }, [buyerKey]);

  const threads = useMemo<Thread[]>(() => {
    const owned: Thread[] = isLive
      ? remoteList.map((c) => ({ kind: "remote" as const, id: c.id, convo: c }))
      : localList.map((c) => ({ kind: "local" as const, id: c.id, convo: c }));
    const demo: Thread[] = MESSAGES.map((m) => ({ kind: "demo" as const, id: m.id, message: m }));
    return [...owned, ...demo];
  }, [remoteList, localList]);

  const active = threads.find((t) => t.id === activeId) ?? threads[0] ?? null;

  // Load + live-subscribe to whichever thread is open. --------------------
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    if (active.kind === "remote") {
      void remote.fetchMessages(active.convo.id).then((history) => {
        if (cancelled) return;
        setActiveMessages(history.map((m) => toView(m, buyerKey)));
      });
      unsubscribe = remote.subscribeToMessages(active.convo.id, (m) => {
        setActiveMessages((prev) =>
          prev.some((x) => x.id === m.id) ? prev : [...prev, toView(m, buyerKey)],
        );
      });
    } else if (active.kind === "local") {
      setActiveMessages(
        active.convo.messages.map((m) => ({
          id: m.id,
          mine: m.sender === "me",
          text: m.text,
          offerAmount: m.offerAmount,
          at: m.at,
        })),
      );
    } else {
      setActiveMessages([]);
    }

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
    // `active` is recomputed by .find() every render, so depending on it
    // directly would resubscribe constantly — the id/kind pair is what
    // actually identifies the thread.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.kind, active?.id, buyerKey]);

  const submit = (text: string, amount?: number) => {
    if (!active || !text.trim()) return;

    if (active.kind === "remote") {
      void remote
        .sendRemoteMessage({
          conversationId: active.convo.id,
          senderKey: buyerKey,
          body: text,
          offerAmount: amount,
        })
        .then((m) => {
          if (m) {
            setActiveMessages((prev) =>
              prev.some((x) => x.id === m.id) ? prev : [...prev, toView(m, buyerKey)],
            );
          }
        });
    } else if (active.kind === "local") {
      const updated = local.sendMessage(active.convo.id, text, amount);
      setLocalList((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setActiveMessages(
        updated.messages.map((m) => ({
          id: m.id,
          mine: m.sender === "me",
          text: m.text,
          offerAmount: m.offerAmount,
          at: m.at,
        })),
      );
      window.setTimeout(
        () => {
          const withReply = local.appendAutoReply(updated.id, Boolean(amount));
          if (withReply) {
            setLocalList((prev) => prev.map((c) => (c.id === withReply.id ? withReply : c)));
            setActiveMessages(
              withReply.messages.map((m) => ({
                id: m.id,
                mine: m.sender === "me",
                text: m.text,
                offerAmount: m.offerAmount,
                at: m.at,
              })),
            );
          }
        },
        1100 + Math.random() * 900,
      );
    } else {
      setDemoSent((s) => ({ ...s, [active.id]: [...(s[active.id] ?? []), text] }));
      toast.success("Message sent");
    }

    setDraft("");
    setOfferAmount("");
    setShowOffer(false);
  };

  if (!listLoaded || !active) {
    return (
      <>
        <DashboardHeader
          title="Messages"
          description="Conversations with agents, owners and the Cloudaise team."
        />
        <Skeleton className="h-[30rem] rounded-2xl" />
      </>
    );
  }

  const activeName =
    active.kind === "demo"
      ? active.message.name
      : active.kind === "remote"
        ? active.convo.seller_name
        : active.convo.sellerName;
  const activeAvatar =
    active.kind === "demo"
      ? active.message.avatar
      : active.kind === "remote"
        ? (active.convo.seller_avatar ?? undefined)
        : active.convo.sellerAvatar;
  const activeSlug =
    active.kind === "remote"
      ? active.convo.property_slug
      : active.kind === "local"
        ? active.convo.propertySlug
        : undefined;
  const activeTitle =
    active.kind === "remote"
      ? active.convo.property_title
      : active.kind === "local"
        ? active.convo.propertyTitle
        : undefined;

  return (
    <>
      <DashboardHeader
        title="Messages"
        description={
          isLive
            ? "Real-time — connected to Supabase, replies from a real seller arrive instantly."
            : "Conversations with agents, owners and the Cloudaise team — including any property you have messaged or made an offer on."
        }
        action={
          isLive ? (
            <Badge className="bg-success/12 text-success border-0 font-semibold">
              <span className="bg-success mr-1 inline-flex size-1.5 rounded-full" />
              Live
            </Badge>
          ) : undefined
        }
      />

      <Card className="shadow-soft grid overflow-hidden p-0 md:grid-cols-[17rem_1fr]">
        {/* Conversation list ------------------------------------------ */}
        <div className="max-h-[30rem] overflow-y-auto border-b md:border-r md:border-b-0">
          {threads.map((t) => {
            const name = t.kind === "demo" ? t.message.name : t.kind === "remote" ? t.convo.seller_name : t.convo.sellerName;
            const avatar = t.kind === "demo" ? t.message.avatar : t.kind === "remote" ? t.convo.seller_avatar : t.convo.sellerAvatar;
            const propertyTitle = t.kind === "remote" ? t.convo.property_title : t.kind === "local" ? t.convo.propertyTitle : undefined;
            const at = t.kind === "demo" ? t.message.at : t.kind === "remote" ? t.convo.updated_at : t.convo.updatedAt;
            const preview =
              t.kind === "demo"
                ? t.message.preview
                : t.kind === "local"
                  ? (t.convo.messages.at(-1)?.text ?? `Chat about ${t.convo.propertyTitle}`)
                  : `Chat about ${t.convo.property_title}`;
            const unread = t.kind === "demo" && t.message.unread;

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b p-4 text-left transition-colors last:border-b-0",
                  t.id === active.id ? "bg-brand/8" : "hover:bg-accent/60",
                )}
              >
                {avatar ? (
                  <SmartImage
                    src={avatar}
                    alt=""
                    width={80}
                    height={80}
                    sizes="40px"
                    wrapperClassName="size-10 shrink-0 rounded-full"
                    className="size-full"
                  />
                ) : (
                  <span className="bg-brand/10 text-brand flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                    {name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{name}</p>
                    {unread && <span className="bg-brand size-2 shrink-0 rounded-full" />}
                  </div>
                  {propertyTitle && (
                    <p className="text-muted-foreground truncate text-[0.68rem]">
                      {propertyTitle}
                    </p>
                  )}
                  <p className="text-muted-foreground line-clamp-1 text-xs">{preview}</p>
                  <p className="text-muted-foreground mt-0.5 text-[0.68rem]">{timeAgo(at)}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Thread ------------------------------------------------------ */}
        <div className="flex max-h-[30rem] flex-col">
          <header className="flex items-center gap-3 border-b p-4">
            {activeAvatar ? (
              <SmartImage
                src={activeAvatar}
                alt=""
                width={80}
                height={80}
                sizes="36px"
                wrapperClassName="size-9 rounded-full"
                className="size-full"
              />
            ) : (
              <span className="bg-brand/10 text-brand flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                {activeName.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{activeName}</p>
              {activeSlug ? (
                <Link
                  href={`/property/${activeSlug}`}
                  className="text-brand truncate text-xs hover:underline"
                >
                  {activeTitle}
                </Link>
              ) : (
                <p className="text-muted-foreground text-xs">
                  Usually replies within an hour
                </p>
              )}
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {active.kind === "demo" ? (
              <>
                {active.message.thread.map((msg, i) => (
                  <Bubble key={i} mine={msg.from === "me"} text={msg.text} />
                ))}
                {(demoSent[active.id] ?? []).map((text, i) => (
                  <Bubble key={`sent-${i}`} mine text={text} />
                ))}
              </>
            ) : activeMessages.length === 0 ? (
              <p className="text-muted-foreground py-10 text-center text-xs">
                Say hello or send an offer on {activeTitle}.
              </p>
            ) : (
              activeMessages.map((m) => (
                <Bubble key={m.id} mine={m.mine} text={m.text} offerAmount={m.offerAmount} />
              ))
            )}
          </div>

          {active.kind !== "demo" && showOffer && (
            <div className="flex gap-2 border-t p-3 pb-0">
              <Input
                type="number"
                inputMode="numeric"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                placeholder="Offer amount"
                className="h-9 flex-1 text-xs"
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
              submit(draft);
            }}
            className="flex gap-2 border-t p-3"
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message…"
              aria-label="Message"
              className="flex-1"
            />
            {active.kind !== "demo" && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Make an offer"
                aria-pressed={showOffer}
                onClick={() => setShowOffer((v) => !v)}
                className={cn("shrink-0", showOffer && "border-brand text-brand")}
              >
                <Handshake className="size-4" />
              </Button>
            )}
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim()}
              className="bg-brand-gradient shrink-0 text-white"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </Card>
    </>
  );
}

function toView(m: remote.RemoteMessage, myKey: string): ChatMessageView {
  return {
    id: m.id,
    mine: m.sender_key === myKey,
    text: m.body,
    offerAmount: m.offer_amount ?? undefined,
    at: m.created_at,
  };
}

function Bubble({
  mine,
  text,
  offerAmount,
}: {
  mine: boolean;
  text: string;
  offerAmount?: number;
}) {
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
          mine ? "bg-brand rounded-br-sm text-white" : "bg-secondary rounded-bl-sm",
        )}
      >
        {typeof offerAmount === "number" && (
          <Badge
            className={cn(
              "mb-1.5 gap-1 border-0 text-[0.65rem] font-bold",
              mine ? "bg-white/20 text-white" : "bg-brand/12 text-brand",
            )}
          >
            <Handshake className="size-3" /> Offer · {formatPrice(offerAmount)}
          </Badge>
        )}
        <p>{text}</p>
      </div>
    </div>
  );
}
