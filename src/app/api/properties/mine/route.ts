import { NextResponse } from "next/server";
import { fetchPropertiesByOwnerAdmin } from "@/lib/data/properties-db";
import { isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";

/**
 * The signed-in owner's own listings, any status. Uses the service-role key
 * server-side so pending/rejected listings are visible to their poster even
 * though the public read policy only exposes approved rows.
 */
export async function GET(request: Request) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ properties: [] });
  }

  const ownerKey = new URL(request.url).searchParams.get("ownerKey");
  if (!ownerKey) {
    return NextResponse.json({ error: "ownerKey is required" }, { status: 400 });
  }

  const properties = await fetchPropertiesByOwnerAdmin(ownerKey);
  return NextResponse.json({ properties });
}
