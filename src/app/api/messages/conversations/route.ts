import { NextResponse } from "next/server";
import { getSupabaseAdmin, TABLES } from "@/lib/supabase";

export const runtime = "nodejs";

interface CreateConversationBody {
  propertyId?: string;
  propertyTitle?: string;
  propertySlug?: string;
  propertyImage?: string;
  buyerKey?: string;
  buyerName?: string;
  sellerKey?: string;
  sellerName?: string;
  sellerAvatar?: string;
  sellerRole?: "owner" | "agent" | "builder";
}

/**
 * Gets or creates the single conversation for a (property, buyer) pair.
 * Runs server-side with the service-role key — writes never happen directly
 * from the browser (see the RLS note in supabase/schema.sql).
 */
export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Realtime chat is not configured on this server" },
      { status: 501 },
    );
  }

  let body: CreateConversationBody;
  try {
    body = (await request.json()) as CreateConversationBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.propertyId || !body.buyerKey || !body.sellerName) {
    return NextResponse.json(
      { error: "propertyId, buyerKey and sellerName are required" },
      { status: 422 },
    );
  }

  const { data: existing, error: findError } = await supabase
    .from(TABLES.conversations)
    .select("*")
    .eq("property_id", body.propertyId)
    .eq("buyer_key", body.buyerKey)
    .maybeSingle();

  if (findError) {
    console.error("Failed to look up conversation", findError.message);
    return NextResponse.json({ error: "Could not start chat" }, { status: 500 });
  }
  if (existing) return NextResponse.json({ conversation: existing });

  const { data: created, error: insertError } = await supabase
    .from(TABLES.conversations)
    .insert({
      property_id: body.propertyId,
      property_title: body.propertyTitle ?? "",
      property_slug: body.propertySlug ?? "",
      property_image: body.propertyImage,
      buyer_key: body.buyerKey,
      buyer_name: body.buyerName,
      seller_key: body.sellerKey,
      seller_name: body.sellerName,
      seller_avatar: body.sellerAvatar,
      seller_role: body.sellerRole ?? "owner",
    })
    .select("*")
    .single();

  if (insertError) {
    console.error("Failed to create conversation", insertError.message);
    return NextResponse.json({ error: "Could not start chat" }, { status: 500 });
  }

  return NextResponse.json({ conversation: created }, { status: 201 });
}
