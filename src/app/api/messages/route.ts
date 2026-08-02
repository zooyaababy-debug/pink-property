import { NextResponse } from "next/server";
import { getSupabaseAdmin, TABLES } from "@/lib/supabase";

export const runtime = "nodejs";

interface SendMessageBody {
  conversationId?: string;
  senderKey?: string;
  body?: string;
  offerAmount?: number;
}

/** Sends a chat message. Supabase Realtime pushes the row to subscribed clients instantly. */
export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Realtime chat is not configured on this server" },
      { status: 501 },
    );
  }

  let payload: SendMessageBody;
  try {
    payload = (await request.json()) as SendMessageBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = payload.body?.trim();
  if (!payload.conversationId || !payload.senderKey || !text) {
    return NextResponse.json(
      { error: "conversationId, senderKey and body are required" },
      { status: 422 },
    );
  }

  const { data: message, error: insertError } = await supabase
    .from(TABLES.chatMessages)
    .insert({
      conversation_id: payload.conversationId,
      sender_key: payload.senderKey,
      body: text,
      offer_amount: payload.offerAmount ?? null,
    })
    .select("*")
    .single();

  if (insertError) {
    console.error("Failed to send message", insertError.message);
    return NextResponse.json({ error: "Could not send message" }, { status: 500 });
  }

  const { error: touchError } = await supabase
    .from(TABLES.conversations)
    .update({ updated_at: new Date().toISOString() })
    .eq("id", payload.conversationId);

  if (touchError) console.error("Failed to bump conversation", touchError.message);

  return NextResponse.json({ message }, { status: 201 });
}
