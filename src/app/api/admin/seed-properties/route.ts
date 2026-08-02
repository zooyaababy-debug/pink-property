import { NextResponse } from "next/server";
import { PROPERTIES } from "@/lib/data/properties";
import { seedProperties } from "@/lib/data/properties-db";

export const runtime = "nodejs";

/**
 * One-time (safely re-runnable) seed: pushes the 96 demo properties into
 * Supabase so the site has something to show the moment reads switch over.
 * Matched by slug, so running this again just refreshes the same rows.
 *
 * Visit /api/admin/seed-properties in the browser once after connecting
 * Supabase and running supabase/schema.sql. Requires SUPABASE_SERVICE_ROLE_KEY
 * — nobody without that key can trigger it.
 */
export async function GET() {
  const result = await seedProperties(PROPERTIES);

  if (result.error) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message: `Seeded ${result.inserted} properties into Supabase.`,
  });
}

export const POST = GET;
