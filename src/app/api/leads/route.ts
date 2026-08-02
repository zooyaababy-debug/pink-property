import { NextResponse } from "next/server";
import { getSupabaseAdmin, TABLES } from "@/lib/supabase";
import { getPropertyById } from "@/lib/data/properties";
import { fetchPropertyByIdAdmin } from "@/lib/data/properties-db";
import { leadNotificationEmail, sendEmail } from "@/lib/email";

export const runtime = "nodejs";

interface LeadBody {
  propertyId?: string;
  kind?: "enquiry" | "visit";
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  visitDate?: string;
  visitSlot?: string;
}

const PHONE = /^[+\d][\d\s-]{7,17}$/;

export async function POST(request: Request) {
  let body: LeadBody;
  try {
    body = (await request.json()) as LeadBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = body.name?.trim();
  const phone = body.phone?.trim();

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Name is required" }, { status: 422 });
  }
  if (!phone || !PHONE.test(phone)) {
    return NextResponse.json(
      { error: "A valid phone number is required" },
      { status: 422 },
    );
  }
  const property = body.propertyId
    ? ((await fetchPropertyByIdAdmin(body.propertyId)) ?? getPropertyById(body.propertyId))
    : null;
  if (body.propertyId && !property) {
    return NextResponse.json({ error: "Unknown property" }, { status: 404 });
  }

  const lead = {
    property_id: body.propertyId ?? null,
    kind: body.kind ?? "enquiry",
    name,
    phone,
    email: body.email?.trim() || null,
    message: body.message?.trim() || null,
    visit_date: body.visitDate || null,
    visit_slot: body.visitSlot || null,
    status: "new" as const,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase.from(TABLES.leads).insert(lead);
    if (error) {
      console.error("Failed to persist lead", error.message);
      return NextResponse.json(
        { error: "Could not save your enquiry" },
        { status: 500 },
      );
    }
  } else {
    // Demo mode: no database configured, so log and accept.
    console.info("[demo] lead received", lead);
  }

  if (property?.ownerEmail) {
    const { subject, html } = leadNotificationEmail({
      ownerName: property.ownerName,
      propertyTitle: property.title,
      leadName: name,
      leadPhone: phone,
      leadEmail: lead.email ?? undefined,
      message: lead.message ?? undefined,
    });
    void sendEmail({ to: property.ownerEmail, subject, html });
  }

  return NextResponse.json({ ok: true, id: crypto.randomUUID() }, { status: 201 });
}
