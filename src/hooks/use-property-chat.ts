"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/components/providers/auth-provider";
import * as local from "@/lib/conversations";
import * as remote from "@/lib/realtime-chat";
import type { RemoteMessage } from "@/lib/realtime-chat";

export interface ChatMessageView {
  id: string;
  mine: boolean;
  text: string;
  offerAmount?: number;
  at: string;
}

export interface PropertyChatInput {
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyImage?: string;
  sellerName: string;
  sellerAvatar?: string;
  sellerRole: "owner" | "agent" | "builder";
  /** The seller's Firebase uid — only known for listings a real signed-in user posted. */
  sellerKey?: string;
}

/**
 * Drives a single property's chat thread. Uses real Supabase Realtime the
 * moment the project is connected (genuine live sync across devices/tabs);
 * otherwise falls back to a local, single-browser simulation with a canned
 * reply so the feature is fully testable with zero setup.
 *
 * Note: real-time delivery only reaches an actual second person once that
 * listing's seller is also a real signed-in account (`sellerKey` set) — the
 * plumbing here is what makes that possible the moment it is, but posting a
 * listing under a real account is a separate step from this hook.
 */
export function usePropertyChat(input: PropertyChatInput) {
  const { user } = useAuth();
  const buyerKey = user?.uid ?? "guest";
  const live = isSupabaseConfigured;

  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<ChatMessageView[]>([]);
  const [waitingReply, setWaitingReply] = useState(false);
  const remoteConversationId = useRef<string | null>(null);
  const localConversation = useRef<local.Conversation | null>(null);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const fallBackToLocal = () => {
      const convo = local.startOrGetConversation({
        propertyId: input.propertyId,
        propertyTitle: input.propertyTitle,
        propertySlug: input.propertySlug,
        propertyImage: input.propertyImage,
        sellerName: input.sellerName,
        sellerAvatar: input.sellerAvatar,
        sellerRole: input.sellerRole,
      });
      localConversation.current = convo;
      setMessages(convo.messages.map(fromLocal));
      setReady(true);
    };

    async function init() {
      if (!live) {
        fallBackToLocal();
        return;
      }

      const convo = await remote.getOrCreateConversation({
        propertyId: input.propertyId,
        propertyTitle: input.propertyTitle,
        propertySlug: input.propertySlug,
        propertyImage: input.propertyImage,
        buyerKey,
        buyerName: user?.name,
        sellerKey: input.sellerKey,
        sellerName: input.sellerName,
        sellerAvatar: input.sellerAvatar,
        sellerRole: input.sellerRole,
      });
      if (cancelled) return;

      if (!convo) {
        fallBackToLocal();
        return;
      }

      remoteConversationId.current = convo.id;
      const history = await remote.fetchMessages(convo.id);
      if (cancelled) return;

      setMessages(history.map((m) => fromRemote(m, buyerKey)));
      setReady(true);

      unsubscribe = remote.subscribeToMessages(convo.id, (m) => {
        setMessages((prev) =>
          prev.some((x) => x.id === m.id) ? prev : [...prev, fromRemote(m, buyerKey)],
        );
      });
    }

    void init();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
    // Re-run only when the property or the signed-in identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input.propertyId, buyerKey, live]);

  const send = useCallback(
    (text: string, offerAmount?: number) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (live && remoteConversationId.current) {
        const conversationId = remoteConversationId.current;
        void remote
          .sendRemoteMessage({ conversationId, senderKey: buyerKey, body: trimmed, offerAmount })
          .then((m) => {
            if (!m) return;
            setMessages((prev) =>
              prev.some((x) => x.id === m.id) ? prev : [...prev, fromRemote(m, buyerKey)],
            );
          });
        return;
      }

      if (localConversation.current) {
        const conversationId = localConversation.current.id;
        const updated = local.sendMessage(conversationId, trimmed, offerAmount);
        localConversation.current = updated;
        setMessages(updated.messages.map(fromLocal));
        setWaitingReply(true);

        window.setTimeout(
          () => {
            const withReply = local.appendAutoReply(conversationId, Boolean(offerAmount));
            if (withReply) {
              localConversation.current = withReply;
              setMessages(withReply.messages.map(fromLocal));
            }
            setWaitingReply(false);
          },
          1100 + Math.random() * 900,
        );
      }
    },
    [live, buyerKey],
  );

  return { ready, live, messages, waitingReply, send };
}

function fromRemote(m: RemoteMessage, myKey: string): ChatMessageView {
  return {
    id: m.id,
    mine: m.sender_key === myKey,
    text: m.body,
    offerAmount: m.offer_amount ?? undefined,
    at: m.created_at,
  };
}

function fromLocal(m: local.ChatMessage): ChatMessageView {
  return {
    id: m.id,
    mine: m.sender === "me",
    text: m.text,
    offerAmount: m.offerAmount,
    at: m.at,
  };
}
