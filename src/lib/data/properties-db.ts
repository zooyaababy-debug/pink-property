import { getSupabaseAdmin, getSupabaseServer, TABLES } from "@/lib/supabase";
import type { Facing, Property } from "@/lib/types";

/**
 * Supabase-backed reads/writes for `properties`, mirroring the shape in
 * supabase/schema.sql. Every function here returns `null`/`[]` on failure or
 * when Supabase isn't configured, so callers in `properties-source.ts` can
 * fall back to the static seeded catalogue without special-casing errors.
 */

interface PropertyRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  intent: Property["intent"];
  property_type: Property["propertyType"];
  status: Property["status"];
  price: number;
  price_per_sqft: number | null;
  maintenance_monthly: number | null;
  security_deposit: number | null;
  negotiable: boolean;
  area_sqft: number;
  carpet_area_sqft: number | null;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  floor: number | null;
  total_floors: number | null;
  facing: string | null;
  age_years: number;
  furnishing: Property["furnishing"];
  possession: Property["possession"];
  possession_date: string | null;
  rera_approved: boolean;
  rera_id: string | null;
  city: string;
  locality: string;
  address: string | null;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
  amenities: string[] | null;
  images: string[] | null;
  virtual_tour_url: string | null;
  floor_plans: Property["floorPlans"] | null;
  nearby: Property["nearby"] | null;
  posted_by: Property["postedBy"];
  owner_key: string | null;
  agent_id: string | null;
  builder_id: string | null;
  owner_name: string | null;
  owner_phone: string | null;
  owner_email: string | null;
  featured: boolean;
  premium: boolean;
  verified: boolean;
  views: number;
  created_at: string;
}

function rowToProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    intent: row.intent,
    propertyType: row.property_type,
    status: row.status,
    price: Number(row.price),
    pricePerSqft: row.price_per_sqft ?? undefined,
    maintenanceMonthly: row.maintenance_monthly ?? undefined,
    securityDeposit: row.security_deposit ?? undefined,
    negotiable: row.negotiable,
    areaSqft: row.area_sqft,
    carpetAreaSqft: row.carpet_area_sqft ?? undefined,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    balconies: row.balconies,
    floor: row.floor ?? 0,
    totalFloors: row.total_floors ?? 0,
    facing: (row.facing as Facing) || "North",
    ageYears: row.age_years,
    furnishing: row.furnishing,
    possession: row.possession,
    possessionDate: row.possession_date ?? undefined,
    reraApproved: row.rera_approved,
    reraId: row.rera_id ?? undefined,
    city: row.city,
    locality: row.locality,
    address: row.address ?? "",
    pincode: row.pincode ?? "",
    geo: { lat: row.lat ?? 0, lng: row.lng ?? 0 },
    amenities: row.amenities ?? [],
    images: row.images ?? [],
    virtualTourUrl: row.virtual_tour_url ?? undefined,
    floorPlans: row.floor_plans ?? [],
    postedBy: row.posted_by,
    agentId: row.agent_id ?? undefined,
    builderId: row.builder_id ?? undefined,
    ownerName: row.owner_name ?? "Owner",
    ownerPhone: row.owner_phone ?? "",
    ownerEmail: row.owner_email ?? undefined,
    featured: row.featured,
    premium: row.premium,
    verified: row.verified,
    views: row.views,
    createdAt: row.created_at,
    nearby: row.nearby ?? { schools: [], hospitals: [], metro: [] },
  };
}

/** Every approved listing, newest first — pages then filter/sort this in memory exactly as they do the static array. */
export async function fetchAllApproved(): Promise<Property[] | null> {
  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error("Failed to fetch properties from Supabase", error.message);
    return null;
  }
  return (data ?? []).map(rowToProperty);
}

export async function fetchPropertyByIdAdmin(id: string): Promise<Property | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return rowToProperty(data as PropertyRow);
}

export async function fetchPropertyBySlugDb(slug: string): Promise<Property | null> {
  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return rowToProperty(data as PropertyRow);
}

/** Listings a specific real (Firebase-uid) owner has posted, any status — used by the dashboard. */
export async function fetchPropertiesByOwnerDb(ownerKey: string): Promise<Property[]> {
  const supabase = getSupabaseServer();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("*")
    .eq("owner_key", ownerKey)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch owner's properties", error.message);
    return [];
  }
  return (data ?? []).map(rowToProperty);
}

/**
 * Same as above but via the service-role key, so it also returns the
 * owner's `pending`/`rejected` listings — those are intentionally excluded
 * from the public RLS-governed read (`fetchPropertiesByOwnerDb`), since
 * nobody but the owner and an admin should see an unapproved listing.
 */
