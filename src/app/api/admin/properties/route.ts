import { NextResponse } from "next/server";
import { fetchPropertiesByStatusAdmin } from "@/lib/data/properties-db";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { ListingStatus } from "@/lib/types";

export const runtime = "nodejs";

const VALID_STATUSES: ListingStatus[] = ["pending", "approved", "rejected", "sold"];

/** Admin moderation queue — every listing in a given status, across all owners. */
export async function GET(request: Request) {
  if (!isSupabaseConfigured) {
    return NextResponse.json({ properties: [] });
  }

  const statusParam = new URL(request.url).searchParams.get("status") ?? "pending";
  if (!VALID_STATUSES.includes(statusParam as ListingStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const properties = await fetchPropertiesByStatusAdmin(statusParam as ListingStatus);
  return NextResponse.json({ properties });
}
