import { isSupabaseConfigured } from "@/lib/supabase";
import { SITE } from "@/lib/constants";
import { fetchSiteSettingsPublic, type SiteSettings } from "@/lib/data/site-settings-db";

/** The site's built-in copy — what renders when nothing has been customised yet. */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  tagline: SITE.tagline,
  description: SITE.description,
  email: SITE.email,
  phone: SITE.phone,
  whatsapp: SITE.whatsapp,
  address: SITE.address,
  social: { ...SITE.social },
  heroEyebrow: "Now live across 8 metro markets",
  heroSubheading:
    "Search verified homes, commercial spaces and new launches with real floor plans, honest pricing and the paperwork checked before it reaches you.",
  stats: [
    { value: "1.1 Lakh+", label: "Active listings" },
    { value: "8", label: "Metro markets" },
    { value: "4,200+", label: "Verified agents" },
    { value: "₹9,800 Cr", label: "Property transacted" },
  ],
};

let cache: { at: number; data: SiteSettings } | null = null;
const CACHE_MS = 20_000;

/** The single entry point every page should use for editable site copy — merges saved overrides onto the defaults above. */
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured) return DEFAULT_SITE_SETTINGS;

  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  const overrides = await fetchSiteSettingsPublic();
  const merged: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...overrides,
    social: { ...DEFAULT_SITE_SETTINGS.social, ...overrides?.social },
  };
  cache = { at: Date.now(), data: merged };
  return merged;
}
