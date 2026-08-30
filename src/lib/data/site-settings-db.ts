import { getSupabaseAdmin, getSupabaseServer, TABLES } from "@/lib/supabase";

/** Editable site copy, mirroring the single-row `site_settings` table. */
export interface SiteSettings {
  tagline: string;
  description: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  social: {
    instagram: string;
    linkedin: string;
    x: string;
    youtube: string;
  };
  heroEyebrow: string;
  heroSubheading: string;
  stats: { value: string; label: string }[];
}

interface SettingsRow {
  tagline: string | null;
  description: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  social_instagram: string | null;
  social_linkedin: string | null;
  social_x: string | null;
  social_youtube: string | null;
  hero_eyebrow: string | null;
  hero_subheading: string | null;
  stats: { value: string; label: string }[] | null;
}

function rowToSettings(row: SettingsRow): Partial<SiteSettings> {
  const settings: Partial<SiteSettings> = {};
  if (row.tagline !== null) settings.tagline = row.tagline;
  if (row.description !== null) settings.description = row.description;
  if (row.email !== null) settings.email = row.email;
  if (row.phone !== null) settings.phone = row.phone;
  if (row.whatsapp !== null) settings.whatsapp = row.whatsapp;
  if (row.address !== null) settings.address = row.address;
  if (row.hero_eyebrow !== null) settings.heroEyebrow = row.hero_eyebrow;
  if (row.hero_subheading !== null) settings.heroSubheading = row.hero_subheading;
  if (row.stats && row.stats.length > 0) settings.stats = row.stats;

  const social: Partial<SiteSettings["social"]> = {};
  if (row.social_instagram !== null) social.instagram = row.social_instagram;
  if (row.social_linkedin !== null) social.linkedin = row.social_linkedin;
  if (row.social_x !== null) social.x = row.social_x;
  if (row.social_youtube !== null) social.youtube = row.social_youtube;
  if (Object.keys(social).length > 0) {
    settings.social = social as SiteSettings["social"];
  }
  return settings;
}

/** Public read — used by every page that renders site copy. Returns only the fields an admin has actually set. */
export async function fetchSiteSettingsPublic(): Promise<Partial<SiteSettings> | null> {
  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.siteSettings)
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) return null;
  return rowToSettings(data as SettingsRow);
}

/** Admin read — same as public, via the service-role key (works even before RLS is configured). */
export async function fetchSiteSettingsAdmin(): Promise<Partial<SiteSettings> | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLES.siteSettings)
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) return null;
  return rowToSettings(data as SettingsRow);
}

export type SiteSettingsPatch = Partial<Omit<SiteSettings, "social" | "stats">> & {
  social?: Partial<SiteSettings["social"]>;
  stats?: SiteSettings["stats"];
};

/** Upserts the single settings row — only the fields present in `patch` are written. */
export async function updateSiteSettings(
  patch: SiteSettingsPatch,
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;

  const row: Record<string, unknown> = { id: "default" };
  if (patch.tagline !== undefined) row.tagline = patch.tagline;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.email !== undefined) row.email = patch.email;
  if (patch.phone !== undefined) row.phone = patch.phone;
  if (patch.whatsapp !== undefined) row.whatsapp = patch.whatsapp;
  if (patch.address !== undefined) row.address = patch.address;
  if (patch.heroEyebrow !== undefined) row.hero_eyebrow = patch.heroEyebrow;
  if (patch.heroSubheading !== undefined) row.hero_subheading = patch.heroSubheading;
  if (patch.stats !== undefined) row.stats = patch.stats;
  if (patch.social?.instagram !== undefined) row.social_instagram = patch.social.instagram;
  if (patch.social?.linkedin !== undefined) row.social_linkedin = patch.social.linkedin;
  if (patch.social?.x !== undefined) row.social_x = patch.social.x;
  if (patch.social?.youtube !== undefined) row.social_youtube = patch.social.youtube;
  row.updated_at = new Date().toISOString();

  const { error } = await supabase.from(TABLES.siteSettings).upsert(row);
  if (error) {
    console.error("Failed to update site settings", error.message);
    return false;
  }
  return true;
}