export async function fetchPropertiesByOwnerAdmin(ownerKey: string): Promise<Property[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("*")
    .eq("owner_key", ownerKey)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch owner's properties (admin)", error.message);
    return [];
  }
  return (data ?? []).map(rowToProperty);
}

function propertyToRow(p: Property): Record<string, unknown> {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    intent: p.intent,
    property_type: p.propertyType,
    status: p.status,
    price: p.price,
    price_per_sqft: p.pricePerSqft ?? null,
    maintenance_monthly: p.maintenanceMonthly ?? null,
    security_deposit: p.securityDeposit ?? null,
    negotiable: p.negotiable,
    area_sqft: p.areaSqft,
    carpet_area_sqft: p.carpetAreaSqft ?? null,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    balconies: p.balconies,
    floor: p.floor,
    total_floors: p.totalFloors,
    facing: p.facing,
    age_years: p.ageYears,
    furnishing: p.furnishing,
    possession: p.possession,
    possession_date: p.possessionDate ?? null,
    rera_approved: p.reraApproved,
    rera_id: p.reraId ?? null,
    city: p.city,
    locality: p.locality,
    address: p.address,
    pincode: p.pincode,
    lat: p.geo.lat,
    lng: p.geo.lng,
    amenities: p.amenities,
    images: p.images,
    virtual_tour_url: p.virtualTourUrl ?? null,
    floor_plans: p.floorPlans,
    nearby: p.nearby,
    posted_by: p.postedBy,
    agent_id: p.agentId ?? null,
    builder_id: p.builderId ?? null,
    owner_name: p.ownerName,
    owner_phone: p.ownerPhone,
    owner_email: p.ownerEmail ?? null,
    featured: p.featured,
    premium: p.premium,
    verified: p.verified,
    views: p.views,
    created_at: p.createdAt,
  };
}

/** Every listing in a given status, across all owners — the admin moderation queue. */
export async function fetchPropertiesByStatusAdmin(
  status: Property["status"],
): Promise<Property[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(`Failed to fetch ${status} properties`, error.message);
    return [];
  }
  return (data ?? []).map(rowToProperty);
}

/** Admin approve/reject action. Returns the updated row, or null on failure. */
export async function updatePropertyStatusAdmin(
  id: string,
  status: "approved" | "rejected",
): Promise<Property | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.properties)
    .update({ status, verified: status === "approved" })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("Failed to update property status", error.message);
    return null;
  }
  return rowToProperty(data as PropertyRow);
}

/** Deletes a listing. Only meant to be called after verifying the requester owns it. */
export async function deletePropertyAdmin(id: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;

  const { error } = await supabase.from(TABLES.properties).delete().eq("id", id);
  if (error) {
    console.error("Failed to delete property", error.message);
    return false;
  }
  return true;
}

/** The bare fields needed to check who owns a listing before allowing an edit/delete. */
export async function fetchPropertyOwnerKey(id: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.properties)
    .select("owner_key")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return (data as { owner_key: string | null }).owner_key;
}

export interface PropertyEditableFields {
  title?: string;
  description?: string;
  price?: number;
  negotiable?: boolean;
  images?: string[];
  status?: Property["status"];
}

/** Owner self-service edit — only the fields exposed in the dashboard edit form. */
export async function updatePropertyFieldsAdmin(
  id: string,
  patch: PropertyEditableFields,
): Promise<Property | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const row: Record<string, unknown> = {};
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.price !== undefined) row.price = patch.price;
  if (patch.negotiable !== undefined) row.negotiable = patch.negotiable;
  if (patch.images !== undefined) row.images = patch.images;
  if (patch.status !== undefined) {
    row.status = patch.status;
    // Editing after a rejection resets it to pending for another review pass.
    if (patch.status !== "sold") row.verified = false;
  }

  const { data, error } = await supabase
    .from(TABLES.properties)
    .update(row)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    console.error("Failed to update property", error.message);
    return null;
  }
  return rowToProperty(data as PropertyRow);
}

/** Upserts the seeded demo catalogue into Supabase, matched by slug so it is safe to re-run. */
export async function seedProperties(
  list: Property[],
): Promise<{ inserted: number; error?: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { inserted: 0, error: "SUPABASE_SERVICE_ROLE_KEY is not configured" };

  const rows = list.map(propertyToRow);
  const { error } = await supabase
    .from(TABLES.properties)
    .upsert(rows, { onConflict: "slug" });

  if (error) return { inserted: 0, error: error.message };
  return { inserted: rows.length };
}
