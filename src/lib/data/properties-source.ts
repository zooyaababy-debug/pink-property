import { isSupabaseConfigured } from "@/lib/supabase";
import type { Property } from "@/lib/types";
import {
  PROPERTIES as STATIC_PROPERTIES,
  getPropertyBySlug as getStaticBySlug,
} from "@/lib/data/properties";
import {
  fetchAllApproved,
  fetchPropertiesByOwnerDb,
  fetchPropertyBySlugDb,
} from "@/lib/data/properties-db";

/**
 * The single entry point every page should use to read properties. Prefers
 * real Supabase data the moment a project is connected (and seeded — see
 * /api/admin/seed-properties), and falls back to the static demo catalogue
 * otherwise so the site is never blank mid-setup or if a query hiccups.
 */

// A short in-memory cache so a page with several sections reading the full
// catalogue (home page, /buy, /rent, /commercial) doesn't issue a fresh
// Supabase round trip per request under load. Resets on redeploy/restart.
let cache: { at: number; data: Property[] } | null = null;
const CACHE_MS = 20_000;

export async function getAllProperties(): Promise<Property[]> {
  if (!isSupabaseConfigured) return STATIC_PROPERTIES;

  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  const remote = await fetchAllApproved();
  if (remote && remote.length > 0) {
    cache = { at: Date.now(), data: remote };
    return remote;
  }

  // Configured but empty (not seeded yet) or the query failed — don't show a blank site.
  return STATIC_PROPERTIES;
}

export async function getPropertyBySlugAny(
  slug: string,
): Promise<Property | undefined> {
  if (isSupabaseConfigured) {
    const remote = await fetchPropertyBySlugDb(slug);
    if (remote) return remote;
  }
  return getStaticBySlug(slug);
}

/** A real signed-in owner's own listings — empty until Supabase is connected, since demo mode has no per-user storage for this. */
export async function getMyProperties(ownerKey: string): Promise<Property[]> {
  if (!isSupabaseConfigured || !ownerKey) return [];
  return fetchPropertiesByOwnerDb(ownerKey);
}
