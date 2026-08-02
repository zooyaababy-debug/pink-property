/**
 * Buyer ↔ seller messaging, scoped one thread per property, so a buyer can
 * chat with the owner/agent/builder and negotiate price directly instead of
 * only submitting a one-way enquiry form.
 *
 * Demo-mode state lives in localStorage and a lightweight canned auto-reply
 * stands in for the other side, so the thread feels alive without a real
 * backend. Swap for the `messages` table in `supabase/schema.sql` (already
 * shaped for this — thread_id, sender_id, recipient_id, body) plus Supabase
 * Realtime once auth is wired up; `Conversation`/`ChatMessage` map directly.
 */

export interface ChatMessage {
  id: string;
  sender: "me" | "them";
  text: string;
  /** Set when this message is a price offer, so the UI can highlight it. */
  offerAmount?: number;
  at: string;
}

export interface Conversation {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyImage?: string;
  sellerName: string;
  sellerAvatar?: string;
  sellerRole: "owner" | "agent" | "builder";
  messages: ChatMessage[];
  updatedAt: string;
}

const KEY = "cloudaise.my-conversations";

function readAll(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Conversation[]) : [];
    return parsed.sort(
      (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt),
    );
  } catch {
    return [];
  }
}

function persist(all: Conversation[]) {
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

export function readConversations(): Conversation[] {
  return readAll();
}

export function getConversation(id: string): Conversation | undefined {
  return readAll().find((c) => c.id === id);
}

export function startOrGetConversation(input: {
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyImage?: string;
  sellerName: string;
  sellerAvatar?: string;
  sellerRole: "owner" | "agent" | "builder";
}): Conversation {
  const all = readAll();
  const id = `prop-${input.propertyId}`;
  const existing = all.find((c) => c.id === id);
  if (existing) return existing;

  const fresh: Conversation = {
    id,
    ...input,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
  persist([fresh, ...all]);
  return fresh;
}

export function sendMessage(
  conversationId: string,
  text: string,
  offerAmount?: number,
): Conversation {
  const all = readAll();
  const idx = all.findIndex((c) => c.id === conversationId);
  if (idx === -1) throw new Error("Conversation not found");

  const message: ChatMessage = {
    id: crypto.randomUUID(),
    sender: "me",
    text,
    offerAmount,
    at: new Date().toISOString(),
  };
  const updated: Conversation = {
    ...all[idx],
    messages: [...all[idx].messages, message],
    updatedAt: message.at,
  };
  all[idx] = updated;
  persist(all);
  return updated;
}

const REPLIES = [
  "Thanks for reaching out — yes, it's still available.",
  "Sure, happy to answer that. Give me a moment.",
  "I can arrange a visit this weekend if that works for you.",
  "Let me check with the family and get back to you today.",
];

const OFFER_REPLIES = [
  "That's a bit below what I can do, but I'm open to negotiating — can we meet closer to the middle?",
  "I can consider something close to that if you're ready to move quickly with the paperwork.",
  "Let me think about it and get back to you by tomorrow.",
  "That works for me if we can close within the month.",
];

/** Simulates the seller's reply. Swap for a real message insert once user-to-user chat has a backend. */
export function appendAutoReply(
  conversationId: string,
  wasOffer: boolean,
): Conversation | undefined {
  const all = readAll();
  const idx = all.findIndex((c) => c.id === conversationId);
  if (idx === -1) return undefined;

  const pool = wasOffer ? OFFER_REPLIES : REPLIES;
  const message: ChatMessage = {
    id: crypto.randomUUID(),
    sender: "them",
    text: pool[Math.floor(Math.random() * pool.length)],
    at: new Date().toISOString(),
  };
  const updated: Conversation = {
    ...all[idx],
    messages: [...all[idx].messages, message],
    updatedAt: message.at,
  };
  all[idx] = updated;
  persist(all);
  return updated;
}
