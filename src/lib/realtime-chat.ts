"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabase, TABLES } from "@/lib/supabase";

/**
 * Browser-side reads and live subscription for the Supabase-backed chat.
 * Writes (creating a conversation, sending a message) go through the
 * /api/messages/* routes instead — see the RLS note in supabase/schema.sql
 * for why. This file only ever reads with the anon key.
 */

export interface RemoteConversation {
  id: string;
  property_id: string;
  property_title: string;
  property_slug: string;
  property_image: string | null;
  buyer_key: string;
  buyer_name: string | null;
  seller_key: string | null;
  seller_name: string;
  seller_avatar: string | null;
  seller_role: "owner" | "agent" | "builder";
  created_at: string;
  updated_at: string;
}

export interface RemoteMessage {
  id: string;
  conversation_id: string;
  sender_key: string;
  body: string;
  offer_amount: number | null;
  created_at: string;
}

export async function fetchMessages(
  conversationId: string,
): Promise<RemoteMessage[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.chatMessages)
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load messages", error.message);
    return [];
  }
  return (data ?? []) as RemoteMessage[];
}

/** Lists every conversation the given identity is a buyer or seller in, newest first. */
export async function fetchConversationsFor(
  key: string,
): Promise<RemoteConversation[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.conversations)
    .select("*")
    .or(`buyer_key.eq.${key},seller_key.eq.${key}`)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to load conversations", error.message);
    return [];
  }
  return (data ?? []) as RemoteConversation[];
}

/** Subscribes to new messages in a conversation. Returns an unsubscribe function. */
export function subscribeToMessages(
  conversationId: string,
  onInsert: (message: RemoteMessage) => void,
): () => void {
  const supabase = getSupabase();
  if (!supabase) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(`conversation:${conversationId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: TABLES.chatMessages,
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => onInsert(payload.new as RemoteMessage),
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function getOrCreateConversation(input: {
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyImage?: string;
  buyerKey: string;
  buyerName?: string;
  sellerKey?: string;
  sellerName: string;
  sellerAvatar?: string;
  sellerRole: "owner" | "agent" | "builder";
}): Promise<RemoteConversation | null> {
  const res = await fetch("/api/messages/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { conversation: RemoteConversation };
  return json.conversation;
}

export async function sendRemoteMessage(input: {
  conversationId: string;
  senderKey: string;
  body: string;
  offerAmount?: number;
}): Promise<RemoteMessage | null> {
  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { message: RemoteMessage };
  return json.message;
}
