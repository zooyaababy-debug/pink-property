import { NextResponse } from "next/server";
import { getSupabaseAdmin, TABLES } from "@/lib/supabase";
import { filtersFromSearchParams, searchProperties } from "@/lib/search";
import { getAllProperties } from "@/lib/data/properties-source";
import { slugify } from "@/lib/format";
import { listingSubmittedEmail, sendEmail } from "@/lib/email";

export const runtime = "nodejs";

/** Public search endpoint — reads the real Supabase catalogue once connected, same filter semantics either way. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filters = filtersFromSearchParams(
    Object.fromEntries(searchParams.entries()),
  );
  const all = await getAllProperties();
  const result = searchProperties(filters, all);

  return NextResponse.json(result, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}

interface DraftBody {
  intent?: string;
  propertyType?: string;
  title?: string;
  description?: string;
  city?: string;
  locality?: string;
  address?: string;
  pincode?: string;
  price?: string | number;
  maintenance?: string | number;
  deposit?: string | number;
  negotiable?: boolean;
  areaSqft?: string | number;
  carpetArea?: string | number;
  bedrooms?: string | number;
  bathrooms?: string | number;
  balconies?: string | number;
  floor?: string | number;
  totalFloors?: string | number;
  furnishing?: string;
  possession?: string;
  reraApproved?: boolean;
  reraId?: string;
  amenities?: string[];
  images?: string[];
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  postedBy?: string;
  /** Firebase uid of the poster, so it later shows up under their own dashboard. */
  ownerKey?: string;
}

const num = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Submit a new listing. Lands in `pending` until an admin approves it. */
export async function POST(request: Request) {
  let body: DraftBody;
  try {
    body = (await request.json()) as DraftBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const errors: string[] = [];
  if (!body.title || body.title.trim().length < 8)
    errors.push("A descriptive title of at least 8 characters is required");
  if (!body.city) errors.push("City is required");
  if (!body.locality) errors.push("Locality is required");
  if (!Number(body.price)) errors.push("Price is required");
  if (!Number(body.areaSqft)) errors.push("Area is required");
  if (!body.ownerName?.trim()) errors.push("Contact name is required");
  if (!body.ownerPhone || !/^[+\d][\d\s-]{9,15}$/.test(String(body.ownerPhone)))
    errors.push("A valid phone number is required");

  if (errors.length) {
    return NextResponse.json({ error: "Validation failed", errors }, { status: 422 });
  }

  const price = num(body.price);
  const areaSqft = num(body.areaSqft);
  const slug = `${slugify(String(body.title))}-${Date.now().toString(36)}`;

  const row = {
    slug,
    title: body.title!.trim(),
    description: body.description?.trim() || "",
    intent: body.intent || "buy",
    property_type: body.propertyType,
    status: "pending" as const,

    price,
    price_per_sqft: areaSqft ? Math.round(price / areaSqft) : null,
    maintenance_monthly: body.maintenance ? num(body.maintenance) : null,
    security_deposit: body.deposit ? num(body.deposit) : null,
    negotiable: body.negotiable ?? true,

    area_sqft: areaSqft,
    carpet_area_sqft: body.carpetArea ? num(body.carpetArea) : null,
    bedrooms: num(body.bedrooms),
    bathrooms: num(body.bathrooms),
    balconies: num(body.balconies),
    floor: body.floor ? num(body.floor) : null,
    total_floors: body.totalFloors ? num(body.totalFloors) : null,
    facing: null,
    age_years: 0,

    furnishing: body.furnishing || "unfurnished",
    possession: body.possession || "ready-to-move",
    possession_date: null,
    rera_approved: Boolean(body.reraApproved),
    rera_id: body.reraId || null,

    city: body.city,
    locality: body.locality,
    address: body.address || "",
    pincode: body.pincode || "",
    lat: null,
    lng: null,

    amenities: body.amenities ?? [],
    images: body.images ?? [],
    virtual_tour_url: null,
    floor_plans: [],
    nearby: { schools: [], hospitals: [], metro: [] },

    posted_by: body.postedBy || "owner",
    owner_key: body.ownerKey || null,
    agent_id: null,
    builder_id: null,
    owner_name: body.ownerName,
    owner_phone: body.ownerPhone,
    owner_email: body.ownerEmail || null,

    featured: false,
    premium: false,
    verified: false,
    views: 0,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase.from(TABLES.properties).insert(row);
    if (error) {
      console.error("Failed to save listing", error.message);
      return NextResponse.json(
        { error: "Could not save the listing" },
        { status: 500 },
      );
    }
  } else {
    console.info("[demo] listing submitted", slug);
  }

  if (row.owner_email) {
    const { subject, html } = listingSubmittedEmail({
      ownerName: row.owner_name!,
      propertyTitle: row.title,
    });
    void sendEmail({ to: row.owner_email, subject, html });
  }

  return NextResponse.json({ ok: true, slug, status: "pending" }, { status: 201 });
}
